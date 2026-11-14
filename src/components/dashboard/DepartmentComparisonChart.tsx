"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DepartmentComparisonChartProps {
  data: Array<{
    department: string;
    constructionProgress: number;
    deliverablesProgress: number;
    totalDeliverables: number;
    approvedDeliverables: number;
  }>;
}

export function DepartmentComparisonChart({ data }: DepartmentComparisonChartProps) {
  const chartData = data.map((d) => ({
    name: d.department,
    "Construction Progress (%)": d.constructionProgress,
    "Deliverables Progress (%)": d.deliverablesProgress,
  }));

  return (
    <div className="bg-navy-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-white">
            Department Progress Comparison (Civil vs Mechanical vs Electrical)
          </h3>
          <p className="text-xs text-slate-400">
            Side-by-side tracking of physical construction vs engineering deliverables
          </p>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: -10, bottom: 5 }}
            barGap={8}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
            <YAxis
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0b1329",
                borderColor: "#334155",
                borderRadius: "0.75rem",
                color: "#fff",
                fontSize: "12px",
              }}
              formatter={(val: any) => [`${Number(val).toFixed(1)}%`, ""]}
            />
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
            <Bar
              dataKey="Construction Progress (%)"
              fill="#0284c7"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
            <Bar
              dataKey="Deliverables Progress (%)"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
