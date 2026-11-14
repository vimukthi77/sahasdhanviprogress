import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models/Notification";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();
    const user = await getCurrentUser();

    const query: any = {};
    if (user) {
      query.$or = [
        { recipientId: user.userId },
        { recipientRole: user.role },
        { recipientDepartment: user.department },
        { recipientRole: { $exists: false }, recipientId: { $exists: false } },
      ];
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return NextResponse.json({ success: true, unreadCount, notifications });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectDB();
    const { id, markAllRead } = await req.json();

    if (markAllRead) {
      await Notification.updateMany({ isRead: false }, { isRead: true, readAt: new Date() });
      return NextResponse.json({ success: true, message: "All notifications marked as read" });
    }

    if (id) {
      await Notification.findByIdAndUpdate(id, { isRead: true, readAt: new Date() });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
