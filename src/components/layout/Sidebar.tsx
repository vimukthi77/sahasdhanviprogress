"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  Box,
  HardHat,
  MapPin,
  Layers,
  FileText,
  Truck,
  FileCheck2,
  Users,
  Settings,
  UploadCloud,
  CheckSquare,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  href: string;
  icon: any;
  badge?: string;
  subItems?: { title: string; href: string }[];
}

export function Sidebar() {
  const pathname = usePathname();
  const [openMenus, setOpenMenus] = React.useState<Record<string, boolean>>({
    construction: true,
    departments: true,
    deliverables: true,
  });

  const toggleMenu = (key: string) => {
    setOpenMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const navItems: NavItem[] = [
    {
      title: "Overview",
      href: "/",
      icon: LayoutDashboard,
    },
    {
      title: "3D Plant Visualization",
      href: "/plant/3d-view",
      icon: Box,
      badge: "3D Interactive",
    },
    {
      title: "Construction Progress",
      href: "/plant/construction-items",
      icon: HardHat,
      subItems: [
        { title: "Plot Plan Map", href: "/plant/plot-plan" },
        { title: "71 Equipment Items", href: "/plant/construction-items" },
        { title: "Plot Plan Calibration", href: "/admin/plot-plan" },
      ],
    },
    {
      title: "Department Progress",
      href: "/departments/civil",
      icon: Layers,
      subItems: [
        { title: "Civil Department", href: "/departments/civil" },
        { title: "Mechanical Department", href: "/departments/mechanical" },
        { title: "Electrical Department", href: "/departments/electrical" },
      ],
    },
    {
      title: "Engineering Deliverables",
      href: "/deliverables/civil",
      icon: FileText,
      subItems: [
        { title: "Civil Deliverables", href: "/deliverables/civil" },
        { title: "Mechanical Deliverables", href: "/deliverables/mechanical" },
        { title: "Electrical Deliverables", href: "/deliverables/electrical" },
        { title: "Excel Import Center", href: "/admin/import-deliverables" },
      ],
    },
    {
      title: "Procurement & Logistics",
      href: "/procurement",
      icon: Truck,
    },
    {
      title: "My Assigned Work",
      href: "/my-work",
      icon: CheckSquare,
    },
    {
      title: "Reports & Analytics",
      href: "/reports",
      icon: FileCheck2,
    },
    {
      title: "User Management",
      href: "/admin/users",
      icon: Users,
    },
    {
      title: "Project Settings",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <aside className="w-72 bg-navy-950 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-40 select-none shadow-2xl">
      {/* Brand Header */}
      <div className="h-20 px-5 flex items-center gap-3 border-b border-slate-800 bg-navy-900/60">
        <div className="relative w-11 h-11 bg-white rounded-lg p-1 flex items-center justify-center shadow-md">
          <Image
            src="/images/company-logo.png"
            alt="Lakdhanavi Logo"
            width={38}
            height={38}
            className="object-contain"
          />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-white font-bold tracking-tight text-sm truncate">
            Sahasdhanvi 350 MW
          </span>
          <span className="text-xs text-brand-glow font-medium tracking-wider uppercase truncate">
            Combined Cycle Power Plant
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 custom-scrollbar">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.subItems && item.subItems.some((s) => pathname.startsWith(s.href)));
          const hasSubs = item.subItems && item.subItems.length > 0;
          const menuKey = item.title.toLowerCase().split(" ")[0];
          const isOpen = openMenus[menuKey] ?? false;

          return (
            <div key={item.title} className="space-y-0.5">
              {hasSubs ? (
                <button
                  type="button"
                  onClick={() => toggleMenu(menuKey)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group",
                    isActive
                      ? "bg-navy-800/80 text-white font-semibold shadow-inner border border-blue-500/20"
                      : "text-slate-300 hover:bg-navy-900 hover:text-white"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon
                      className={cn(
                        "w-4 h-4 transition-colors",
                        isActive ? "text-brand-glow" : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />
                    <span>{item.title}</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-slate-400 transition-transform duration-200",
                      isOpen && "rotate-180 text-white"
                    )}
                  />
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group",
                    pathname === item.href
                      ? "bg-brand-blue text-white font-semibold shadow-md shadow-blue-900/40"
                      : "text-slate-300 hover:bg-navy-900 hover:text-white"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon
                      className={cn(
                        "w-4 h-4 transition-colors",
                        pathname === item.href ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />
                    <span>{item.title}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )}

              {/* Sub items dropdown */}
              {hasSubs && isOpen && (
                <div className="ml-7 pl-2 border-l border-slate-800 space-y-1 py-1">
                  {item.subItems!.map((sub) => {
                    const isSubActive = pathname === sub.href;
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className={cn(
                          "block px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                          isSubActive
                            ? "bg-navy-700/80 text-brand-glow font-semibold"
                            : "text-slate-400 hover:text-slate-100 hover:bg-navy-900/60"
                        )}
                      >
                        {sub.title}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer System Status */}
      <div className="p-4 border-t border-slate-800/80 bg-navy-900/50">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium text-slate-300">Live MongoDB</span>
          </div>
          <span className="text-[11px] text-slate-400">v1.2.0</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 truncate">
          71 Construction Items • 3 Depts
        </div>
      </div>
    </aside>
  );
}
