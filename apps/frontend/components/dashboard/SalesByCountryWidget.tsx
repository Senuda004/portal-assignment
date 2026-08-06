// Shows a mini sparkline of users online + a breakdown of sales by country.
// All data is static/seeded — matches the Figma design.

"use client";

import { MoreVertical, TrendingUp, TrendingDown } from "lucide-react";

// Static country data with sales values and trend percentages
const countries = [
  { name: "US", flag: "🇺🇸", value: "30k", pct: 75, up: true, change: "25.8%" },
  { name: "Brazil", flag: "🇧🇷", value: "30k", pct: 75, up: false, change: "15.8%" },
  { name: "Australia", flag: "🇦🇺", value: "25k", pct: 62, up: true, change: "35.8%" },
];

// Heights of each bar in the sparkline (arbitrary values for visual effect)
const barData = [4, 6, 5, 8, 7, 9, 6, 8, 10, 7, 9, 11, 8, 10, 12, 9, 11, 8, 10, 7];

export default function SalesByCountryWidget() {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col gap-4 h-full">
      {/* Users online section */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-[12px] text-[#94a3b8]">Users in last 30 minutes</p>
          <button className="text-gray-400">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[32px] font-bold text-[#0f172a]">21.5K</p>
        <p className="text-[11px] text-[#94a3b8] mb-3">Users per minute</p>

        {/* Sparkline — last 5 bars are highlighted green to show recent activity */}
        <div className="flex items-end gap-[3px] h-12">
          {barData.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm transition-all"
              style={{
                height: `${(h / 12) * 100}%`, // Normalize to % of max bar height
                backgroundColor: i >= barData.length - 5 ? "#4ea674" : "#dcfce7",
              }}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[14px] font-bold text-[#0f172a]">Sales by Country</h3>
          <span className="text-[12px] text-[#94a3b8]">Sales</span>
        </div>

        <div className="flex flex-col gap-4">
          {countries.map((c) => (
            <div key={c.name} className="flex items-center gap-3">
              <span className="text-[20px] shrink-0">{c.flag}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[13px] font-medium text-[#0f172a]">{c.name}</span>
                  <span className="text-[12px] text-[#6a717f]">{c.value}</span>
                </div>
                {/* Progress bar — width is a percentage of the best-selling country */}
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#4ea674] rounded-full transition-all"
                    style={{ width: `${c.pct}%` }}
                  />
                </div>
              </div>
              {/* Trend arrow — green for up, red for down */}
              <span
                className={`text-[12px] font-medium shrink-0 ${
                  c.up ? "text-green-500" : "text-red-500"
                }`}
              >
                {c.up ? "↑" : "↓"}{c.change}
              </span>
            </div>
          ))}
        </div>

        <button className="mt-4 w-full border border-gray-200 text-[13px] text-[#6a717f] rounded-lg py-2 hover:bg-gray-50 transition-colors">
          View Insight
        </button>
      </div>
    </div>
  );
}
