import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConstructionItem } from "@/models/ConstructionItem";
import { ConstructionActivity } from "@/models/ConstructionActivity";
import { Deliverable } from "@/models/Deliverable";

export async function GET(req: Request, { params }: { params: { dept: string } }) {
  try {
    await connectDB();
    const rawDept = params.dept.toLowerCase();
    let department = "Civil";
    if (rawDept.includes("mech")) department = "Mechanical";
    if (rawDept.includes("elec")) department = "Electrical";

    // 1. Fetch all Construction Items with their department progress
    const items = await ConstructionItem.find()
      .select("itemNumber itemNumberFormatted name category status civilProgress mechanicalProgress electricalProgress overallProgress departmentWeights")
      .sort({ itemNumber: 1 })
      .lean();

    const deptProgressKey =
      department === "Civil" ? "civilProgress" : department === "Mechanical" ? "mechanicalProgress" : "electricalProgress";

    let sumProgress = 0;
    let completedCount = 0;
    let inProgressCount = 0;
    let notStartedCount = 0;
    let delayedCount = 0;

    for (const it of items) {
      const p = (it as any)[deptProgressKey] || 0;
      sumProgress += p;
      if (p >= 100) completedCount++;
      else if (it.status === "Delayed") delayedCount++;
      else if (p > 0) inProgressCount++;
      else notStartedCount++;
    }

    const avgConstructionProgress = items.length > 0 ? Math.round((sumProgress / items.length) * 10) / 10 : 0;

    // 2. Fetch all department activities
    const activities = await ConstructionActivity.find({ department })
      .sort({ itemNumber: 1, order: 1 })
      .lean();

    // 3. Fetch all department deliverables
    const deliverables = await Deliverable.find({ department })
      .sort({ documentNumber: 1 })
      .lean();

    let deliverableSum = 0;
    let approvedDeliverables = 0;
    let underReviewDeliverables = 0;
    let revisionRequiredDeliverables = 0;
    let ifcCount = 0;

    for (const d of deliverables) {
      deliverableSum += d.progressPercentage || 0;
      if (d.status === "Approved" || d.status === "Issued for Construction") approvedDeliverables++;
      else if (d.status === "Submitted" || d.status === "Under Client Review") underReviewDeliverables++;
      else if (d.status === "Revision Required" || d.status === "Comments Received") revisionRequiredDeliverables++;
      if (d.issuedForConstruction) ifcCount++;
    }

    const avgDeliverablesProgress =
      deliverables.length > 0 ? Math.round((deliverableSum / deliverables.length) * 10) / 10 : 0;

    return NextResponse.json({
      success: true,
      department,
      constructionStats: {
        avgProgress: avgConstructionProgress,
        totalItems: items.length,
        completedCount,
        inProgressCount,
        delayedCount,
        notStartedCount,
      },
      deliverableStats: {
        avgProgress: avgDeliverablesProgress,
        totalDeliverables: deliverables.length,
        approvedDeliverables,
        underReviewDeliverables,
        revisionRequiredDeliverables,
        ifcCount,
      },
      items,
      activities: activities.slice(0, 100),
      deliverables,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
