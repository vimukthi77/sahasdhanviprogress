import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole =
  | "super_admin"
  | "project_manager"
  | "plant_manager"
  | "department_head"
  | "responsible_person"
  | "viewer";

export type UserDepartment = "Civil" | "Mechanical" | "Electrical" | "Management" | "All";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: UserDepartment;
  designation?: string;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: [
        "super_admin",
        "project_manager",
        "plant_manager",
        "department_head",
        "responsible_person",
        "viewer",
      ],
      default: "responsible_person",
    },
    department: {
      type: String,
      enum: ["Civil", "Mechanical", "Electrical", "Management", "All"],
      default: "Civil",
    },
    designation: { type: String, default: "Site Engineer" },
    phone: { type: String },
    avatarUrl: { type: String },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
