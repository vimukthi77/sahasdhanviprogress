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
          <h1 className="text-2xl font-semibold text-ink flex items-center gap-2">
            <Bell className="w-5 h-5 text-cyan-600" />
            Project Notifications
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Real-time milestone alerts, review assignments, and critical path delay notifications.
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-xs text-ink-soft hover:text-ink border border-slate-200"
        >
          Mark all as read
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-xs text-ink-muted text-center py-8">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center bg-navy-900 rounded-2xl border border-slate-200/80 text-xs text-ink-muted">
            No notifications recorded.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-2xl border transition-colors flex items-start justify-between gap-4 text-xs ${
                n.isRead
                  ? "bg-navy-950/40 border-slate-200/80 text-ink-muted"
                  : "bg-navy-900 border-blue-500/30 text-ink"
              }`}
            >
              <div>
                <div className="font-semibold text-ink flex items-center gap-2">
                  <span>{n.title}</span>
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-400" />}
                </div>
                <p className="text-ink-soft mt-1 leading-relaxed">{n.message}</p>
                {n.link && (
                  <Link
                    href={n.link}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] text-brand-glow hover:underline"
                  >
                    View Details <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <span className="text-[10px] text-ink-muted font-mono shrink-0">
                {formatDate(n.createdAt)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
