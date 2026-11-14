import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Deliverable } from "@/models/Deliverable";
import { getCurrentUser } from "@/lib/auth";
import * as XLSX from "xlsx";

export async function POST(req: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();

    // Check admin permissions
    if (user && !["super_admin", "project_manager", "department_head"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized. Admin or Department Head access required." }, { status: 403 });
    }

    const contentType = req.headers.get("content-type") || "";
    let department = "Civil";
    let action = "preview"; // "preview" or "confirm"
    let fileBuffer: Buffer | null = null;
    let mappedRows: any[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      department = (formData.get("department") as string) || "Civil";
      action = (formData.get("action") as string) || "preview";
      const file = formData.get("file") as File;

      if (!file) {
        return NextResponse.json({ error: "No Excel file provided" }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);
    } else {
      const body = await req.json();
      department = body.department || "Civil";
      action = body.action || "confirm";
      mappedRows = body.rows || [];
    }

    // 1. PREVIEW ACTION
    if (action === "preview" && fileBuffer) {
      const workbook = XLSX.read(fileBuffer, { type: "buffer" });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      
      // Parse to JSON array of objects
      const rawRows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      if (rawRows.length === 0) {
        return NextResponse.json({ error: "The uploaded spreadsheet is empty" }, { status: 400 });
      }

      // Detect columns
      const headers = Object.keys(rawRows[0] || {});

      // Helper to match column headers flexibly
      const findField = (row: any, candidates: string[]) => {
        for (const c of candidates) {
          const key = Object.keys(row).find((k) => k.toLowerCase().replace(/[^a-z0-9]/g, "") === c.toLowerCase().replace(/[^a-z0-9]/g, ""));
          if (key && row[key] !== undefined && row[key] !== "") return row[key];
        }
        return "";
      };

      // Check existing document numbers in this department to detect existing/duplicates
      const existingDocs = await Deliverable.find({ department }).select("documentNumber").lean();
      const existingDocNumbers = new Set(existingDocs.map((d) => d.documentNumber.toLowerCase().trim()));

      const parsedRows: any[] = [];
      const seenInFile = new Set<string>();
      let validCount = 0;
      let invalidCount = 0;
      let existingCount = 0;

      for (let i = 0; i < rawRows.length; i++) {
        const row = rawRows[i];
        const docNo = String(
          findField(row, ["Document Number", "Doc No", "DocumentNo", "Doc #", "Deliverable Number", "Doc Number", "No"]) || ""
        ).trim();

        const name = String(
          findField(row, ["Name and Description", "Description", "Name", "Document Title", "Title", "Deliverable Name"]) || ""
        ).trim();

        const system = String(findField(row, ["System", "Plant System", "Area"]) || "").trim();
        const subSystem = String(findField(row, ["Sub System", "Subsystem", "Sub-System"]) || "").trim();
        const category = String(findField(row, ["Category", "Section", "Doc Category", "Group", "Heading"]) || "General").trim();
        const type = String(findField(row, ["Type", "Doc Type", "Document Type"]) || "Drawing").trim();
        const responsibility = String(findField(row, ["Responsibility", "Responsible"]) || "Contractor").trim();
        const responsiblePersonName = String(findField(row, ["Responsible Person", "Owner", "Engineer", "Assigned To"]) || "").trim();
        const stage = String(findField(row, ["Stage", "Engineering Stage", "Project Stage"]) || "Detailed Engineering").trim();
        const dueDate = findField(row, ["Due Date", "Target Date", "Deadline"]);
        const weightFactor = Number(findField(row, ["Weight Factor", "Weight", "WF"])) || 1;
        const progressPercentage = Number(findField(row, ["Progress Percentage", "Progress %", "Progress", "Overall Progress"])) || 0;
        const rev0Status = String(findField(row, ["Doc Rev 0", "Rev 0 Approval Status", "Rev 0 Status"]) || "");

        const issues: string[] = [];
        if (!docNo) issues.push("Missing Document Number");
        if (!name) issues.push("Missing Document Description");

        const isDuplicateInFile = docNo ? seenInFile.has(docNo.toLowerCase()) : false;
        if (isDuplicateInFile) issues.push("Duplicate within uploaded Excel file");
        if (docNo) seenInFile.add(docNo.toLowerCase());

        const isExistingInDb = docNo ? existingDocNumbers.has(docNo.toLowerCase()) : false;
        if (isExistingInDb) existingCount++;

        const isValid = issues.length === 0;
        if (isValid) validCount++;
        else invalidCount++;

        parsedRows.push({
          rowIndex: i + 1,
          documentNumber: docNo,
          name: name || "Untitled Deliverable",
          system,
          subSystem,
          category,
          type,
          responsibility,
          responsiblePersonName,
          stage,
          dueDate: dueDate ? new Date(dueDate).toISOString() : null,
          weightFactor,
          progressPercentage,
          status: progressPercentage === 100 ? "Approved" : progressPercentage > 0 ? "In Preparation" : "Not Started",
          currentRevision: "Rev 0",
          rev0Status: rev0Status || "Pending",
          isValid,
          isExistingInDb,
          issues,
        });
      }

      return NextResponse.json({
        success: true,
        department,
        totalRows: rawRows.length,
        validCount,
        invalidCount,
        existingCount,
        headers,
        previewRows: parsedRows.slice(0, 50),
        allRows: parsedRows,
      });
    }

    // 2. CONFIRM IMPORT ACTION
    if (action === "confirm" && Array.isArray(mappedRows)) {
      const batchId = `IMPORT-${department.toUpperCase()}-${Date.now()}`;
      let createdCount = 0;
      let updatedCount = 0;

      for (const row of mappedRows) {
        if (!row.documentNumber || !row.name) continue;

        const docNumber = String(row.documentNumber).trim();
        const existing = await Deliverable.findOne({ department, documentNumber: docNumber });

        const updateData: any = {
          name: row.name,
          system: row.system || "",
          subSystem: row.subSystem || "",
          category: row.category || "General",
          type: row.type || "Drawing",
          responsibility: row.responsibility || "Contractor",
          stage: row.stage || "Detailed Engineering",
          weightFactor: Number(row.weightFactor) || 1,
          progressPercentage: Number(row.progressPercentage) || 0,
          status: row.status || (Number(row.progressPercentage) === 100 ? "Approved" : Number(row.progressPercentage) > 0 ? "In Preparation" : "Not Started"),
          importBatchId: batchId,
          lastUpdatedDate: new Date(),
          updatedBy: user ? user.name : "Excel Import",
        };

        if (row.responsiblePersonName) {
          updateData.responsiblePerson = {
            name: row.responsiblePersonName,
          };
        }

        if (row.dueDate) {
          updateData.dueDate = new Date(row.dueDate);
        }

        if (existing) {
          await Deliverable.findByIdAndUpdate(existing._id, updateData);
          updatedCount++;
        } else {
          await Deliverable.create({
            department,
            documentNumber: docNumber,
            ...updateData,
            currentRevision: "Rev 0",
            revisions: [
              {
                revNumber: "Rev 0",
                submissionDate: new Date(),
                approvalStatus: row.rev0Status || "Pending",
                updatedBy: user ? user.name : "Excel Import",
              },
            ],
          });
          createdCount++;
        }
      }

      return NextResponse.json({
        success: true,
        message: `Import confirmed for ${department} department. Created: ${createdCount}, Updated: ${updatedCount}`,
        createdCount,
        updatedCount,
        batchId,
      });
    }

    return NextResponse.json({ error: "Invalid action or parameters" }, { status: 400 });
  } catch (err: any) {
    console.error("Import error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
