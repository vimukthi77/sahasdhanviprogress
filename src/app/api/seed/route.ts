import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { ConstructionItem } from "@/models/ConstructionItem";
import { ConstructionActivity } from "@/models/ConstructionActivity";
import { ActivityTemplate } from "@/models/ActivityTemplate";
import { Deliverable } from "@/models/Deliverable";
import { ProcurementRecord } from "@/models/ProcurementRecord";
import { ProjectSetting } from "@/models/ProjectSetting";
import { Notification } from "@/models/Notification";
import {
  SEED_CONSTRUCTION_ITEMS,
  SEED_USERS,
  DEFAULT_CIVIL_ACTIVITIES,
  DEFAULT_MECH_ACTIVITIES,
  DEFAULT_ELEC_ACTIVITIES,
  SAMPLE_DELIVERABLES_SEED,
} from "@/lib/seedData";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const force = url.searchParams.get("force") === "true";

    const existingCount = await ConstructionItem.countDocuments();
    if (existingCount >= 71 && !force) {
      return NextResponse.json({
        message: "Database already populated with 71 equipment items.",
        count: existingCount,
      });
    }

    if (force) {
      await Promise.all([
        User.deleteMany({}),
        ConstructionItem.deleteMany({}),
        ConstructionActivity.deleteMany({}),
        ActivityTemplate.deleteMany({}),
        Deliverable.deleteMany({}),
        ProcurementRecord.deleteMany({}),
        ProjectSetting.deleteMany({}),
        Notification.deleteMany({}),
      ]);
    }

    // 1. Seed Users
    const defaultPasswordHash = await hashPassword("Admin@12345");
    const createdUsers = [];
    for (const u of SEED_USERS) {
      const existing = await User.findOne({ email: u.email });
      if (!existing) {
        const nu = await User.create({
          ...u,
          passwordHash: defaultPasswordHash,
          isActive: true,
        });
        createdUsers.push(nu);
      } else {
        createdUsers.push(existing);
      }
    }

    const civilEng = createdUsers.find((u) => u.email === "civil.engineer@lakdhanavi.com") || createdUsers[0];
    const mechEng = createdUsers.find((u) => u.email === "mech.engineer@lakdhanavi.com") || createdUsers[0];
    const elecEng = createdUsers.find((u) => u.email === "elec.engineer@lakdhanavi.com") || createdUsers[0];

    // 2. Seed Activity Templates
    await ActivityTemplate.create([
      {
        name: "Standard Civil Foundation & Structure",
        category: "General",
        department: "Civil",
        activities: DEFAULT_CIVIL_ACTIVITIES.map((a) => ({ name: a.name, defaultWeight: a.weight, order: a.order })),
        isDefault: true,
      },
      {
        name: "Standard Mechanical Equipment & Piping",
        category: "General",
        department: "Mechanical",
        activities: DEFAULT_MECH_ACTIVITIES.map((a) => ({ name: a.name, defaultWeight: a.weight, order: a.order })),
        isDefault: true,
      },
      {
        name: "Standard Electrical Substation & Power",
        category: "General",
        department: "Electrical",
        activities: DEFAULT_ELEC_ACTIVITIES.map((a) => ({ name: a.name, defaultWeight: a.weight, order: a.order })),
        isDefault: true,
      },
    ]);

    // 3. Seed Construction Items and their Activities
    const createdItems = [];
    for (const item of SEED_CONSTRUCTION_ITEMS) {
      let existing = await ConstructionItem.findOne({ itemNumber: item.itemNumber });
      if (!existing) {
        // Initial progress variation based on realistic power plant construction phase:
        // Civil groundwork & foundations on tanks/HRSG/buildings in progress, some completed
        let civilInit = 0;
        let mechInit = 0;
        let elecInit = 0;

        // Realistic progression by item group:
        if ([1, 2, 7, 45].includes(item.itemNumber)) {
          // Tanks
          civilInit = 85;
          mechInit = 60;
          elecInit = 25;
        } else if ([11, 24, 27, 70].includes(item.itemNumber)) {
          // GT / HRSG Area
          civilInit = 70;
          mechInit = 45;
          elecInit = 20;
        } else if ([19, 71].includes(item.itemNumber)) {
          // ST Area
          civilInit = 55;
          mechInit = 30;
          elecInit = 15;
        } else if ([21, 22].includes(item.itemNumber)) {
          // Cooling Tower
          civilInit = 75;
          mechInit = 40;
          elecInit = 20;
        } else if ([23, 37, 47].includes(item.itemNumber)) {
          // Buildings
          civilInit = 90;
          mechInit = 50;
          elecInit = 40;
        } else if ([46].includes(item.itemNumber)) {
          // Boundary Wall
          civilInit = 95;
          mechInit = 0;
          elecInit = 80;
        } else if ([32, 39, 49, 50].includes(item.itemNumber)) {
          // Transformers / 220kV cables
          civilInit = 60;
          mechInit = 40;
          elecInit = 50;
        } else {
          // General
          civilInit = (item.itemNumber % 4) * 20;
          mechInit = (item.itemNumber % 3) * 15;
          elecInit = (item.itemNumber % 5) * 10;
        }

        const deptWeights = { civil: 35, mechanical: 40, electrical: 25 };
        const overall = (civilInit * deptWeights.civil + mechInit * deptWeights.mechanical + elecInit * deptWeights.electrical) / 100;
        
        let status: "Not Started" | "In Progress" | "Delayed" | "Completed" = "Not Started";
        if (overall >= 100) status = "Completed";
        else if (overall > 0) status = "In Progress";
        if ([3, 16, 52].includes(item.itemNumber)) status = "Delayed"; // sample realistic delay for monitoring

        const doc = await ConstructionItem.create({
          itemNumber: item.itemNumber,
          itemNumberFormatted: item.itemNumberFormatted,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          capacity: item.capacity || "",
          diameter: item.diameter || "",
          height: item.height || "",
          description: `${item.name} (Item #${item.itemNumberFormatted}) for Lakdhanavi Power Plant Project`,
          plotPosition: {
            x: item.plotX,
            y: item.plotY,
            width: item.shape === "rect" ? 4.5 : 3.5,
            height: item.shape === "rect" ? 3.5 : 3.5,
            radius: item.shape === "circle" ? 2.5 : 0,
            shape: item.shape,
          },
          threeDPosition: item.threeD,
          departmentWeights: deptWeights,
          civilProgress: Math.min(100, Math.round(civilInit * 10) / 10),
          mechanicalProgress: Math.min(100, Math.round(mechInit * 10) / 10),
          electricalProgress: Math.min(100, Math.round(elecInit * 10) / 10),
          overallProgress: Math.min(100, Math.round(overall * 10) / 10),
          status,
          responsiblePersons: [
            { userId: civilEng._id, name: civilEng.name, department: "Civil", email: civilEng.email },
            { userId: mechEng._id, name: mechEng.name, department: "Mechanical", email: mechEng.email },
            { userId: elecEng._id, name: elecEng.name, department: "Electrical", email: elecEng.email },
          ],
          lastUpdatedDate: new Date(),
          updatedBy: "System Setup",
        });

        // Create Activities for each department
        const civilActivities = DEFAULT_CIVIL_ACTIVITIES.map((act) => {
          const comp = civilInit > 0 ? (act.order <= Math.ceil((civilInit / 100) * 7) ? 100 : 0) : 0;
          return {
            itemId: doc._id,
            itemNumber: doc.itemNumber,
            department: "Civil",
            name: act.name,
            weight: act.weight,
            completionPercentage: comp,
            status: comp === 100 ? "Completed" : comp > 0 ? "In Progress" : "Not Started",
            order: act.order,
            assignedTo: { userId: civilEng._id, name: civilEng.name, email: civilEng.email },
            lastUpdatedDate: new Date(),
            updatedBy: "System Seed",
          };
        });

        const mechActivities = DEFAULT_MECH_ACTIVITIES.map((act) => {
          const comp = mechInit > 0 ? (act.order <= Math.ceil((mechInit / 100) * 7) ? 100 : 0) : 0;
          return {
            itemId: doc._id,
            itemNumber: doc.itemNumber,
            department: "Mechanical",
            name: act.name,
            weight: act.weight,
            completionPercentage: comp,
            status: comp === 100 ? "Completed" : comp > 0 ? "In Progress" : "Not Started",
            order: act.order,
            assignedTo: { userId: mechEng._id, name: mechEng.name, email: mechEng.email },
            lastUpdatedDate: new Date(),
            updatedBy: "System Seed",
          };
        });

        const elecActivities = DEFAULT_ELEC_ACTIVITIES.map((act) => {
          const comp = elecInit > 0 ? (act.order <= Math.ceil((elecInit / 100) * 7) ? 100 : 0) : 0;
          return {
            itemId: doc._id,
            itemNumber: doc.itemNumber,
            department: "Electrical",
            name: act.name,
            weight: act.weight,
            completionPercentage: comp,
            status: comp === 100 ? "Completed" : comp > 0 ? "In Progress" : "Not Started",
            order: act.order,
            assignedTo: { userId: elecEng._id, name: elecEng.name, email: elecEng.email },
            lastUpdatedDate: new Date(),
            updatedBy: "System Seed",
          };
        });

        await ConstructionActivity.insertMany([
          ...civilActivities,
          ...mechActivities,
          ...elecActivities,
        ]);

        // Create sample procurement record for key equipment items
        if ([1, 2, 7, 9, 11, 19, 21, 24, 27, 32, 39, 45].includes(item.itemNumber)) {
          await ProcurementRecord.create({
            itemId: doc._id,
            itemNumber: doc.itemNumber,
            equipmentName: doc.name,
            supplierName: item.itemNumber === 24 || item.itemNumber === 27 ? "Siemens Energy" : item.itemNumber === 11 ? "Nooter/Eriksen" : "Lanka Heavy Industries",
            poNumber: `PO-LAK-2026-${1000 + item.itemNumber}`,
            poDate: new Date("2026-01-15"),
            quantity: item.quantity,
            expectedDeliveryDate: new Date("2026-06-30"),
            actualDeliveryDate: [1, 2, 7, 24].includes(item.itemNumber) ? new Date("2026-05-20") : undefined,
            vesselName: "MV Lanka Fortune",
            shipmentReference: `BL-COL-2026-${item.itemNumber}`,
            portArrivalDate: new Date("2026-05-10"),
            siteDeliveryDate: new Date("2026-05-18"),
            status: [1, 2, 7, 24].includes(item.itemNumber) ? "Delivered to Site" : "Shipped",
            stages: [
              { stageName: "Procurement Initiated", order: 1, status: "Completed", actualDate: new Date("2026-01-10") },
              { stageName: "Technical Approval", order: 2, status: "Completed", actualDate: new Date("2026-01-28") },
              { stageName: "Purchase Order Issued", order: 3, status: "Completed", actualDate: new Date("2026-02-15") },
              { stageName: "Manufacturing", order: 4, status: "Completed", actualDate: new Date("2026-04-10") },
              { stageName: "Factory Inspection", order: 5, status: "Completed", actualDate: new Date("2026-04-25") },
              { stageName: "Shipped", order: 6, status: [1, 2, 7, 24].includes(item.itemNumber) ? "Completed" : "In Progress", actualDate: new Date("2026-05-02") },
              { stageName: "Delivered to Site", order: 10, status: [1, 2, 7, 24].includes(item.itemNumber) ? "Completed" : "Pending" },
            ],
            remarks: "Critical package under fast-track EPC schedule",
          });
        }

        createdItems.push(doc);
      }
    }

    // 4. Seed Deliverables
    for (const d of SAMPLE_DELIVERABLES_SEED) {
      const existing = await Deliverable.findOne({
        department: d.department,
        documentNumber: d.documentNumber,
      });
      if (!existing) {
        let assignedUser = civilEng;
        if (d.department === "Mechanical") assignedUser = mechEng;
        if (d.department === "Electrical") assignedUser = elecEng;

        await Deliverable.create({
          ...d,
          responsiblePerson: {
            userId: assignedUser._id,
            name: assignedUser.name,
            email: assignedUser.email,
          },
          lastUpdatedDate: new Date(),
          updatedBy: "System Deliverable Seed",
        });
      }
    }

    // 5. Seed Project Settings
    const existingSetting = await ProjectSetting.findOne();
    if (!existingSetting) {
      await ProjectSetting.create({
        projectName: "Lakdhanavi Combined Cycle Power Plant Project",
        projectCode: "LAK-350MW-CCPP",
        clientName: "Lakdhanavi Limited",
        contractorName: "Sahsdhanvi Progress EPC Joint Venture",
        defaultDepartmentWeights: { civil: 35, mechanical: 40, electrical: 25 },
        plotPlanImageUrl: "/images/plot-plan.jpg",
        plotPlanDimensions: { width: 2000, height: 1100 },
        startDate: new Date("2025-06-01"),
        targetCompletionDate: new Date("2027-12-31"),
        updatedBy: "System Administrator",
      });
    }

    // 6. Seed Sample Notifications
    await Notification.create([
      {
        recipientId: civilEng._id,
        recipientRole: "responsible_person",
        recipientDepartment: "Civil",
        title: "Excavation Milestone Inspection Required",
        message: "Item #01 LPG Storage Tank foundation excavation is ready for structural civil review.",
        type: "task_assigned",
        link: "/plant/construction-items/1",
        isRead: false,
      },
      {
        recipientId: mechEng._id,
        recipientRole: "responsible_person",
        recipientDepartment: "Mechanical",
        title: "DTS Feedback Received: P&ID Gas Turbine",
        message: "LAK-MEC-PID-001 has been reviewed with approval comments for Rev 2.",
        type: "document_submitted",
        link: "/deliverables/mechanical",
        isRead: false,
      },
      {
        recipientRole: "project_manager",
        title: "Item #16 Gas Final Filter Delayed",
        message: "Civil foundation is currently delayed by 12 days awaiting vendor anchor bolt drawings.",
        type: "task_overdue",
        link: "/plant/construction-items/16",
        isRead: false,
      },
    ]);

    return NextResponse.json({
      success: true,
      message: "Successfully seeded 71 equipment items, activities, deliverables, users, and settings.",
      itemsCount: createdItems.length || existingCount,
    });
  } catch (err: any) {
    console.error("Seed error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
