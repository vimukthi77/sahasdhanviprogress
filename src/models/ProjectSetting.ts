import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProjectSetting extends Document {
  projectName: string;
  projectCode: string;
  clientName: string;
  contractorName: string;
  defaultDepartmentWeights: {
    civil: number;
    mechanical: number;
    electrical: number;
  };
  plotPlanImageUrl: string;
  plotPlanDimensions: {
    width: number;
    height: number;
  };
  startDate?: Date;
  targetCompletionDate?: Date;
  updatedBy: string;
  updatedAt: Date;
}

const ProjectSettingSchema = new Schema<IProjectSetting>(
  {
    projectName: { type: String, default: "Sahasdhanvi 350 MW Combined Cycle Power Plant" },
    projectCode: { type: String, default: "SAHAS-350MW-CCPP" },
    clientName: { type: String, default: "Lakdhanavi Limited" },
    contractorName: { type: String, default: "Sahasdhanvi Progress EPC" },
    defaultDepartmentWeights: {
      civil: { type: Number, default: 35 },
      mechanical: { type: Number, default: 40 },
      electrical: { type: Number, default: 25 },
    },
    plotPlanImageUrl: { type: String, default: "/images/plot-plan.jpg" },
    plotPlanDimensions: {
      width: { type: Number, default: 2000 },
      height: { type: Number, default: 1100 },
    },
    startDate: { type: Date },
    targetCompletionDate: { type: Date },
    updatedBy: { type: String, default: "System Admin" },
  },
  { timestamps: true }
);

export const ProjectSetting: Model<IProjectSetting> =
  mongoose.models.ProjectSetting ||
  mongoose.model<IProjectSetting>("ProjectSetting", ProjectSettingSchema);
