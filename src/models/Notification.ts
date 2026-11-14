import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  recipientId?: mongoose.Types.ObjectId;
  recipientRole?: string;
  recipientDepartment?: string;
  title: string;
  message: string;
  type: "task_assigned" | "deadline_approaching" | "task_overdue" | "document_submitted" | "revision_required" | "progress_updated" | "system";
  link?: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    recipientRole: { type: String },
    recipientDepartment: { type: String },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "task_assigned",
        "deadline_approaching",
        "task_overdue",
        "document_submitted",
        "revision_required",
        "progress_updated",
        "system",
      ],
      default: "system",
    },
    link: { type: String },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },
  },
  { timestamps: true }
);

export const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);
