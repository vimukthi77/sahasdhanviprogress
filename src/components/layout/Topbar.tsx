"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Clock,
  User as UserIcon,
  LogOut,
  RefreshCw,
  Database,
  Check,
} from "lucide-react";

interface TopbarProps {
  onRefresh?: () => void;
}

export function Topbar({ onRefresh }: TopbarProps) {
  const [time, setTime] = useState<string>("");
  const [user, setUser] = useState<any>({
    name: "Eng. Jayasuriya Shehan",
    role: "Project Director",
    department: "Management",
    email: "project.manager@lakdhanavi.com",
  });
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);
  const [seedSuccess, setSeedSuccess] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleDateString("en-GB", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
      }
    } catch {
      // default mock user used
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchNotifications();
    const nInterval = setInterval(fetchNotifications, 25000);
    return () => clearInterval(nInterval);
  }, []);

  const handleSeedDatabase = async (force: boolean = false) => {
    setIsSeeding(true);
    setSeedSuccess(false);
    try {
      const res = await fetch(`/api/seed?force=${force}`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSeedSuccess(true);
        setTimeout(() => setSeedSuccess(false), 4000);
        if (onRefresh) onRefresh();
        fetchNotifications();
      }
    } catch (e) {
      console.error("Seed error", e);
    } finally {
      setIsSeeding(false);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <header className="h-20 bg-navy-900 border-b border-slate-800 px-6 flex items-center justify-between z-30 sticky top-0 shadow-lg">
      {/* Left: Project Brand & Name */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 bg-white/90 rounded-md p-1 flex items-center justify-center">
            <Image
              src="/images/project-logo.png"
              alt="Project Logo"
              width={34}
              height={34}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-tight tracking-wide flex items-center gap-2">
              Sahasdhanvi 350 MW Combined Cycle Power Plant
              <span className="text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full">
                350 MW CCPP
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Lakdhanavi Power Plant Construction & Engineering Deliverables Monitoring System
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Clock */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-950/70 border border-slate-800 text-xs text-slate-300 font-mono">
          <Clock className="w-3.5 h-3.5 text-brand-glow" />
          <span>{time}</span>
        </div>

        {/* Database Quick Seed / Reset Button */}
        <button
          onClick={() => handleSeedDatabase(false)}
          disabled={isSeeding}
          title="Initialize or verify database with 71 equipment items and master deliverables"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all hover:border-blue-500"
        >
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span>{isSeeding ? "Syncing..." : seedSuccess ? "Database Synced!" : "Sync Database"}</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 border border-slate-800 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-navy-900 border border-slate-700 rounded-xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-sm font-semibold text-white">Project Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-brand-glow hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="mt-3 max-h-72 overflow-y-auto space-y-2 custom-scrollbar">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No new notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id || n.title}
                      className={`p-2.5 rounded-lg text-xs border transition-colors ${n.isRead
                          ? "bg-navy-950/40 border-slate-800/80 text-slate-400"
                          : "bg-navy-800/90 border-blue-500/30 text-slate-200"
                        }`}
                    >
                      <div className="font-semibold text-white flex items-center justify-between">
                        <span>{n.title}</span>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-400" />
                        )}
                      </div>
                      <p className="mt-1 text-slate-300 leading-relaxed">{n.message}</p>
                      {n.link && (
                        <Link
                          href={n.link}
                          onClick={() => setShowNotifications(false)}
                          className="mt-1.5 inline-block text-[11px] text-brand-glow hover:underline"
                        >
                          View Details →
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center font-bold text-white text-xs shadow-md">
            {user?.name?.slice(0, 2)?.toUpperCase() || "JS"}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-white truncate max-w-[130px]">
              {user?.name || "Jayasuriya Shehan"}
            </span>
            <span className="text-[10px] text-slate-400 capitalize">
              {user?.role?.replace("_", " ") || "Project Manager"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
