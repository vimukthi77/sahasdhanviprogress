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
    <div className="bg-navy-900/90 p-5 rounded-[22px] border border-white/90 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-ink">
            Department Progress Comparison (Civil vs Mechanical vs Electrical)
          </h3>
          <p className="text-xs text-ink-muted">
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
            <CartesianGrid strokeDasharray="3 3" stroke="#e3e7e5" vertical={false} />
            <XAxis dataKey="name" stroke="#8a9396" axisLine={false} fontSize={12} tickLine={false} />
            <YAxis
              stroke="#8a9396" axisLine={false}
              fontSize={12}
              tickLine={false}
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              cursor={{ fill: "rgba(75,129,141,0.06)" }}
              contentStyle={{
                backgroundColor: "rgba(255,255,255,0.95)",
                borderColor: "#e3e7e5", boxShadow: "0 10px 30px -10px rgba(28,34,38,0.2)",
                borderRadius: "0.75rem",
                color: "#1c2226",
                fontSize: "12px",
              }}
              formatter={(val: any) => [`${Number(val).toFixed(1)}%`, ""]}
            />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px", paddingTop: "10px", color: "#6b7479" }} />
            <Bar
              dataKey="Construction Progress (%)"
              fill="#4b818d"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
            <Bar
              dataKey="Deliverables Progress (%)"
              fill="#a9cbd2"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
