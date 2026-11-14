import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConstructionItem } from "@/models/ConstructionItem";
import { ConstructionActivity } from "@/models/ConstructionActivity";
import { ProcurementRecord } from "@/models/ProcurementRecord";
import { ProgressUpdate } from "@/models/ProgressUpdate";
import { getCurrentUser } from "@/lib/auth";
import mongoose from "mongoose";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const id = params.id;

    let item;
    if (mongoose.Types.ObjectId.isValid(id)) {
      item = await ConstructionItem.findById(id).lean();
    } else {
      const itemNum = parseInt(id, 10);
      if (!isNaN(itemNum)) {
        item = await ConstructionItem.findOne({ itemNumber: itemNum }).lean();
      }
    }

    if (!item) {
      return NextResponse.json({ error: "Construction item not found" }, { status: 404 });
    }

    // Fetch activities for this item
    const activities = await ConstructionActivity.find({ itemId: item._id })
      .sort({ department: 1, order: 1 })
      .lean();

    const civilActivities = activities.filter((a) => a.department === "Civil");
    const mechActivities = activities.filter((a) => a.department === "Mechanical");
    const elecActivities = activities.filter((a) => a.department === "Electrical");

    // Fetch procurement info
    const procurement = await ProcurementRecord.findOne({ itemNumber: item.itemNumber }).lean();

    // Fetch recent audit logs for this item
    const auditLogs = await ProgressUpdate.find({ targetId: item._id })
      .sort({ timestamp: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({
      success: true,
      item,
      activities: {
        civil: civilActivities,
        mechanical: mechActivities,
        electrical: elecActivities,
      },
      procurement,
      auditLogs,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const user = await getCurrentUser();
    const id = params.id;
    const body = await req.json();

    let item;
    if (mongoose.Types.ObjectId.isValid(id)) {
      item = await ConstructionItem.findById(id);
    } else {
      const itemNum = parseInt(id, 10);
      item = await ConstructionItem.findOne({ itemNumber: itemNum });
    }

    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Handle department weight reconfiguration
    if (body.departmentWeights) {
      const { civil, mechanical, electrical } = body.departmentWeights;
      const total = Number(civil) + Number(mechanical) + Number(electrical);
      if (Math.abs(total - 100) > 0.01) {
        return NextResponse.json(
          { error: `Department weights must total 100%. Current sum: ${total}%` },
          { status: 400 }
        );
      }

      item.departmentWeights = {
        civil: Number(civil),
        mechanical: Number(mechanical),
        electrical: Number(electrical),
      };

      // Recalculate overall progress with new weights
      const newOverall =
        (item.civilProgress * item.departmentWeights.civil +
          item.mechanicalProgress * item.departmentWeights.mechanical +
          item.electricalProgress * item.departmentWeights.electrical) /
        100;
      item.overallProgress = Math.min(100, Math.round(newOverall * 10) / 10);

      if (user) {
        await ProgressUpdate.create({
          targetType: "ConstructionItem",
          targetId: item._id,
          targetIdentifier: `Item #${item.itemNumberFormatted} - ${item.name}`,
          userId: user.userId,
          userName: user.name,
          userRole: user.role,
          fieldChanged: "departmentWeights",
          previousValue: JSON.stringify(item.departmentWeights),
          newValue: JSON.stringify(body.departmentWeights),
          remarks: body.remarks || "Configured department weight breakdown",
        });
      }
    }

    // Handle plot position update (calibration)
    if (body.plotPosition) {
      item.plotPosition = {
        ...item.plotPosition,
        ...body.plotPosition,
      };
    }

    // Handle 3D coordinates update
    if (body.threeDPosition) {
      item.threeDPosition = {
        ...item.threeDPosition,
        ...body.threeDPosition,
      };
    }

    // Handle standard editable fields
    if (body.capacity !== undefined) item.capacity = body.capacity;
    if (body.diameter !== undefined) item.diameter = body.diameter;
    if (body.height !== undefined) item.height = body.height;
    if (body.description !== undefined) item.description = body.description;
    if (body.status !== undefined) item.status = body.status;
    if (body.remarks !== undefined) item.remarks = body.remarks;
    if (body.plannedStartDate !== undefined) item.plannedStartDate = body.plannedStartDate;
    if (body.plannedEndDate !== undefined) item.plannedEndDate = body.plannedEndDate;
    if (body.actualStartDate !== undefined) item.actualStartDate = body.actualStartDate;
    if (body.actualEndDate !== undefined) item.actualEndDate = body.actualEndDate;

    if (body.responsiblePersons) {
      item.responsiblePersons = body.responsiblePersons;
    }

    item.lastUpdatedDate = new Date();
    item.updatedBy = user ? user.name : "System User";

    await item.save();

    return NextResponse.json({
      success: true,
      message: "Construction item updated successfully",
      item,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
