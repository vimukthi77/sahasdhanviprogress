import mongoose, { Schema, Document, Model } from "mongoose";

export interface IConstructionActivity extends Document {
  itemId: mongoose.Types.ObjectId;
  itemNumber: number;
  department: "Civil" | "Mechanical" | "Electrical";
  name: string;
  weight: number; // percentage (e.g. 15 for 15%)
  completionPercentage: number; // 0 - 100
  status: "Not Started" | "In Progress" | "Delayed" | "Completed";
  
  order: number;
  plannedStartDate?: Date;
  plannedEndDate?: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;

  plannedMandays?: number;
  actualMandays?: number;

  assignedTo?: {
    userId?: mongoose.Types.ObjectId;
    name: string;
    email?: string;
  };

  remarks?: string;
  attachments?: Array<{
    name: string;
    url: string;
    uploadedAt: Date;
    size?: number;
  }>;

  lastUpdatedDate: Date;
  updatedBy: string;
}

const ConstructionActivitySchema = new Schema<IConstructionActivity>(
  {
    itemId: { type: Schema.Types.ObjectId, ref: "ConstructionItem", required: true, index: true },
    itemNumber: { type: Number, required: true, index: true },
    department: { type: String, enum: ["Civil", "Mechanical", "Electrical"], required: true, index: true },
    name: { type: String, required: true, trim: true },
    weight: { type: Number, required: true, min: 0, max: 100 },
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Delayed", "Completed"],
      default: "Not Started",
      index: true,
    },
    order: { type: Number, default: 0 },
    plannedStartDate: { type: Date },
    plannedEndDate: { type: Date },
    actualStartDate: { type: Date },
    actualEndDate: { type: Date },
    plannedMandays: { type: Number, default: 0 },
    actualMandays: { type: Number, default: 0 },
    assignedTo: {
      userId: { type: Schema.Types.ObjectId, ref: "User" },
      name: { type: String },
      email: { type: String },
    },
    remarks: { type: String, default: "" },
    attachments: [
      {
        name: { type: String },
        url: { type: String },
        uploadedAt: { type: Date, default: Date.now },
        size: { type: Number },
      },
    ],
    lastUpdatedDate: { type: Date, default: Date.now },
    updatedBy: { type: String, default: "System" },
  },
  { timestamps: true }
);

export const ConstructionActivity: Model<IConstructionActivity> =
  mongoose.models.ConstructionActivity ||
  mongoose.model<IConstructionActivity>("ConstructionActivity", ConstructionActivitySchema);
