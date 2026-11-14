import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProcurementStage {
  stageName: string;
  order: number;
  status: "Pending" | "In Progress" | "Completed" | "Delayed" | "Skipped";
  targetDate?: Date;
  actualDate?: Date;
  remarks?: string;
}

export interface IProcurementRecord extends Document {
  itemId?: mongoose.Types.ObjectId;
  itemNumber: number;
  equipmentName: string;
  supplierName: string;
  poNumber: string;
  poDate?: Date;
  quantity: number;
  expectedDeliveryDate?: Date;
  actualDeliveryDate?: Date;
  vesselName?: string;
  shipmentReference?: string;
  portArrivalDate?: Date;
  siteDeliveryDate?: Date;
  status:
    | "Procurement Initiated"
    | "Technical Approval"
    | "Purchase Order Issued"
    | "Manufacturing"
    | "Factory Inspection"
    | "Shipment Preparation"
    | "Shipped"
    | "Port Arrival"
    | "Customs Clearance"
    | "Delivered to Site"
    | "Installation Started"
    | "Installation Completed";
  stages: IProcurementStage[];
  remarks?: string;
  documents?: Array<{
    name: string;
    url: string;
    uploadedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ProcurementStageSchema = new Schema<IProcurementStage>(
  {
    stageName: { type: String, required: true },
    order: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed", "Delayed", "Skipped"],
      default: "Pending",
    },
    targetDate: { type: Date },
    actualDate: { type: Date },
    remarks: { type: String, default: "" },
  },
  { _id: false }
);

const ProcurementRecordSchema = new Schema<IProcurementRecord>(
  {
    itemId: { type: Schema.Types.ObjectId, ref: "ConstructionItem" },
    itemNumber: { type: Number, required: true, index: true },
    equipmentName: { type: String, required: true },
    supplierName: { type: String, default: "" },
    poNumber: { type: String, default: "" },
    poDate: { type: Date },
    quantity: { type: Number, default: 1 },
    expectedDeliveryDate: { type: Date },
    actualDeliveryDate: { type: Date },
    vesselName: { type: String, default: "" },
    shipmentReference: { type: String, default: "" },
    portArrivalDate: { type: Date },
    siteDeliveryDate: { type: Date },
    status: {
      type: String,
      default: "Procurement Initiated",
      index: true,
    },
    stages: { type: [ProcurementStageSchema], default: [] },
    remarks: { type: String, default: "" },
    documents: [
      {
        name: { type: String },
        url: { type: String },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const ProcurementRecord: Model<IProcurementRecord> =
  mongoose.models.ProcurementRecord ||
  mongoose.model<IProcurementRecord>("ProcurementRecord", ProcurementRecordSchema);
