// Dashboard page — assembles the 4-row grid layout from independent widget components.
// All widgets are self-contained and fetch their own data via React Query.

import { StatCard } from "@/components/dashboard/StatCard";
import WeeklyReportChart from "@/components/dashboard/WeeklyReportChart";
import SalesByCountryWidget from "@/components/dashboard/SalesByCountryWidget";
import TransactionTable from "@/components/dashboard/TransactionTable";
import TopProductsWidget from "@/components/dashboard/TopProductsWidget";
import BestSellingTable from "@/components/dashboard/BestSellingTable";
import AddNewProductPanel from "@/components/dashboard/AddNewProductPanel";
import { TrendingDown, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-5">
      {/* ── Row 1: Stat Cards ─────────────────────────────── */}
      <div className="grid grid-cols-3 gap-5">
        <StatCard
          title="Total Sales"
          subtitle="Last 7 days"
          value="$350K"
          badge="10.4%"
          badgeUp={true}
          previousLabel="Previous 7days ($235)"
        />
        <StatCard
          title="Total Orders"
          subtitle="Last 7 days"
          value="10.7K"
          badge="14.4%"
          badgeUp={false}
          previousLabel="Previous 7days (7.6k)"
        />
        {/* This card has a split layout, so it renders its own markup via StatCard's children prop */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col gap-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[13px] text-[#6a717f]">Pending &amp; Canceled</p>
              <p className="text-[11px] text-[#94a3b8]">Last 7 days</p>
            </div>
            <button className="text-gray-400">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="flex gap-6">
            <div>
              <p className="text-[11px] text-[#94a3b8] mb-1">Pending</p>
              <p className="text-[24px] font-bold text-[#0f172a]">509</p>
              <p className="text-[11px] text-[#94a3b8]">user 204</p>
            </div>
            <div className="border-l border-gray-100 pl-6">
              <p className="text-[11px] text-[#94a3b8] mb-1">Canceled</p>
              <div className="flex items-center gap-2">
                <p className="text-[24px] font-bold text-[#0f172a]">94</p>
                <span className="flex items-center gap-0.5 text-[12px] text-red-500 font-medium">
                  <TrendingDown className="w-3 h-3" />
                  14.4%
                </span>
              </div>
            </div>
          </div>
          <button className="mt-auto border border-gray-200 text-[13px] text-[#6a717f] rounded-lg py-1.5 hover:bg-gray-50 transition-colors">
            Details
          </button>
        </div>
      </div>

      {/* ── Row 2: Chart + Sales by Country ───────────────── */}
      {/* grid-cols-[1fr_380px] gives the chart more space and the side widget a fixed width */}
      <div className="grid grid-cols-[1fr_380px] gap-5">
        <WeeklyReportChart />
        <SalesByCountryWidget />
      </div>

      {/* ── Row 3: Transaction + Top Products ─────────────── */}
      <div className="grid grid-cols-[1fr_310px] gap-5">
        <TransactionTable />
        <TopProductsWidget />
      </div>

      {/* ── Row 4: Best Selling + Add New Product ─────────── */}
      <div className="grid grid-cols-[1fr_380px] gap-5 pb-6">
        <BestSellingTable />
        <AddNewProductPanel />
      </div>
    </div>
  );
}
