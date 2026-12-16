"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Clock,
  Database,
  ChevronDown,
  LayoutDashboard,
  Box,
  HardHat,
  Layers,
  FileText,
  Truck,
  CheckSquare,
  FileCheck2,
  Settings,
  Menu,
  X,
  LogOut,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TopbarProps {
  onRefresh?: () => void;
}

interface NavLeaf {
  title: string;
  href: string;
  hint?: string;
}

interface NavGroup {
  key: string;
  title: string;
  icon: any;
  href?: string;
  items?: NavLeaf[];
}

/* Every route of the former sidebar is kept – only grouped into a pill navigation. */
export const NAV: NavGroup[] = [
  { key: "home", title: "Overview", icon: LayoutDashboard, href: "/" },
  { key: "3d", title: "3D Plant", icon: Box, href: "/plant/3d-view" },
  {
    key: "construction",
    title: "Construction",
    icon: HardHat,
    items: [
      { title: "Plot Plan Map", href: "/plant/plot-plan", hint: "Site layout with item markers" },
      { title: "71 Equipment Items", href: "/plant/construction-items", hint: "Progress per equipment package" },
      { title: "Plot Plan Calibration", href: "/admin/plot-plan", hint: "Adjust marker positions" },
    ],
  },
  {
    key: "departments",
    title: "Departments",
    icon: Layers,
    items: [
      { title: "Civil Department", href: "/departments/civil", hint: "Foundations, piling & concrete" },
      { title: "Mechanical Department", href: "/departments/mechanical", hint: "GT, ST, HRSG, tanks & pumps" },
      { title: "Electrical Department", href: "/departments/electrical", hint: "Switchyard, transformers & cabling" },
    ],
  },
  {
    key: "deliverables",
    title: "Deliverables",
    icon: FileText,
    items: [
      { title: "Civil Deliverables", href: "/deliverables/civil", hint: "Engineering documents – Civil" },
      { title: "Mechanical Deliverables", href: "/deliverables/mechanical", hint: "Engineering documents – Mechanical" },
      { title: "Electrical Deliverables", href: "/deliverables/electrical", hint: "Engineering documents – Electrical" },
      { title: "Excel Import Center", href: "/admin/import-deliverables", hint: "Bulk upload document registers" },
    ],
  },
  { key: "procurement", title: "Procurement", icon: Truck, href: "/procurement" },
  { key: "mywork", title: "My Work", icon: CheckSquare, href: "/my-work" },
  { key: "reports", title: "Reports", icon: FileCheck2, href: "/reports" },
  {
    key: "admin",
    title: "Admin",
    icon: Settings,
    items: [
      { title: "User Management", href: "/admin/users", hint: "Accounts, roles & departments" },
      { title: "Project Settings", href: "/admin/settings", hint: "Weights, dates & project data" },
      { title: "All Notifications", href: "/notifications", hint: "Full alert history" },
    ],
  },
];

function isGroupActive(group: NavGroup, pathname: string) {
  if (group.href) return group.href === "/" ? pathname === "/" : pathname.startsWith(group.href);
  return !!group.items?.some((i) => pathname.startsWith(i.href));
}

