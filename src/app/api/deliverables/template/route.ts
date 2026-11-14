import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const department = url.searchParams.get("department") || "Civil";

    // Standard headers as specified in Section 7.2
    const headers = [
      "No.",
      "Document Number",
      "Name and Description",
      "System",
      "Sub System",
      "Category",
      "Type",
      "Responsibility",
      "Stage",
      "External / Internal",
      "Responsible Person",
      "Due Date",
      "Scheduled Mandays",
      "Scheduled Start",
      "Scheduled End",
      "Actual Mandays",
      "Actual Start",
      "Actual End",
      "Weight Factor",
      "Progress Percentage",
      "Doc Rev 0",
      "Revision 0 DTS Number",
      "Revision 0 Feedback Number",
      "Doc Rev 1",
      "Doc Rev 2",
      "Doc Rev 3",
      "Issued for Construction",
      "Design KPI",
    ];

    // Department-specific sample rows
    let sampleRows: any[] = [];
    if (department === "Civil") {
      sampleRows = [
        {
          "No.": 1,
          "Document Number": "LAK-CIV-SPE-001",
          "Name and Description": "General Civil Technical Specification",
          "System": "Civil Works",
          "Sub System": "Site Preparation",
          "Category": "Technical Specifications",
          "Type": "Specification",
          "Responsibility": "EPC",
          "Stage": "Detailed Engineering",
          "External / Internal": "External",
          "Responsible Person": "Kasun Silva",
          "Due Date": "2026-04-15",
          "Weight Factor": 2.5,
          "Progress Percentage": 100,
          "Doc Rev 0": "Approved",
          "Revision 0 DTS Number": "DTS-CIV-001",
          "Revision 0 Feedback Number": "FB-001",
          "Issued for Construction": "Yes",
          "Design KPI": "On Track",
        },
        {
          "No.": 2,
          "Document Number": "LAK-CIV-CAL-002",
          "Name and Description": "Piling Calculation for Gas Turbine Generator Hall",
          "System": "Power Block",
          "Sub System": "Foundations",
          "Category": "Design Calculations",
          "Type": "Calculation",
          "Responsibility": "EPC",
          "Stage": "Detailed Engineering",
          "External / Internal": "Internal",
          "Responsible Person": "Kasun Silva",
          "Due Date": "2026-05-30",
          "Weight Factor": 3.0,
          "Progress Percentage": 80,
          "Doc Rev 0": "Comments Received",
          "Revision 0 DTS Number": "DTS-CIV-008",
          "Revision 0 Feedback Number": "FB-012",
          "Issued for Construction": "No",
          "Design KPI": "Under Review",
        },
      ];
    } else if (department === "Mechanical") {
      sampleRows = [
        {
          "No.": 1,
          "Document Number": "LAK-MEC-PID-001",
          "Name and Description": "P&ID - Gas Turbine Fuel Supply System",
          "System": "Gas Turbine",
          "Sub System": "Fuel Gas",
          "Category": "Design Documents",
          "Type": "P&ID",
          "Responsibility": "EPC",
          "Stage": "Detailed Engineering",
          "External / Internal": "External",
          "Responsible Person": "Dinesh Ratnayake",
          "Due Date": "2026-04-20",
          "Weight Factor": 4.0,
          "Progress Percentage": 95,
          "Doc Rev 0": "Approved",
          "Revision 0 DTS Number": "DTS-MEC-002",
          "Revision 0 Feedback Number": "FB-003",
          "Issued for Construction": "Yes",
          "Design KPI": "On Track",
        },
      ];
    } else {
      sampleRows = [
        {
          "No.": 1,
          "Document Number": "LAK-ELE-SLD-001",
          "Name and Description": "Key Single Line Diagram - Overall Power Evacuation 220kV",
          "System": "High Voltage Substation",
          "Sub System": "220kV Switchyard",
          "Category": "Design Documents",
          "Type": "Single Line Diagram",
          "Responsibility": "EPC",
          "Stage": "Detailed Engineering",
          "External / Internal": "External",
          "Responsible Person": "Pradeep Gunawardena",
          "Due Date": "2026-05-15",
          "Weight Factor": 4.5,
          "Progress Percentage": 100,
          "Doc Rev 0": "Approved",
          "Revision 0 DTS Number": "DTS-ELE-001",
          "Revision 0 Feedback Number": "FB-002",
          "Issued for Construction": "Yes",
          "Design KPI": "On Track",
        },
      ];
    }

    const worksheet = XLSX.utils.json_to_sheet(sampleRows, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `${department}_Deliverables`);

    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    return new NextResponse(excelBuffer, {
      headers: {
        "Content-Disposition": `attachment; filename="Lakdhanavi_${department}_Deliverables_Template.xlsx"`,
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
