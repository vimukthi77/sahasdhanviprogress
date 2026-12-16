"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Truck,
  Ship,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Filter,
  Package,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function ProcurementPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchProcurement = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/procurement");
      if (res.ok) {
        const json = await res.json();
        setRecords(json.records || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcurement();
  }, []);

  const filtered = records.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.equipmentName?.toLowerCase().includes(q) ||
      r.poNumber?.toLowerCase().includes(q) ||
      r.supplierName?.toLowerCase().includes(q) ||
      r.vesselName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <Truck className="w-4 h-4" />
            Supply Chain & Site Logistics
          </div>
          <h1 className="text-2xl font-semibold text-ink">Procurement & Shipment Tracking</h1>
          <p className="text-xs text-ink-muted mt-1">
            Monitoring equipment manufacturing, factory inspection (FAT), ocean freight, customs clearance, and site delivery.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-navy-900/90 p-4 rounded-[22px] border border-white/90 shadow-soft flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search PO, Supplier, Equipment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-navy-950 border border-slate-200 rounded-xl text-xs text-ink placeholder-slate-400 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <span className="text-xs text-ink-muted">{filtered.length} Equipment Packages Tracked</span>
      </div>

      {/* Packages Grid */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-ink-muted text-xs">Loading logistics data...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-ink-muted text-xs">No procurement records found.</div>
        ) : (
          filtered.map((item) => (
            <div
              key={item._id}
              className="bg-navy-900/90 rounded-[22px] border border-white/90 shadow-soft p-5 space-y-4 hover:border-white/90 transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-blue-500/15 text-cyan-700 font-mono font-semibold text-xs flex items-center justify-center border border-blue-500/30">
                    #{item.itemNumber}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{item.equipmentName}</h3>
                    <div className="text-xs text-ink-muted flex items-center gap-3 mt-0.5">
                      <span>Supplier: <strong className="text-ink">{item.supplierName || "—"}</strong></span>
                      <span>•</span>
                      <span>PO: <strong className="text-ink font-mono">{item.poNumber || "—"}</strong></span>
                      <span>•</span>
                      <span>Vessel: <strong className="text-cyan-600">{item.vesselName || "—"}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-700 border border-cyan-500/30 text-xs font-semibold">
                    {item.status}
                  </span>
                  <Link
                    href={`/plant/construction-items/${item.itemNumber}`}
                    className="inline-flex items-center gap-1 text-xs text-brand-glow hover:underline font-semibold"
                  >
                    View Item <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* 12 Stages Progress Bar / Timeline */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {item.stages?.slice(0, 6).map((st: any) => (
                  <div
                    key={st.order}
                    className={`p-2.5 rounded-xl border text-[11px] ${
                      st.status === "Completed"
                        ? "bg-emerald-50 border-emerald-500/30 text-emerald-700"
                        : st.status === "In Progress"
                        ? "bg-blue-50 border-blue-500/30 text-blue-700"
                        : "bg-navy-950/40 border-slate-200/80 text-ink-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span className="truncate">{st.stageName}</span>
                      {st.status === "Completed" && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                    </div>
                    <div className="text-[10px] text-ink-muted mt-1 font-mono">
                      {st.actualDate ? formatDate(st.actualDate) : st.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
