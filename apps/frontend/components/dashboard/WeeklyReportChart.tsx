// Area chart showing weekly metrics (customers, revenue, products, stock).
// Uses Recharts — all data is static/seeded as per the assignment scope.
// The active metric is controlled by the tab buttons above the chart.

"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";

// Static weekly data — one entry per day with values for each metric
const weeklyData = [
  { day: "Sun", revenue: 12000, customers: 8200, products: 1200, stock: 3200, outOfStock: 200 },
  { day: "Mon", revenue: 18000, customers: 14000, products: 2100, stock: 2900, outOfStock: 350 },
  { day: "Tue", revenue: 15000, customers: 11000, products: 1800, stock: 3100, outOfStock: 280 },
  { day: "Wed", revenue: 25000, customers: 22000, products: 2800, stock: 2600, outOfStock: 420 },
  { day: "Thu", revenue: 14000, customers: 13000, products: 2200, stock: 2400, outOfStock: 310 },
  { day: "Fri", revenue: 22000, customers: 19000, products: 2600, stock: 2700, outOfStock: 380 },
  { day: "Sat", revenue: 28000, customers: 26000, products: 3200, stock: 2200, outOfStock: 480 },
];

// The metric tabs at the top of the chart — clicking one changes which data key is graphed
const metrics = [
  { key: "customers", label: "Customers", value: "52k" },
  { key: "products", label: "Total Products", value: "3.5k" },
  { key: "stock", label: "Stock Products", value: "2.5k" },
  { key: "outOfStock", label: "Out of Stock", value: "0.5k" },
  { key: "revenue", label: "Revenue", value: "250k" },
];

// Converts raw numbers to short labels for the Y-axis (e.g. 1000 → "1k")
const formatYAxis = (value: number) =>
  value >= 1000 ? `${value / 1000}k` : `${value}`;

export default function WeeklyReportChart() {
  const [activeMetric, setActiveMetric] = useState("customers"); // Which data key is shown in the chart
  const [activeTab, setActiveTab] = useState<"this" | "last">("this"); // Week selector (UI only — same data)

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[16px] font-bold text-[#23272e]">Report for this week</h2>
        <div className="flex items-center gap-3">
          {/* This week / Last week toggle */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("this")}
              className={cn(
                "text-[12px] px-3 py-1 rounded-md font-medium transition-all",
                activeTab === "this"
                  ? "bg-white text-[#023337] shadow-sm"
                  : "text-[#6a717f]"
              )}
            >
              This week
            </button>
            <button
              onClick={() => setActiveTab("last")}
              className={cn(
                "text-[12px] px-3 py-1 rounded-md font-medium transition-all",
                activeTab === "last"
                  ? "bg-white text-[#023337] shadow-sm"
                  : "text-[#6a717f]"
              )}
            >
              Last week
            </button>
          </div>
          <button className="text-gray-400">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metric tabs — each tab changes which dataKey the Area chart uses */}
      <div className="flex gap-6 mb-6 border-b border-gray-100">
        {metrics.map((m) => (
          <button
            key={m.key}
            onClick={() => setActiveMetric(m.key)}
            className={cn(
              "flex flex-col items-start pb-3 border-b-2 transition-all",
              activeMetric === m.key
                ? "border-[#4ea674]"
                : "border-transparent"
            )}
          >
            <span
              className={cn(
                "text-[18px] font-bold",
                activeMetric === m.key ? "text-[#4ea674]" : "text-[#0f172a]"
              )}
            >
              {m.value}
            </span>
            <span className="text-[11px] text-[#94a3b8]">{m.label}</span>
          </button>
        ))}
      </div>

      {/* Area Chart */}
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={weeklyData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <defs>
              {/* SVG gradient fill — fades from semi-transparent green at the top to invisible at the bottom */}
              <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4ea674" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#4ea674" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatYAxis}
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <Tooltip
              contentStyle={{
                background: "#023337",
                border: "none",
                borderRadius: "8px",
                color: "white",
                fontSize: "12px",
                padding: "8px 12px",
              }}
              formatter={(value: number) => [formatYAxis(value), activeMetric]}
              labelStyle={{ color: "white", fontWeight: "bold" }}
            />
            {/* dataKey is dynamic — changes to whichever metric the user selected */}
            <Area
              type="monotone"
              dataKey={activeMetric}
              stroke="#4ea674"
              strokeWidth={2.5}
              fill="url(#emeraldGrad)"
              dot={false}
              activeDot={{ r: 5, fill: "#4ea674", stroke: "white", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