export function Topbar({ onRefresh }: TopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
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
  const [showUser, setShowUser] = useState<boolean>(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);
  const [seedSuccess, setSeedSuccess] = useState<boolean>(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleString("en-GB", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
    setShowNotifications(false);
    setShowUser(false);
  }, [pathname]);

  // Close menus on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
        setShowNotifications(false);
        setShowUser(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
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

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    router.push("/login");
  };

  const initials =
    (user?.name || "JS")
      .replace(/^Eng\.\s*/i, "")
      .split(" ")
      .map((p: string) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "JS";

  return (
    <header
      ref={headerRef}
      data-app-nav
      className="sticky top-0 z-40 px-4 md:px-6 pt-4 pb-2"
    >
      <div className="max-w-[1480px] mx-auto flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group" title="Back to overview">
          <div className="relative w-10 h-10 rounded-xl bg-white shadow-pill border border-white flex items-center justify-center overflow-hidden">
            <Image
              src="/images/project-logo.png"
              alt="Sahasdhanvi"
              width={34}
              height={34}
              className="object-contain"
            />
          </div>
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="text-[17px] font-semibold tracking-tight text-ink">Sahasdhanvi</span>
            <span className="text-[11px] text-ink-muted">350 MW CCPP · Progress Monitor</span>
          </div>
        </Link>

        {/* Pill navigation (desktop) */}
        <nav
          aria-label="Main"
          className="hidden xl:flex items-center gap-0.5 p-1 rounded-full bg-white/55 border border-white/80 shadow-pill backdrop-blur-xl"
        >
          {NAV.map((group) => {
            const active = isGroupActive(group, pathname);
            const base = cn(
              "flex items-center gap-1.5 px-3.5 2xl:px-4 py-2 rounded-full text-[13px] transition-all whitespace-nowrap",
              active
                ? "bg-white text-ink font-semibold shadow-pill"
                : "text-ink-muted hover:text-ink hover:bg-white/60"
            );

            if (group.href) {
              return (
                <Link key={group.key} href={group.href} className={base}>
                  {group.title}
                </Link>
              );
            }

            const open = openGroup === group.key;
            return (
              <div
                key={group.key}
                className="relative"
                onMouseEnter={() => setOpenGroup(group.key)}
                onMouseLeave={() => setOpenGroup((g) => (g === group.key ? null : g))}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenGroup(open ? null : group.key)}
                  className={base}
                >
                  {group.title}
                  <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", open && "rotate-180")} />
                </button>

                {open && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50">
                    <div className="w-72 glass-strong rounded-2xl p-1.5 animate-fade-up">
                      {group.items!.map((item) => {
                        const subActive = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              "flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors",
                              subActive ? "bg-cyan-50" : "hover:bg-slate-100/70"
                            )}
                          >
                            <span
                              className={cn(
                                "mt-1.5 w-1.5 h-1.5 rounded-full shrink-0",
                                subActive ? "bg-cyan-500" : "bg-slate-300"
                              )}
                            />
                            <span className="flex flex-col">
                              <span className={cn("text-[13px]", subActive ? "font-semibold text-ink" : "text-ink-soft")}>
                                {item.title}
                              </span>
                              {item.hint && <span className="text-[11px] text-ink-muted">{item.hint}</span>}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <div className="hidden 2xl:flex items-center gap-1.5 px-3 h-9 rounded-full bg-white/55 border border-white/80 text-[12px] text-ink-muted tabular-nums whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />
            <span>{time}</span>
          </div>

          <button
            onClick={() => handleSeedDatabase(false)}
            disabled={isSeeding}
            title="Initialize or verify the database (71 equipment items and master deliverables)"
            className={cn(
              "hidden md:flex items-center gap-1.5 px-3 h-9 rounded-full border text-[12px] font-medium transition-all whitespace-nowrap",
              seedSuccess
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-white/55 border-white/80 text-ink-soft hover:bg-white"
            )}
          >
            {seedSuccess ? <Check className="w-3.5 h-3.5" /> : <Database className={cn("w-3.5 h-3.5", isSeeding && "animate-pulse")} />}
            <span>{isSeeding ? "Syncing…" : seedSuccess ? "Synced" : "Sync data"}</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUser(false);
              }}
              aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ""}`}
              className="relative w-9 h-9 rounded-full bg-white/55 border border-white/80 text-ink-soft hover:bg-white flex items-center justify-center transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-strong rounded-2xl p-3 z-50 animate-fade-up">
                <div className="flex items-center justify-between px-1 pb-2.5 border-b border-slate-200/70">
                  <span className="text-sm font-semibold text-ink">Notifications</span>
                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs text-brand-glow hover:underline">
                        Mark all read
                      </button>
                    )}
                    <Link href="/notifications" className="text-xs text-ink-muted hover:text-ink">
                      View all
                    </Link>
                  </div>
                </div>
                <div className="mt-2 max-h-80 overflow-y-auto space-y-1.5 custom-scrollbar">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-ink-muted text-center py-6">You're all caught up</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n._id || n.title}
                        className={cn(
                          "p-3 rounded-xl text-xs border transition-colors",
                          n.isRead ? "bg-white/40 border-transparent text-ink-muted" : "bg-white border-slate-200/70 text-ink-soft"
                        )}
                      >
                        <div className="font-semibold text-ink flex items-center justify-between gap-2">
                          <span>{n.title}</span>
                          {!n.isRead && <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />}
                        </div>
                        <p className="mt-1 leading-relaxed">{n.message}</p>
                        {n.link && (
                          <Link
                            href={n.link}
                            onClick={() => setShowNotifications(false)}
                            className="mt-1.5 inline-block text-[11px] font-medium text-brand-glow hover:underline"
                          >
                            View details →
                          </Link>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUser(!showUser);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 pl-1 pr-1 sm:pr-3 h-10 rounded-full bg-white/55 border border-white/80 hover:bg-white transition-colors"
              aria-label="Account"
            >
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-cyan-700 text-white text-[11px] font-semibold flex items-center justify-center">
                {initials}
              </span>
              <span className="hidden min-[1700px]:flex flex-col text-left leading-tight">
                <span className="text-[12px] font-semibold text-ink max-w-[140px] truncate">{user?.name}</span>
                <span className="text-[10px] text-ink-muted capitalize">{user?.role?.replace("_", " ")}</span>
              </span>
            </button>

            {showUser && (
              <div className="absolute right-0 mt-2 w-64 glass-strong rounded-2xl p-3 z-50 animate-fade-up">
                <div className="px-1 pb-3 border-b border-slate-200/70">
                  <div className="text-sm font-semibold text-ink">{user?.name}</div>
                  <div className="text-xs text-ink-muted capitalize">
                    {user?.role?.replace("_", " ")} · {user?.department}
                  </div>
                  <div className="text-[11px] text-ink-faint mt-0.5 truncate">{user?.email}</div>
                </div>
                <Link href="/my-work" className="mt-2 flex items-center gap-2 px-2 py-2 rounded-lg text-xs text-ink-soft hover:bg-slate-100/70">
                  <CheckSquare className="w-3.5 h-3.5" /> My assigned work
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-xs text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign out
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="xl:hidden w-9 h-9 rounded-full bg-white/55 border border-white/80 text-ink-soft hover:bg-white flex items-center justify-center"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Open menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / tablet navigation drawer */}
      {mobileOpen && (
        <div className="xl:hidden max-w-[1480px] mx-auto mt-3 glass-strong rounded-3xl p-3 grid sm:grid-cols-2 gap-1 max-h-[75vh] overflow-y-auto custom-scrollbar animate-fade-up">
          {NAV.map((group) => {
            const Icon = group.icon;
            if (group.href) {
              const active = isGroupActive(group, pathname);
              return (
                <Link
                  key={group.key}
                  href={group.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm",
                    active ? "bg-white font-semibold text-ink shadow-pill" : "text-ink-soft hover:bg-white/70"
                  )}
                >
                  <Icon className="w-4 h-4 text-ink-muted" /> {group.title}
                </Link>
              );
            }
            return (
              <div key={group.key} className="px-3 py-2">
                <div className="flex items-center gap-3 text-sm font-semibold text-ink mb-1">
                  <Icon className="w-4 h-4 text-ink-muted" /> {group.title}
                </div>
                <div className="ml-7 flex flex-col">
                  {group.items!.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "py-1.5 text-[13px]",
                        pathname === item.href ? "text-brand-glow font-semibold" : "text-ink-muted hover:text-ink"
                      )}
                    >
                      {item.title}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </header>
  );
}
