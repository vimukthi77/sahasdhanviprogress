import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPlotPosition {
  x: number; // percentage (0 - 100)
  y: number; // percentage (0 - 100)
  width?: number; // percentage
  height?: number;
  radius?: number;
  shape?: "circle" | "rect" | "line" | "polygon";
}

export interface IThreeDPosition {
  x: number;
  y: number;
  z: number;
  rotationY?: number;
  scaleX?: number;
  scaleY?: number;
  scaleZ?: number;
  type?: "cylinder" | "box" | "sphere" | "building" | "pipeline" | "tower" | "tank";
  color?: string;
}

export interface IConstructionItem extends Document {
  itemNumber: number; // 1 to 71
  itemNumberFormatted: string; // "01" to "71"
  name: string;
  category: string;
  quantity: number;
  capacity?: string; // e.g. "5000 m³"
  diameter?: string; // e.g. "21.5 m"
  height?: string; // e.g. "14.4 m"
  description?: string;
  
  plotPosition: IPlotPosition;
  threeDPosition: IThreeDPosition;

  departmentWeights: {
    civil: number; // e.g. 35
    mechanical: number; // e.g. 40
    electrical: number; // e.g. 25
  };

  civilProgress: number; // 0 - 100
  mechanicalProgress: number; // 0 - 100
  electricalProgress: number; // 0 - 100
  overallProgress: number; // 0 - 100

  status: "Not Started" | "In Progress" | "Delayed" | "Completed";
  
  responsiblePersons: Array<{
    userId?: mongoose.Types.ObjectId;
    name: string;
    department: "Civil" | "Mechanical" | "Electrical" | "General";
    email?: string;
  }>;

  plannedStartDate?: Date;
  plannedEndDate?: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;

  remarks?: string;
  lastUpdatedDate: Date;
  updatedBy?: string;
}

const PlotPositionSchema = new Schema<IPlotPosition>(
  {
    x: { type: Number, required: true, default: 50 },
    y: { type: Number, required: true, default: 50 },
    width: { type: Number, default: 4 },
    height: { type: Number, default: 4 },
    radius: { type: Number, default: 2.5 },
    shape: { type: String, enum: ["circle", "rect", "line", "polygon"], default: "circle" },
  },
  { _id: false }
);

const ThreeDPositionSchema = new Schema<IThreeDPosition>(
  {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    z: { type: Number, default: 0 },
    rotationY: { type: Number, default: 0 },
    scaleX: { type: Number, default: 1 },
    scaleY: { type: Number, default: 1 },
    scaleZ: { type: Number, default: 1 },
    type: { type: String, default: "box" },
    color: { type: String },
  },
  { _id: false }
);

const ConstructionItemSchema = new Schema<IConstructionItem>(
  {
    itemNumber: { type: Number, required: true, unique: true, index: true },
    itemNumberFormatted: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, index: true },
    category: { type: String, default: "General Equipment", index: true },
    quantity: { type: Number, default: 1 },
    capacity: { type: String, default: "" },
    diameter: { type: String, default: "" },
    height: { type: String, default: "" },
    description: { type: String, default: "" },

    plotPosition: { type: PlotPositionSchema, default: () => ({ x: 50, y: 50 }) },
    threeDPosition: { type: ThreeDPositionSchema, default: () => ({ x: 0, y: 0, z: 0 }) },

    departmentWeights: {
      civil: { type: Number, default: 35 },
      mechanical: { type: Number, default: 40 },
      electrical: { type: Number, default: 25 },
    },

    civilProgress: { type: Number, default: 0, min: 0, max: 100 },
    mechanicalProgress: { type: Number, default: 0, min: 0, max: 100 },
    electricalProgress: { type: Number, default: 0, min: 0, max: 100 },
    overallProgress: { type: Number, default: 0, min: 0, max: 100 },

    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Delayed", "Completed"],
      default: "Not Started",
      index: true,
    },

    responsiblePersons: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        name: { type: String, required: true },
        department: { type: String, enum: ["Civil", "Mechanical", "Electrical", "General"], default: "General" },
        email: { type: String },
      },
    ],

    plannedStartDate: { type: Date },
    plannedEndDate: { type: Date },
    actualStartDate: { type: Date },
    actualEndDate: { type: Date },

    remarks: { type: String, default: "" },
    lastUpdatedDate: { type: Date, default: Date.now },
    updatedBy: { type: String, default: "System" },
  },
  { timestamps: true }
);

export const ConstructionItem: Model<IConstructionItem> =
  mongoose.models.ConstructionItem ||
  mongoose.model<IConstructionItem>("ConstructionItem", ConstructionItemSchema);
