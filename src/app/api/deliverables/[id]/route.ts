import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Deliverable } from "@/models/Deliverable";
import { ProgressUpdate } from "@/models/ProgressUpdate";
import { Notification } from "@/models/Notification";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const deliverable = await Deliverable.findById(params.id).lean();
    if (!deliverable) {
      return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, deliverable });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const user = await getCurrentUser();
    const body = await req.json();

    const deliverable = await Deliverable.findById(params.id);
    if (!deliverable) {
      return NextResponse.json({ error: "Deliverable not found" }, { status: 404 });
    }

    const prevStatus = deliverable.status;
    const prevProgress = deliverable.progressPercentage;

    // Handle new revision submission
    if (body.newRevision) {
      const { revNumber, dtsNumber, feedbackNumber, approvalStatus, comments, fileName, fileUrl } = body.newRevision;
      
      deliverable.revisions.push({
        revNumber: revNumber || `Rev ${deliverable.revisions.length}`,
        submissionDate: new Date(),
        dtsNumber: dtsNumber || "",
        feedbackNumber: feedbackNumber || "",
        approvalStatus: approvalStatus || "Pending",
        comments: comments || "",
        fileName: fileName || "",
        fileUrl: fileUrl || "",
        updatedBy: user ? user.name : "Engineer",
        updatedAt: new Date(),
      });

      deliverable.currentRevision = revNumber || deliverable.currentRevision;
      if (approvalStatus === "Approved" || approvalStatus === "IFC") {
        deliverable.status = "Approved";
        deliverable.progressPercentage = 100;
        if (approvalStatus === "IFC") deliverable.issuedForConstruction = true;
      } else if (approvalStatus === "Comments Received" || approvalStatus === "Rejected") {
        deliverable.status = "Revision Required";
      } else if (approvalStatus === "Under Review") {
        deliverable.status = "Under Client Review";
      }
    }

    // Direct field updates
    if (body.status !== undefined) deliverable.status = body.status;
    if (body.progressPercentage !== undefined) deliverable.progressPercentage = Number(body.progressPercentage);
    if (body.issuedForConstruction !== undefined) deliverable.issuedForConstruction = Boolean(body.issuedForConstruction);
    if (body.responsiblePerson !== undefined) deliverable.responsiblePerson = body.responsiblePerson;
    if (body.name !== undefined) deliverable.name = body.name;
    if (body.system !== undefined) deliverable.system = body.system;
    if (body.subSystem !== undefined) deliverable.subSystem = body.subSystem;
    if (body.category !== undefined) deliverable.category = body.category;
    if (body.type !== undefined) deliverable.type = body.type;
    if (body.stage !== undefined) deliverable.stage = body.stage;
    if (body.dueDate !== undefined) deliverable.dueDate = body.dueDate;
    if (body.weightFactor !== undefined) deliverable.weightFactor = Number(body.weightFactor);
    if (body.remarks !== undefined) deliverable.remarks = body.remarks;

    deliverable.lastUpdatedDate = new Date();
    deliverable.updatedBy = user ? user.name : "System";

    await deliverable.save();

    // Log progress audit
    if (user && (prevStatus !== deliverable.status || prevProgress !== deliverable.progressPercentage)) {
      await ProgressUpdate.create({
        targetType: "Deliverable",
        targetId: deliverable._id,
        targetIdentifier: `${deliverable.documentNumber} - ${deliverable.name}`,
        department: deliverable.department,
        userId: user.userId,
        userName: user.name,
        userRole: user.role,
        fieldChanged: prevStatus !== deliverable.status ? "status" : "progressPercentage",
        previousValue: prevStatus !== deliverable.status ? prevStatus : prevProgress,
        newValue: prevStatus !== deliverable.status ? deliverable.status : deliverable.progressPercentage,
        remarks: body.remarks || `Status updated to ${deliverable.status} (${deliverable.progressPercentage}%)`,
        timestamp: new Date(),
      });

      if (deliverable.status === "Revision Required") {
        await Notification.create({
          title: `Revision Required: ${deliverable.documentNumber}`,
          message: `${deliverable.documentNumber} (${deliverable.department}) requires engineering comments revision.`,
          type: "revision_required",
          link: `/deliverables/${deliverable._id}`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Deliverable updated successfully",
      deliverable,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    await Deliverable.findByIdAndDelete(params.id);
    return NextResponse.json({ success: true, message: "Deliverable deleted" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
