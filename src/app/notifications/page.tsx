"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const json = await res.json();
        setNotifications(json.notifications || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      await fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-cyan-400" />
            Project Notifications
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time milestone alerts, review assignments, and critical path delay notifications.
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-xs text-slate-300 hover:text-white border border-slate-700"
        >
          Mark all as read
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-xs text-slate-400 text-center py-8">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center bg-navy-900 rounded-2xl border border-slate-800 text-xs text-slate-400">
            No notifications recorded.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-2xl border transition-colors flex items-start justify-between gap-4 text-xs ${
                n.isRead
                  ? "bg-navy-950/40 border-slate-800/80 text-slate-400"
                  : "bg-navy-900 border-blue-500/30 text-white"
              }`}
            >
              <div>
                <div className="font-bold text-white flex items-center gap-2">
                  <span>{n.title}</span>
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-400" />}
                </div>
                <p className="text-slate-300 mt-1 leading-relaxed">{n.message}</p>
                {n.link && (
                  <Link
                    href={n.link}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-brand-glow hover:underline"
                  >
                    View Details <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <span className="text-[10px] text-slate-500 font-mono shrink-0">
                {formatDate(n.createdAt)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
