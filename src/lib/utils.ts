import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercent(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) return "0.0%";
  return `${Number(value).toFixed(1)}%`;
}

export function formatDate(date: string | Date | undefined | null): string {
  if (!date) return "—";
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

export function getStatusColor(status: string) {
  switch (status?.toLowerCase()) {
    case "completed":
    case "approved":
    case "issued for construction":
    case "ifc":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "in progress":
    case "in preparation":
    case "under review":
    case "submitted":
      return "bg-blue-500/15 text-blue-400 border-blue-500/30";
    case "delayed":
    case "attention required":
    case "revision required":
    case "overdue":
    case "rejected":
      return "bg-red-500/15 text-red-400 border-red-500/30";
    case "not started":
    default:
      return "bg-slate-500/15 text-slate-400 border-slate-500/30";
  }
}
