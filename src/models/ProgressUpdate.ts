import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProgressUpdate extends Document {
  targetType: "ConstructionItem" | "ConstructionActivity" | "Deliverable" | "Procurement";
  targetId: mongoose.Types.ObjectId;
  targetIdentifier: string; // e.g. "Item #01 - LPG Storage Tank" or "C-DWG-001"
  department?: "Civil" | "Mechanical" | "Electrical" | "General";
  userId: mongoose.Types.ObjectId;
  userName: string;
  userRole: string;
  fieldChanged: string; // e.g. "civilProgress", "completionPercentage", "status", "revision"
  previousValue: string | number;
  newValue: string | number;
  remarks: string;
  evidenceUrl?: string;
  timestamp: Date;
}

const ProgressUpdateSchema = new Schema<IProgressUpdate>(
  {
    targetType: {
      type: String,
      enum: ["ConstructionItem", "ConstructionActivity", "Deliverable", "Procurement"],
      required: true,
      index: true,
    },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    targetIdentifier: { type: String, required: true },
    department: { type: String, enum: ["Civil", "Mechanical", "Electrical", "General"] },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    userRole: { type: String, required: true },
    fieldChanged: { type: String, required: true },
    previousValue: { type: Schema.Types.Mixed, required: true },
    newValue: { type: Schema.Types.Mixed, required: true },
    remarks: { type: String, default: "" },
    evidenceUrl: { type: String },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const ProgressUpdate: Model<IProgressUpdate> =
  mongoose.models.ProgressUpdate ||
  mongoose.model<IProgressUpdate>("ProgressUpdate", ProgressUpdateSchema);
