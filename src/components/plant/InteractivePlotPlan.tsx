"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
  Info,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Move,
  Settings2,
  Save,
  Eye,
  Filter,
} from "lucide-react";
import { formatPercent, getStatusColor } from "@/lib/utils";

export interface PlotPlanItem {
  _id?: string;
  itemNumber: number;
  itemNumberFormatted: string;
  name: string;
  category: string;
  overallProgress: number;
  civilProgress: number;
  mechanicalProgress: number;
  electricalProgress: number;
  status: "Not Started" | "In Progress" | "Delayed" | "Completed";
  plotPosition: {
    x: number; // percentage
    y: number; // percentage
    width?: number;
    height?: number;
    shape?: "circle" | "rect";
  };
  responsiblePersons?: Array<{ name: string; department: string }>;
}

interface InteractivePlotPlanProps {
  items: PlotPlanItem[];
  imageUrl?: string;
  isCalibrationMode?: boolean;
  onPositionChange?: (itemNumber: number, x: number, y: number) => void;
  onSaveCalibration?: () => void;
}

export function InteractivePlotPlan({
  items,
  imageUrl = "/images/plot-plan.jpg",
  isCalibrationMode = false,
  onPositionChange,
  onSaveCalibration,
}: InteractivePlotPlanProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [selectedItem, setSelectedItem] = useState<PlotPlanItem | null>(null);
  const [hoveredItem, setHoveredItem] = useState<PlotPlanItem | null>(null);

  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");

  // Calibration state
  const [calibratingItemNumber, setCalibratingItemNumber] = useState<number | null>(null);

  // Zoom controls
  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.3, 4));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.3, 0.7));
  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Pan controls
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".marker-clickable")) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Calibration click placement
  const handlePlotClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCalibrationMode || !calibratingItemNumber || !onPositionChange) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    const clampedX = Math.max(0, Math.min(100, Math.round(clickX * 10) / 10));
    const clampedY = Math.max(0, Math.min(100, Math.round(clickY * 10) / 10));

    onPositionChange(calibratingItemNumber, clampedX, clampedY);
  };

  const getItemBadgeColor = (item: PlotPlanItem) => {
    if (item.status === "Completed" || item.overallProgress >= 100)
      return "bg-emerald-500 border-emerald-300 text-white shadow-emerald-500/50";
    if (item.status === "Delayed")
      return "bg-red-500 border-red-300 text-white shadow-red-500/50 animate-pulse";
    if (item.overallProgress > 0)
      return "bg-blue-600 border-blue-400 text-white shadow-blue-500/50";
    return "bg-slate-600 border-slate-400 text-slate-200 shadow-slate-600/50";
  };

  const filteredItems = items.filter((it) => {
    if (filterCategory !== "All" && it.category !== filterCategory) return false;
    if (filterStatus !== "All") {
      if (filterStatus === "Completed" && it.overallProgress < 100) return false;
      if (filterStatus === "In Progress" && (it.overallProgress <= 0 || it.overallProgress >= 100 || it.status === "Delayed")) return false;
      if (filterStatus === "Delayed" && it.status !== "Delayed") return false;
      if (filterStatus === "Not Started" && it.overallProgress > 0) return false;
    }
    return true;
  });

  const categories = ["All", ...Array.from(new Set(items.map((i) => i.category)))];

  return (
    <div className="relative w-full h-[720px] bg-navy-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col select-none">
      {/* Top Bar Controls */}
      <div className="h-14 px-4 bg-navy-900/90 border-b border-slate-800 flex items-center justify-between z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-white font-bold text-sm flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            Interactive Plot Plan (71 Items)
          </span>

          {/* Filters */}
          <div className="hidden md:flex items-center gap-2 ml-4">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-navy-950 border border-slate-700 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:border-cyan-500 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-navy-950 border border-slate-700 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:border-cyan-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Not Started">Not Started (Grey)</option>
              <option value="In Progress">In Progress (Blue)</option>
              <option value="Delayed">Delayed / Alert (Red/Orange)</option>
              <option value="Completed">Completed (Green)</option>
            </select>
          </div>
        </div>

        {/* Zoom & View Actions */}
        <div className="flex items-center gap-2">
          {isCalibrationMode && onSaveCalibration && (
            <button
              onClick={onSaveCalibration}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 mr-2"
            >
              <Save className="w-3.5 h-3.5" />
              Save Coordinates
            </button>
          )}

          <button
            onClick={handleZoomIn}
            className="p-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 hover:text-white transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 hover:text-white transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            className="p-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 hover:text-white transition-colors"
            title="Reset View"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Interactive Map Canvas */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="flex-1 relative overflow-hidden cursor-grab active:cursor-grabbing bg-slate-950 flex items-center justify-center"
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: "center center",
            transition: isDragging ? "none" : "transform 0.15s ease-out",
          }}
          className="relative max-w-none shadow-2xl"
        >
          {/* Base Plot Plan Image */}
          <div
            onClick={handlePlotClick}
            className="relative select-none pointer-events-auto"
            style={{ width: "1600px", height: "920px" }}
          >
            <Image
              src={imageUrl}
              alt="Power Plant Plot Plan"
              fill
              priority
              className="object-contain pointer-events-none select-none rounded-lg"
              draggable={false}
            />

            {/* Calibration Target Banner */}
            {isCalibrationMode && calibratingItemNumber && (
              <div className="absolute top-4 left-4 z-30 bg-amber-500/90 text-navy-950 font-bold px-3 py-1.5 rounded-lg text-xs shadow-xl animate-bounce">
                Click on the map to place Item #{calibratingItemNumber}!
              </div>
            )}

            {/* Equipment Position Markers */}
            {filteredItems.map((item) => {
              const posX = item.plotPosition?.x ?? 50;
              const posY = item.plotPosition?.y ?? 50;
              const isSelected = selectedItem?.itemNumber === item.itemNumber;
              const isHovered = hoveredItem?.itemNumber === item.itemNumber;
              const isTargetCalibrating = calibratingItemNumber === item.itemNumber;

              return (
                <div
                  key={item.itemNumber}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isCalibrationMode) {
                      setCalibratingItemNumber(item.itemNumber);
                    } else {
                      setSelectedItem(item);
                    }
                  }}
                  onMouseEnter={() => setHoveredItem(item)}
                  onMouseLeave={() => setHoveredItem(null)}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className={`marker-clickable absolute z-20 cursor-pointer transition-all duration-200 group flex items-center justify-center`}
                >
                  {/* Outer Pulse ring when active or delayed */}
                  {(isSelected || item.status === "Delayed" || isTargetCalibrating) && (
                    <span
                      className={`absolute w-10 h-10 rounded-full animate-ping opacity-75 ${
                        item.status === "Delayed"
                          ? "bg-red-500"
                          : isTargetCalibrating
                          ? "bg-amber-400"
                          : "bg-cyan-400"
                      }`}
                    />
                  )}

                  {/* Marker Pin */}
                  <div
                    className={`relative w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black border-2 shadow-lg transition-transform ${getItemBadgeColor(
                      item
                    )} ${isSelected || isHovered ? "scale-125 ring-2 ring-white z-30" : ""}`}
                  >
                    {item.itemNumberFormatted}
                  </div>

                  {/* Hover Tooltip Card */}
                  {isHovered && !isSelected && (
                    <div className="absolute bottom-9 left-1/2 -translate-x-1/2 w-64 bg-navy-900/95 border border-slate-700 p-2.5 rounded-xl shadow-2xl z-40 text-left pointer-events-none backdrop-blur-md animate-in fade-in zoom-in-95">
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span>
                          #{item.itemNumberFormatted} {item.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-cyan-300 font-mono">
                          {formatPercent(item.overallProgress)}
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1 text-[10px] text-slate-300">
                        <div className="bg-navy-950/80 p-1 rounded text-center">
                          <div className="text-amber-400 font-semibold">Civil</div>
                          <div>{formatPercent(item.civilProgress)}</div>
                        </div>
                        <div className="bg-navy-950/80 p-1 rounded text-center">
                          <div className="text-cyan-400 font-semibold">Mech</div>
                          <div>{formatPercent(item.mechanicalProgress)}</div>
                        </div>
                        <div className="bg-navy-950/80 p-1 rounded text-center">
                          <div className="text-purple-400 font-semibold">Elec</div>
                          <div>{formatPercent(item.electricalProgress)}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Calibration Quick Item Selector Drawer (Admin Mode) */}
      {isCalibrationMode && (
        <div className="h-16 px-4 bg-navy-900 border-t border-slate-800 flex items-center gap-3 overflow-x-auto custom-scrollbar z-20">
          <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider shrink-0 flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5" />
            Pick Item to Calibrate:
          </span>
          <div className="flex items-center gap-1.5">
            {items.map((it) => (
              <button
                key={it.itemNumber}
                onClick={() => setCalibratingItemNumber(it.itemNumber)}
                className={`px-2 py-1 rounded text-xs font-mono font-bold shrink-0 transition-colors ${
                  calibratingItemNumber === it.itemNumber
                    ? "bg-amber-400 text-navy-950 font-black shadow-lg"
                    : "bg-navy-800 hover:bg-navy-700 text-slate-300 border border-slate-700"
                }`}
              >
                #{it.itemNumberFormatted}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Item Side Panel (Requirement 4.3) */}
      {selectedItem && (
        <div className="absolute right-4 top-16 bottom-4 w-96 bg-navy-900/95 border border-slate-700 rounded-2xl shadow-2xl p-5 flex flex-col z-30 backdrop-blur-xl animate-in slide-in-from-right-10">
          <div className="flex items-start justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Item #{selectedItem.itemNumberFormatted} • {selectedItem.category}
              </span>
              <h3 className="text-base font-bold text-white leading-tight mt-0.5">
                {selectedItem.name}
              </h3>
            </div>
            <button
              onClick={() => setSelectedItem(null)}
              className="text-slate-400 hover:text-white text-lg p-1"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-4 custom-scrollbar">
            {/* Overall Progress Meter */}
            <div className="bg-navy-950/80 p-3.5 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-slate-400 font-medium">Overall Progress</span>
                <span className="text-white font-mono font-bold text-sm">
                  {formatPercent(selectedItem.overallProgress)}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${selectedItem.overallProgress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Current Status:</span>
                <span className={`px-2 py-0.5 rounded font-semibold border ${getStatusColor(selectedItem.status)}`}>
                  {selectedItem.status}
                </span>
              </div>
            </div>

            {/* Department Breakdown */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300">Department Breakdown</span>
              <div className="space-y-2 text-xs">
                {/* Civil */}
                <div className="bg-navy-950/60 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-amber-400 font-semibold">Civil Construction</span>
                    <span className="font-mono text-slate-200">
                      {formatPercent(selectedItem.civilProgress)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-400 h-full rounded-full"
                      style={{ width: `${selectedItem.civilProgress}%` }}
                    />
                  </div>
                </div>

                {/* Mechanical */}
                <div className="bg-navy-950/60 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-cyan-400 font-semibold">Mechanical Installation</span>
                    <span className="font-mono text-slate-200">
                      {formatPercent(selectedItem.mechanicalProgress)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan-400 h-full rounded-full"
                      style={{ width: `${selectedItem.mechanicalProgress}%` }}
                    />
                  </div>
                </div>

                {/* Electrical */}
                <div className="bg-navy-950/60 p-2.5 rounded-lg border border-slate-800/80">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-purple-400 font-semibold">Electrical & Cabling</span>
                    <span className="font-mono text-slate-200">
                      {formatPercent(selectedItem.electricalProgress)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-400 h-full rounded-full"
                      style={{ width: `${selectedItem.electricalProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Responsible Persons */}
            <div className="bg-navy-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-xs font-semibold text-slate-300 block mb-2">
                Responsible Engineers
              </span>
              <div className="space-y-1.5 text-xs">
                {selectedItem.responsiblePersons?.length ? (
                  selectedItem.responsiblePersons.map((rp, idx) => (
                    <div key={idx} className="flex justify-between text-slate-300">
                      <span className="text-slate-400">{rp.department}:</span>
                      <span className="font-medium text-white">{rp.name}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-[11px]">No engineer explicitly assigned</p>
                )}
              </div>
            </div>
          </div>

          {/* Action Link to Full Details Page */}
          <div className="pt-3 border-t border-slate-800">
            <Link
              href={`/plant/construction-items/${selectedItem.itemNumber}`}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-blue hover:bg-blue-600 text-white text-xs font-bold transition-colors shadow-lg shadow-blue-900/30"
            >
              Open Complete Equipment Detail →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
