"use client";

import React, { useEffect, useState } from "react";
import { InteractivePlotPlan, PlotPlanItem } from "@/components/plant/InteractivePlotPlan";
import { Move, Save, CheckCircle2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PlotPlanCalibrationPage() {
  const [items, setItems] = useState<PlotPlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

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

  const handlePositionChange = (itemNumber: number, x: number, y: number) => {
    setItems((prev) =>
      prev.map((it) =>
        it.itemNumber === itemNumber
          ? {
              ...it,
              plotPosition: { ...it.plotPosition, x, y },
            }
          : it
      )
    );
    setHasChanges(true);
  };

  const handleSaveCalibration = async () => {
    try {
      const payload = items.map((it) => ({
        itemNumber: it.itemNumber,
        x: it.plotPosition.x,
        y: it.plotPosition.y,
      }));

      const res = await fetch("/api/construction/plot-plan", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      });

      if (res.ok) {
        setHasChanges(false);
        setSaveMessage("Plot Plan coordinates saved and updated successfully to MongoDB!");
        setTimeout(() => setSaveMessage(null), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Move className="w-4 h-4" />
            Admin Calibration Workspace
          </div>
          <h1 className="text-2xl font-black text-white">Interactive Plot Plan Coordinate Calibration</h1>
          <p className="text-xs text-slate-400 mt-1">
            Select any equipment item from the bottom strip, then click directly on the plot plan drawing to reposition its coordinate pin. Click &apos;Save Coordinates&apos; to persist.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/plant/plot-plan"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Standard View
          </Link>
          <button
            onClick={handleSaveCalibration}
            disabled={!hasChanges}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              hasChanges
                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/40 animate-pulse"
                : "bg-slate-800 text-slate-500 cursor-not-allowed"
            }`}
          >
            <Save className="w-4 h-4" />
            {hasChanges ? "Save Calibrated Coordinates" : "No Changes to Save"}
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {saveMessage}
        </div>
      )}

      {loading ? (
        <div className="h-[600px] flex items-center justify-center text-slate-400 text-sm">
          Loading calibration workspace...
        </div>
      ) : (
        <InteractivePlotPlan
          items={items}
          isCalibrationMode={true}
          onPositionChange={handlePositionChange}
          onSaveCalibration={handleSaveCalibration}
        />
      )}
    </div>
  );
}
