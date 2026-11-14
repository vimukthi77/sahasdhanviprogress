import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ProcurementRecord } from "@/models/ProcurementRecord";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const itemNumber = url.searchParams.get("itemNumber");

    const query: any = {};
    if (itemNumber) query.itemNumber = parseInt(itemNumber, 10);

    const records = await ProcurementRecord.find(query).sort({ itemNumber: 1 }).lean();
    return NextResponse.json({ success: true, count: records.length, records });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();
    const body = await req.json();

    const { id, itemNumber, status, supplierName, poNumber, vesselName, shipmentReference, portArrivalDate, siteDeliveryDate, stages, remarks } = body;

    let record;
    if (id) {
      record = await ProcurementRecord.findById(id);
    } else if (itemNumber) {
      record = await ProcurementRecord.findOne({ itemNumber });
    }

    if (!record) {
      return NextResponse.json({ error: "Procurement record not found" }, { status: 404 });
    }

    if (status !== undefined) record.status = status;
    if (supplierName !== undefined) record.supplierName = supplierName;
    if (poNumber !== undefined) record.poNumber = poNumber;
    if (vesselName !== undefined) record.vesselName = vesselName;
    if (shipmentReference !== undefined) record.shipmentReference = shipmentReference;
    if (portArrivalDate !== undefined) record.portArrivalDate = portArrivalDate;
    if (siteDeliveryDate !== undefined) record.siteDeliveryDate = siteDeliveryDate;
    if (stages !== undefined) record.stages = stages;
    if (remarks !== undefined) record.remarks = remarks;

    await record.save();

    return NextResponse.json({
      success: true,
      message: "Procurement record updated successfully",
      record,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
