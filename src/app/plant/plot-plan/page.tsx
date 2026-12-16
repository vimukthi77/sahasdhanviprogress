"use client";

import React, { useEffect, useState } from "react";
import { InteractivePlotPlan, PlotPlanItem } from "@/components/plant/InteractivePlotPlan";
import { MapPin, Box, Layers, RefreshCw, HardHat } from "lucide-react";
import Link from "next/link";

export default function PlotPlanPage() {
  const [items, setItems] = useState<PlotPlanItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/construction/items");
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
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <HardHat className="w-4 h-4" />
            Module A – Site Mapping
          </div>
          <h1 className="text-2xl font-semibold text-ink">Power Plant Interactive Plot Plan</h1>
          <p className="text-xs text-ink-muted mt-1">
            Visual tracking of all 71 numbered equipment packages over the original engineering plot plan drawing.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/plant/3d-view"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200 text-xs font-semibold"
          >
            <Box className="w-3.5 h-3.5 text-cyan-600" />
            Switch to 3D View
          </Link>
          <Link
            href="/admin/plot-plan"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold shadow-md"
          >
            Calibrate Coordinates
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="h-[600px] flex items-center justify-center text-ink-muted text-sm">
          Loading plot plan items...
        </div>
      ) : (
        <InteractivePlotPlan items={items} />
      )}
    </div>
  );
}
