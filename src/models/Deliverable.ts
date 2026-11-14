import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRevisionData {
  revNumber: string; // "Rev 0", "Rev 1", "Rev 2", "Rev 3", etc.
  submissionDate?: Date;
  dtsNumber?: string;
  feedbackNumber?: string;
  approvalStatus?: "Pending" | "Under Review" | "Comments Received" | "Approved" | "Rejected" | "IFC";
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  comments?: string;
  updatedBy?: string;
  updatedAt?: Date;
}

export interface IDeliverable extends Document {
  department: "Civil" | "Mechanical" | "Electrical";
  no?: string | number;
  documentNumber: string; // Primary business identifier
  name: string; // Name and description
  system?: string;
  subSystem?: string;
  category?: string; // Section heading e.g. "Technical Specifications", "Design Documents"
  type?: string;
  responsibility?: string;
  stage?: string;
  externalInternal?: string;
  
  responsiblePerson?: {
    userId?: mongoose.Types.ObjectId;
    name: string;
    email?: string;
  };

  scheduledDates?: string;
  scheduledMandays?: number;
  scheduledStart?: Date;
  scheduledEnd?: Date;
  actualMandays?: number;
  actualStart?: Date;
  actualEnd?: Date;
  dueDate?: Date;

  weightFactor?: number;
  progressPercentage: number;
  overallProgress?: number;
  status:
    | "Not Started"
    | "In Preparation"
    | "Internal Review"
    | "Ready for Submission"
    | "Submitted"
    | "Under Client Review"
    | "Comments Received"
    | "Revision Required"
    | "Approved"
    | "Issued for Construction";

  currentRevision: string;
  revisions: IRevisionData[];

  issuedForConstruction: boolean;
  designKpi?: string;
  remarks?: string;

  importBatchId?: string;
  lastUpdatedDate: Date;
  updatedBy: string;
}

const RevisionDataSchema = new Schema<IRevisionData>(
  {
    revNumber: { type: String, required: true },
    submissionDate: { type: Date },
    dtsNumber: { type: String, default: "" },
    feedbackNumber: { type: String, default: "" },
    approvalStatus: {
      type: String,
      enum: ["Pending", "Under Review", "Comments Received", "Approved", "Rejected", "IFC"],
      default: "Pending",
    },
    fileUrl: { type: String },
    fileName: { type: String },
    fileSize: { type: Number },
    comments: { type: String, default: "" },
    updatedBy: { type: String, default: "Engineer" },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const DeliverableSchema = new Schema<IDeliverable>(
  {
    department: { type: String, enum: ["Civil", "Mechanical", "Electrical"], required: true, index: true },
    no: { type: Schema.Types.Mixed },
    documentNumber: { type: String, required: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    system: { type: String, default: "", index: true },
    subSystem: { type: String, default: "" },
    category: { type: String, default: "General", index: true },
    type: { type: String, default: "Drawing" },
    responsibility: { type: String, default: "Contractor" },
    stage: { type: String, default: "Detailed Engineering" },
    externalInternal: { type: String, default: "External" },

    responsiblePerson: {
      userId: { type: Schema.Types.ObjectId, ref: "User" },
      name: { type: String, default: "Unassigned" },
      email: { type: String },
    },

    scheduledDates: { type: String },
    scheduledMandays: { type: Number, default: 0 },
    scheduledStart: { type: Date },
    scheduledEnd: { type: Date },
    actualMandays: { type: Number, default: 0 },
    actualStart: { type: Date },
    actualEnd: { type: Date },
    dueDate: { type: Date, index: true },

    weightFactor: { type: Number, default: 1 },
    progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
    overallProgress: { type: Number, default: 0 },
    status: {
      type: String,
      enum: [
        "Not Started",
        "In Preparation",
        "Internal Review",
        "Ready for Submission",
        "Submitted",
        "Under Client Review",
        "Comments Received",
        "Revision Required",
        "Approved",
        "Issued for Construction",
      ],
      default: "Not Started",
      index: true,
    },

    currentRevision: { type: String, default: "Rev 0" },
    revisions: { type: [RevisionDataSchema], default: [] },

    issuedForConstruction: { type: Boolean, default: false },
    designKpi: { type: String, default: "" },
    remarks: { type: String, default: "" },

    importBatchId: { type: String },
    lastUpdatedDate: { type: Date, default: Date.now },
    updatedBy: { type: String, default: "System" },
  },
  { timestamps: true }
);

// Compound index for department and documentNumber
DeliverableSchema.index({ department: 1, documentNumber: 1 });

export const Deliverable: Model<IDeliverable> =
  mongoose.models.Deliverable ||
  mongoose.model<IDeliverable>("Deliverable", DeliverableSchema);
