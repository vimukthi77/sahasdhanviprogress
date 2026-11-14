import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser, hashPassword } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();
    const users = await User.find().select("-passwordHash").sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, count: users.length, users });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const currentUser = await getCurrentUser();

    if (currentUser && currentUser.role !== "super_admin") {
      return NextResponse.json({ error: "Only Super Admin can register users" }, { status: 403 });
    }

    const { name, email, password, role, department, designation, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const newUser = await User.create({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: role || "responsible_person",
      department: department || "Civil",
      designation: designation || "Project Engineer",
      phone,
      isActive: true,
    });

    const userObj = newUser.toObject();
    delete (userObj as any).passwordHash;

    return NextResponse.json({ success: true, user: userObj });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
