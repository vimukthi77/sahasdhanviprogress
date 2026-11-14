import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConstructionItem } from "@/models/ConstructionItem";
import { ProjectSetting } from "@/models/ProjectSetting";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();
    const settings = await ProjectSetting.findOne().lean();
    const items = await ConstructionItem.find()
      .select("itemNumber itemNumberFormatted name category plotPosition overallProgress civilProgress mechanicalProgress electricalProgress status responsiblePersons")
      .sort({ itemNumber: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      imageUrl: settings?.plotPlanImageUrl || "/images/plot-plan.jpg",
      dimensions: settings?.plotPlanDimensions || { width: 2000, height: 1100 },
      items,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// Bulk or single item coordinate calibration update
export async function PUT(req: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();
    const body = await req.json();

    if (Array.isArray(body.items)) {
      // Bulk update coordinates
      for (const itemCoord of body.items) {
        await ConstructionItem.findOneAndUpdate(
          { itemNumber: itemCoord.itemNumber },
          {
            $set: {
              "plotPosition.x": Number(itemCoord.x),
              "plotPosition.y": Number(itemCoord.y),
              lastUpdatedDate: new Date(),
              updatedBy: user ? user.name : "Admin Calibration",
            },
          }
        );
      }
      return NextResponse.json({ success: true, message: `Updated coordinates for ${body.items.length} items.` });
    } else if (body.itemNumber && body.x !== undefined && body.y !== undefined) {
      // Single item update
      const updated = await ConstructionItem.findOneAndUpdate(
        { itemNumber: body.itemNumber },
        {
          $set: {
            "plotPosition.x": Number(body.x),
            "plotPosition.y": Number(body.y),
            lastUpdatedDate: new Date(),
            updatedBy: user ? user.name : "Admin Calibration",
          },
        },
        { new: true }
      );
      return NextResponse.json({ success: true, message: `Calibrated Item #${body.itemNumber}`, item: updated });
    }

    return NextResponse.json({ error: "Invalid calibration payload" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
