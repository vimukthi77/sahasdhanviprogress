"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  HardHat,
  Search,
  Filter,
  ArrowRight,
  Layers,
  MapPin,
  Box,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { formatPercent, getStatusColor } from "@/lib/utils";

export default function ConstructionItemsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const fetchItems = async () => {
    try {
      setLoading(true);
      const url = new URL("/api/construction/items", window.location.origin);
      if (search) url.searchParams.set("search", search);
      if (selectedCategory !== "All") url.searchParams.set("category", selectedCategory);
      if (selectedStatus !== "All") url.searchParams.set("status", selectedStatus);

      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search, selectedCategory, selectedStatus]);

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category || "General")))];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Title & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <HardHat className="w-4 h-4" />
            Module A – Equipment Registry
          </div>
          <h1 className="text-2xl font-semibold text-ink">71 Plant Equipment & Structures</h1>
          <p className="text-xs text-ink-muted mt-1">
            Master registry of all physical packages with Civil, Mechanical, and Electrical weighted completion tracking.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/plant/plot-plan"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 text-xs font-semibold"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-600" />
            Plot Plan View
          </Link>
          <Link
            href="/plant/3d-view"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 text-xs font-semibold"
          >
            <Box className="w-3.5 h-3.5 text-cyan-600" />
            3D View
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-navy-900/90 p-4 rounded-[22px] border border-white/90 shadow-soft flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Item # or Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-navy-950 border border-slate-200 text-ink-soft text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-navy-950 border border-slate-200 text-ink-soft text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Delayed">Delayed</option>
            <option value="Not Started">Not Started</option>
          </select>
        </div>
      </div>

      {/* Equipment Table */}
      <div className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-ink-muted font-semibold uppercase tracking-wider text-[10px] bg-navy-950/60">
                <th className="py-3 px-4">Item #</th>
                <th className="py-3 px-4">Equipment Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4">Dimensions</th>
                <th className="py-3 px-4 text-right">Civil</th>
                <th className="py-3 px-4 text-right">Mech</th>
                <th className="py-3 px-4 text-right">Elec</th>
                <th className="py-3 px-4 text-right">Overall</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-ink-muted">
                    Loading 71 items from MongoDB...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-ink-muted">
                    No matching equipment items found.
                  </td>
                </tr>
              ) : (
                items.map((it) => (
                  <tr key={it.itemNumber} className="hover:bg-navy-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-cyan-600">
                      #{it.itemNumberFormatted}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-ink text-sm">{it.name}</div>
                      <div className="text-[11px] text-ink-muted truncate max-w-xs">
                        {it.description}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-ink-soft">{it.category}</td>
                    <td className="py-3.5 px-4 text-center font-mono text-ink-soft">
                      {it.quantity}
                    </td>
                    <td className="py-3.5 px-4 text-ink-muted text-[11px]">
                      {it.capacity && <div>Vol: {it.capacity}</div>}
                      {it.diameter && <div>Dia: {it.diameter}</div>}
                      {it.height && <div>Ht: {it.height}</div>}
                      {!it.capacity && !it.diameter && !it.height && <span className="text-ink-muted">—</span>}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-amber-600 font-semibold">
                      {formatPercent(it.civilProgress)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-cyan-600 font-semibold">
                      {formatPercent(it.mechanicalProgress)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-purple-600 font-semibold">
                      {formatPercent(it.electricalProgress)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="font-mono font-semibold text-ink text-sm">
                        {formatPercent(it.overallProgress)}
                      </div>
                      <div className="w-16 bg-slate-200 h-1 rounded-full overflow-hidden ml-auto mt-1">
                        <div
                          className="bg-cyan-400 h-full rounded-full"
                          style={{ width: `${it.overallProgress}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(
                          it.status
                        )}`}
                      >
                        {it.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Link
                        href={`/plant/construction-items/${it.itemNumber}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-brand-glow hover:text-ink border border-slate-200 transition-colors font-medium text-[11px]"
                      >
                        View <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
