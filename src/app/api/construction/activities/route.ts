import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConstructionActivity } from "@/models/ConstructionActivity";
import { ConstructionItem } from "@/models/ConstructionItem";
import { ProgressUpdate } from "@/models/ProgressUpdate";
import { Notification } from "@/models/Notification";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const itemId = url.searchParams.get("itemId");
    const itemNumber = url.searchParams.get("itemNumber");
    const department = url.searchParams.get("department");

    const query: any = {};
    if (itemId) query.itemId = itemId;
    if (itemNumber) query.itemNumber = parseInt(itemNumber, 10);
    if (department && department !== "All") query.department = department;

    const activities = await ConstructionActivity.find(query)
      .sort({ itemNumber: 1, department: 1, order: 1 })
      .lean();

    return NextResponse.json({ success: true, count: activities.length, activities });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// Update an activity completion percentage and dynamically recalculate parent item progress
export async function PUT(req: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();
    const body = await req.json();

    const { activityId, completionPercentage, status, remarks, evidenceUrl, plannedMandays, actualMandays } = body;

    if (!activityId) {
      return NextResponse.json({ error: "activityId is required" }, { status: 400 });
    }

    const activity = await ConstructionActivity.findById(activityId);
    if (!activity) {
      return NextResponse.json({ error: "Activity not found" }, { status: 404 });
    }

    const prevComp = activity.completionPercentage;
    const newComp = completionPercentage !== undefined ? Math.min(100, Math.max(0, Number(completionPercentage))) : prevComp;

    activity.completionPercentage = newComp;
    if (status) activity.status = status;
    else {
      if (newComp >= 100) activity.status = "Completed";
      else if (newComp > 0) activity.status = "In Progress";
      else activity.status = "Not Started";
    }

    if (remarks !== undefined) activity.remarks = remarks;
    if (plannedMandays !== undefined) activity.plannedMandays = Number(plannedMandays);
    if (actualMandays !== undefined) activity.actualMandays = Number(actualMandays);
    if (evidenceUrl) {
      activity.attachments = activity.attachments || [];
      activity.attachments.push({
        name: `Progress Evidence - ${new Date().toLocaleDateString()}`,
        url: evidenceUrl,
        uploadedAt: new Date(),
      });
    }

    activity.lastUpdatedDate = new Date();
    activity.updatedBy = user ? user.name : "Responsible Engineer";
    await activity.save();

    // Recalculate Department Progress for this Item
    const deptActivities = await ConstructionActivity.find({
      itemId: activity.itemId,
      department: activity.department,
    });

    let deptWeightedSum = 0;
    let deptTotalWeight = 0;
    for (const act of deptActivities) {
      deptWeightedSum += (act.weight * act.completionPercentage) / 100;
      deptTotalWeight += act.weight;
    }

    // Normalized to 100% in case weights differ slightly
    const normalizedDeptProgress =
      deptTotalWeight > 0 ? (deptWeightedSum / deptTotalWeight) * 100 : 0;
    const roundedDeptProgress = Math.min(100, Math.round(normalizedDeptProgress * 10) / 10);

    // Fetch parent item
    const item = await ConstructionItem.findById(activity.itemId);
    if (item) {
      if (activity.department === "Civil") item.civilProgress = roundedDeptProgress;
      else if (activity.department === "Mechanical") item.mechanicalProgress = roundedDeptProgress;
      else if (activity.department === "Electrical") item.electricalProgress = roundedDeptProgress;

      // Recalculate Overall Item Progress using department weights
      const dw = item.departmentWeights || { civil: 35, mechanical: 40, electrical: 25 };
      const calculatedOverall =
        (item.civilProgress * dw.civil +
          item.mechanicalProgress * dw.mechanical +
          item.electricalProgress * dw.electrical) /
        100;

      item.overallProgress = Math.min(100, Math.round(calculatedOverall * 10) / 10);

      if (item.overallProgress >= 100) {
        item.status = "Completed";
      } else if (item.status !== "Delayed") {
        item.status = item.overallProgress > 0 ? "In Progress" : "Not Started";
      }

      item.lastUpdatedDate = new Date();
      item.updatedBy = user ? user.name : "System Recalculation";
      await item.save();

      // Record Audit Trail in ProgressUpdate
      if (user) {
        await ProgressUpdate.create({
          targetType: "ConstructionActivity",
          targetId: activity._id,
          targetIdentifier: `Item #${item.itemNumberFormatted} [${activity.department}] - ${activity.name}`,
          department: activity.department,
          userId: user.userId,
          userName: user.name,
          userRole: user.role,
          fieldChanged: "completionPercentage",
          previousValue: prevComp,
          newValue: newComp,
          remarks: remarks || `Progress updated from ${prevComp}% to ${newComp}%`,
          evidenceUrl,
          timestamp: new Date(),
        });

        // Trigger notification if newly completed
        if (newComp === 100 && prevComp < 100) {
          await Notification.create({
            title: `Activity Completed: ${activity.name}`,
            message: `${user.name} marked ${activity.name} on Item #${item.itemNumberFormatted} (${item.name}) as 100% complete.`,
            type: "progress_updated",
            link: `/plant/construction-items/${item.itemNumber}`,
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Activity updated and department progress dynamically recalculated",
      activity,
      recalculatedDeptProgress: roundedDeptProgress,
      overallItemProgress: item?.overallProgress,
    });
  } catch (err: any) {
    console.error("Activity update error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Add a new activity or configure activity weights for an item
export async function POST(req: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();
    const body = await req.json();

    const { itemId, department, name, weight, order, assignedTo } = body;

    if (!itemId || !department || !name || weight === undefined) {
      return NextResponse.json(
        { error: "itemId, department, name, and weight are required" },
        { status: 400 }
      );
    }

    const item = await ConstructionItem.findById(itemId);
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const newActivity = await ConstructionActivity.create({
      itemId: item._id,
      itemNumber: item.itemNumber,
      department,
      name,
      weight: Number(weight),
      completionPercentage: 0,
      status: "Not Started",
      order: order || 99,
      assignedTo,
      lastUpdatedDate: new Date(),
      updatedBy: user ? user.name : "System",
    });

    return NextResponse.json({
      success: true,
      message: "Activity added successfully",
      activity: newActivity,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
