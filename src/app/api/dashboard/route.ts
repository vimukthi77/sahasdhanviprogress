import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConstructionItem } from "@/models/ConstructionItem";
import { Deliverable } from "@/models/Deliverable";
import { ProcurementRecord } from "@/models/ProcurementRecord";
import { ProgressUpdate } from "@/models/ProgressUpdate";
import { ConstructionActivity } from "@/models/ConstructionActivity";

export async function GET() {
  try {
    await connectDB();

    // Ensure database has initial data if empty
    const itemCount = await ConstructionItem.countDocuments();
    if (itemCount === 0) {
      // Trigger seed internally if empty
      // Return empty structures if not yet seeded
      return NextResponse.json({
        needsSeed: true,
        message: "Database needs initialization with 71 equipment items.",
      });
    }

    // 1. Fetch Construction Items
    const items = await ConstructionItem.find().sort({ itemNumber: 1 }).lean();

    const totalItems = items.length;
    let completedItems = 0;
    let inProgressItems = 0;
    let delayedItems = 0;
    let notStartedItems = 0;

    let sumCivil = 0;
    let sumMech = 0;
    let sumElec = 0;
    let sumOverall = 0;

    const delayedList: any[] = [];
    const equipmentProgressList: any[] = [];

    for (const it of items) {
      sumCivil += it.civilProgress || 0;
      sumMech += it.mechanicalProgress || 0;
      sumElec += it.electricalProgress || 0;
      sumOverall += it.overallProgress || 0;

      if (it.overallProgress >= 100) {
        completedItems++;
      } else if (it.status === "Delayed") {
        delayedItems++;
        delayedList.push({
          itemNumber: it.itemNumber,
          itemNumberFormatted: it.itemNumberFormatted,
          name: it.name,
          category: it.category,
          overallProgress: it.overallProgress,
          civilProgress: it.civilProgress,
          mechanicalProgress: it.mechanicalProgress,
          electricalProgress: it.electricalProgress,
          remarks: it.remarks || "Critical path milestone attention required",
        });
      } else if (it.overallProgress > 0) {
        inProgressItems++;
      } else {
        notStartedItems++;
      }

      equipmentProgressList.push({
        id: it._id,
        itemNumber: it.itemNumber,
        itemNumberFormatted: it.itemNumberFormatted,
        name: it.name,
        category: it.category,
        overall: it.overallProgress,
        civil: it.civilProgress,
        mech: it.mechanicalProgress,
        elec: it.electricalProgress,
        status: it.status,
      });
    }

    const avgCivil = totalItems > 0 ? sumCivil / totalItems : 0;
    const avgMech = totalItems > 0 ? sumMech / totalItems : 0;
    const avgElec = totalItems > 0 ? sumElec / totalItems : 0;
    const avgOverall = totalItems > 0 ? sumOverall / totalItems : 0;

    // 2. Fetch Deliverables (Module B)
    const deliverables = await Deliverable.find().lean();
    const totalDeliverables = deliverables.length;

    let approvedDocs = 0;
    let underReviewDocs = 0;
    let revisionReqDocs = 0;
    let pendingDocs = 0;
    let ifcDocs = 0;
    let sumDeliverableProgress = 0;

    const deptDeliverables: Record<string, { total: number; approved: number; sumProgress: number }> = {
      Civil: { total: 0, approved: 0, sumProgress: 0 },
      Mechanical: { total: 0, approved: 0, sumProgress: 0 },
      Electrical: { total: 0, approved: 0, sumProgress: 0 },
    };

    for (const d of deliverables) {
      sumDeliverableProgress += d.progressPercentage || 0;
      const dept = d.department;
      if (deptDeliverables[dept]) {
        deptDeliverables[dept].total++;
        deptDeliverables[dept].sumProgress += d.progressPercentage || 0;
      }

      if (d.status === "Approved" || d.status === "Issued for Construction") {
        approvedDocs++;
        if (deptDeliverables[dept]) deptDeliverables[dept].approved++;
      } else if (d.status === "Submitted" || d.status === "Under Client Review") {
        underReviewDocs++;
      } else if (d.status === "Revision Required" || d.status === "Comments Received") {
        revisionReqDocs++;
      } else {
        pendingDocs++;
      }

      if (d.issuedForConstruction) {
        ifcDocs++;
      }
    }

    const avgDeliverablesProgress =
      totalDeliverables > 0 ? sumDeliverableProgress / totalDeliverables : 0;

    // 3. Procurement stats
    const procurements = await ProcurementRecord.find().lean();
    const totalProcurements = procurements.length;
    let deliveredToSite = 0;
    let shipped = 0;
    let manufacturing = 0;
    let poIssued = 0;

    for (const p of procurements) {
      if (p.status === "Delivered to Site" || p.status === "Installation Started" || p.status === "Installation Completed") {
        deliveredToSite++;
      } else if (p.status === "Shipped" || p.status === "Port Arrival" || p.status === "Customs Clearance") {
        shipped++;
      } else if (p.status === "Manufacturing" || p.status === "Factory Inspection") {
        manufacturing++;
      } else {
        poIssued++;
      }
    }

    // 4. Recent audit updates
    const recentUpdates = await ProgressUpdate.find()
      .sort({ timestamp: -1 })
      .limit(8)
      .lean();

    // 5. Category grouping for construction
    const categoryMap: Record<string, { total: number; sumProgress: number }> = {};
    for (const it of items) {
      const cat = it.category || "General";
      if (!categoryMap[cat]) categoryMap[cat] = { total: 0, sumProgress: 0 };
      categoryMap[cat].total++;
      categoryMap[cat].sumProgress += it.overallProgress || 0;
    }

    const categoryProgress = Object.entries(categoryMap).map(([category, data]) => ({
      category,
      count: data.total,
      progress: Math.round((data.sumProgress / data.total) * 10) / 10,
    }));

    return NextResponse.json({
      success: true,
      needsSeed: false,
      kpis: {
        construction: {
          overallProgress: Math.round(avgOverall * 10) / 10,
          civilProgress: Math.round(avgCivil * 10) / 10,
          mechanicalProgress: Math.round(avgMech * 10) / 10,
          electricalProgress: Math.round(avgElec * 10) / 10,
          totalItems,
          completedItems,
          inProgressItems,
          delayedItems,
          notStartedItems,
        },
        deliverables: {
          overallProgress: Math.round(avgDeliverablesProgress * 10) / 10,
          totalDeliverables,
          approvedDocs,
          underReviewDocs,
          revisionReqDocs,
          pendingDocs,
          ifcDocs,
        },
        procurement: {
          total: totalProcurements,
          deliveredToSite,
          shipped,
          manufacturing,
          poIssued,
        },
      },
      departmentComparison: [
        {
          department: "Civil",
          constructionProgress: Math.round(avgCivil * 10) / 10,
          deliverablesProgress:
            deptDeliverables.Civil.total > 0
              ? Math.round((deptDeliverables.Civil.sumProgress / deptDeliverables.Civil.total) * 10) / 10
              : 0,
          totalDeliverables: deptDeliverables.Civil.total,
          approvedDeliverables: deptDeliverables.Civil.approved,
        },
        {
          department: "Mechanical",
          constructionProgress: Math.round(avgMech * 10) / 10,
          deliverablesProgress:
            deptDeliverables.Mechanical.total > 0
              ? Math.round((deptDeliverables.Mechanical.sumProgress / deptDeliverables.Mechanical.total) * 10) / 10
              : 0,
          totalDeliverables: deptDeliverables.Mechanical.total,
          approvedDeliverables: deptDeliverables.Mechanical.approved,
        },
        {
          department: "Electrical",
          constructionProgress: Math.round(avgElec * 10) / 10,
          deliverablesProgress:
            deptDeliverables.Electrical.total > 0
              ? Math.round((deptDeliverables.Electrical.sumProgress / deptDeliverables.Electrical.total) * 10) / 10
              : 0,
          totalDeliverables: deptDeliverables.Electrical.total,
          approvedDeliverables: deptDeliverables.Electrical.approved,
        },
      ],
      categoryProgress,
      delayedItems: delayedList,
      equipmentProgressList: equipmentProgressList.slice(0, 20),
      recentUpdates,
    });
  } catch (err: any) {
    console.error("Dashboard error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
