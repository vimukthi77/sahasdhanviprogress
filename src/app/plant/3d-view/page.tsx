"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Box, MapPin, RefreshCw, HardHat, Sparkles } from "lucide-react";
import Link from "next/link";
import { ThreeDItem } from "@/components/plant/Plant3DViewer";

const Plant3DViewerDynamic = dynamic(
  () => import("@/components/plant/Plant3DViewer").then((mod) => mod.Plant3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[760px] bg-navy-950 rounded-3xl border border-slate-800 flex flex-col items-center justify-center text-slate-400 gap-3">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-cyan-400 rounded-full animate-spin" />
        <span className="text-xs font-mono">Initializing Sahasdhanvi 350 MW 3D Digital Twin Engine...</span>
      </div>
    ),
  }
);

export default function ThreeDViewPage() {
  const [items, setItems] = useState<ThreeDItem[]>([]);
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
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Box className="w-4 h-4" />
            Sahasdhanvi 350 MW Combined Cycle Power Plant
          </div>
          <h1 className="text-2xl font-black text-white">Interactive 3D Digital Twin & Construction Build Animation</h1>
          <p className="text-xs text-slate-400 mt-1">
            Visual digital twin featuring mountainous backdrop, coastal shoreline, red-and-white striped stacks, tiered GT air intake louvers, and an interactive ground-to-build animation sequence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/plant/plot-plan"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 text-xs font-semibold"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            2D Plot Plan
          </Link>
          <button
            onClick={fetchItems}
            className="p-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 border border-slate-700"
            title="Reload items"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Plant3DViewerDynamic items={items} initialBuildProgress={100} autoplayBuild={false} />
    </div>
  );
}
