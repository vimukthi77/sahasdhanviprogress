import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITemplateActivity {
  name: string;
  defaultWeight: number;
  order: number;
}

export interface IActivityTemplate extends Document {
  name: string; // e.g. "Storage Tanks Civil Template"
  category: string; // "Tanks", "Generators", "Piping", "Transformers", "Buildings", "General"
  department: "Civil" | "Mechanical" | "Electrical";
  activities: ITemplateActivity[];
  isDefault: boolean;
  createdBy: string;
}

const ActivityTemplateSchema = new Schema<IActivityTemplate>(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    department: { type: String, enum: ["Civil", "Mechanical", "Electrical"], required: true },
    activities: [
      {
        name: { type: String, required: true },
        defaultWeight: { type: Number, required: true },
        order: { type: Number, default: 0 },
      },
    ],
    isDefault: { type: Boolean, default: false },
    createdBy: { type: String, default: "System Admin" },
  },
  { timestamps: true }
);

export const ActivityTemplate: Model<IActivityTemplate> =
  mongoose.models.ActivityTemplate ||
  mongoose.model<IActivityTemplate>("ActivityTemplate", ActivityTemplateSchema);
