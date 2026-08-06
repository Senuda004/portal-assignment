// Static transaction table shown on the dashboard.
// Data is hardcoded (seeded) — Order Management is out of scope for this assignment.

"use client";

import { Filter } from "lucide-react";

const transactions = [
  { no: 1, id: "#6545", date: "01 Oct · 11:29am", status: "Paid", amount: "$64" },
  { no: 2, id: "#5412", date: "01 Oct · 11:29am", status: "Pending", amount: "$557" },
  { no: 3, id: "#6622", date: "01 Oct · 11:29am", status: "Paid", amount: "$156" },
  { no: 4, id: "#6462", date: "01 Oct · 11:29am", status: "Paid", amount: "$265" },
  { no: 5, id: "#6462", date: "01 Oct · 11:29am", status: "Paid", amount: "$265" },
];

// Maps status strings to Tailwind background colors for the status dot
const statusColors: Record<string, string> = {
  Paid: "bg-green-500",
  Pending: "bg-yellow-400",
  Cancelled: "bg-red-500",
};

export default function TransactionTable() {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[16px] font-bold text-[#23272e]">Transaction</h2>
        <button className="flex items-center gap-2 bg-[#4ea674] text-white text-[13px] font-medium px-3 py-1.5 rounded-lg hover:bg-[#3d8f62] transition-colors">
          <Filter className="w-3.5 h-3.5" />
          Filter
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[12px] text-[#94a3b8] border-b border-gray-100">
              <th className="text-left pb-3 font-medium">No</th>
              <th className="text-left pb-3 font-medium">Id Customer</th>
              <th className="text-left pb-3 font-medium">Order Date</th>
              <th className="text-left pb-3 font-medium">Status</th>
              <th className="text-right pb-3 font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx, i) => (
              <tr
                key={i}
                className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
              >
                <td className="py-3 text-[13px] text-[#6a717f]">{tx.no}.</td>
                <td className="py-3 text-[13px] font-medium text-[#0f172a]">{tx.id}</td>
                <td className="py-3 text-[13px] text-[#6a717f]">{tx.date}</td>
                <td className="py-3">
                  {/* Colored dot + status label — falls back to gray if status isn't in statusColors */}
                  <span className="flex items-center gap-1.5 text-[13px] text-[#0f172a]">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${statusColors[tx.status] || "bg-gray-400"}`}
                    />
                    {tx.status}
                  </span>
                </td>
                <td className="py-3 text-[13px] font-medium text-[#0f172a] text-right">{tx.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end">
        <button className="border border-gray-200 text-[13px] text-[#6a717f] px-4 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
          Details
        </button>
      </div>
    </div>
  );
}
