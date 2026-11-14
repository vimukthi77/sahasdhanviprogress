import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { UserRole, UserDepartment } from "@/models/User";

const JWT_SECRET = process.env.JWT_SECRET || "powerplant_super_secret_jwt_key_2026_industrial_security_lakdhanavi";

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  department: UserDepartment;
  designation?: string;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<TokenPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function hasPermission(
  userRole: UserRole,
  requiredRoles: UserRole[]
): boolean {
  if (userRole === "super_admin") return true;
  return requiredRoles.includes(userRole);
}

export function canManageDepartment(
  userRole: UserRole,
  userDept: UserDepartment,
  targetDept: string
): boolean {
  if (userRole === "super_admin" || userRole === "project_manager") return true;
  if (userRole === "department_head" && (userDept === targetDept || userDept === "All")) return true;
  return false;
}
