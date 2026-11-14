import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Deliverable } from "@/models/Deliverable";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const department = url.searchParams.get("department");
    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category");
    const status = url.searchParams.get("status");
    const system = url.searchParams.get("system");
    const ifc = url.searchParams.get("ifc");

    const query: any = {};

    if (department && department !== "All") {
      query.department = department;
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (status && status !== "All") {
      query.status = status;
    }

    if (system && system !== "All") {
      query.system = system;
    }

    if (ifc === "true") {
      query.issuedForConstruction = true;
    }

    if (search) {
      query.$or = [
        { documentNumber: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
        { system: { $regex: search, $options: "i" } },
        { "responsiblePerson.name": { $regex: search, $options: "i" } },
      ];
    }

    const deliverables = await Deliverable.find(query)
      .sort({ department: 1, documentNumber: 1 })
      .lean();

    // Summary stats for the queried set
    let total = deliverables.length;
    let approved = 0;
    let underReview = 0;
    let revisionReq = 0;
    let pending = 0;
    let totalProgress = 0;

    const systemsSet = new Set<string>();
    const categoriesSet = new Set<string>();

    for (const d of deliverables) {
      totalProgress += d.progressPercentage || 0;
      if (d.system) systemsSet.add(d.system);
      if (d.category) categoriesSet.add(d.category);

      if (d.status === "Approved" || d.status === "Issued for Construction") {
        approved++;
      } else if (d.status === "Submitted" || d.status === "Under Client Review") {
        underReview++;
      } else if (d.status === "Revision Required" || d.status === "Comments Received") {
        revisionReq++;
      } else {
        pending++;
      }
    }

    const avgProgress = total > 0 ? Math.round((totalProgress / total) * 10) / 10 : 0;

    return NextResponse.json({
      success: true,
      count: total,
      stats: {
        total,
        approved,
        underReview,
        revisionReq,
        pending,
        avgProgress,
        systems: Array.from(systemsSet),
        categories: Array.from(categoriesSet),
      },
      deliverables,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();
    const body = await req.json();

    const { department, documentNumber, name } = body;
    if (!department || !documentNumber || !name) {
      return NextResponse.json(
        { error: "department, documentNumber, and name are required" },
        { status: 400 }
      );
    }

    const existing = await Deliverable.findOne({ department, documentNumber: documentNumber.trim() });
    if (existing) {
      return NextResponse.json(
        { error: `Document ${documentNumber} already exists in ${department} department.` },
        { status: 409 }
      );
    }

    const newDoc = await Deliverable.create({
      ...body,
      documentNumber: documentNumber.trim(),
      progressPercentage: body.progressPercentage || 0,
      status: body.status || "Not Started",
      currentRevision: body.currentRevision || "Rev 0",
      revisions: body.revisions || [
        {
          revNumber: "Rev 0",
          submissionDate: new Date(),
          approvalStatus: "Pending",
          updatedBy: user ? user.name : "System",
        },
      ],
      lastUpdatedDate: new Date(),
      updatedBy: user ? user.name : "System",
    });

    return NextResponse.json({ success: true, deliverable: newDoc });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
