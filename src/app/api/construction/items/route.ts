import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConstructionItem } from "@/models/ConstructionItem";

export async function GET(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category") || "";
    const status = url.searchParams.get("status") || "";
    const department = url.searchParams.get("department") || ""; // civil, mech, elec filter

    const query: any = {};

    if (search) {
      const searchNum = parseInt(search, 10);
      if (!isNaN(searchNum)) {
        query.$or = [
          { itemNumber: searchNum },
          { name: { $regex: search, $options: "i" } },
        ];
      } else {
        query.name = { $regex: search, $options: "i" };
      }
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (status && status !== "All") {
      query.status = status;
    }

    const items = await ConstructionItem.find(query).sort({ itemNumber: 1 }).lean();

    // If department filter specified, we can sort or highlight
    return NextResponse.json({
      success: true,
      count: items.length,
      items,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
