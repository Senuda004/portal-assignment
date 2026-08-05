import { MoreVertical, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  subtitle: string;
  value: string;
  badge?: string;
  badgeUp?: boolean;
  previousLabel?: string;
  children?: React.ReactNode;
}

export function StatCard({
  title,
  subtitle,
  value,
  badge,
  badgeUp,
  previousLabel,
  children,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-xl p-5 flex flex-col gap-3 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] text-[#6a717f]">{title}</p>
          <p className="text-[11px] text-[#94a3b8]">{subtitle}</p>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {children ? (
        children
      ) : (
        <div>
          <div className="flex items-center gap-3">
            <span className="text-[28px] font-bold text-[#0f172a]">{value}</span>
            {badge && (
              <span
                className={cn(
                  "flex items-center gap-1 text-[12px] font-medium px-1.5 py-0.5 rounded",
                  badgeUp
                    ? "text-green-600 bg-green-50"
                    : "text-red-500 bg-red-50"
                )}
              >
                {badgeUp ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {badge}
              </span>
            )}
          </div>
          {previousLabel && (
            <p className="text-[12px] text-[#94a3b8] mt-1">{previousLabel}</p>
          )}
        </div>
      )}

      <button className="mt-auto border border-gray-200 text-[13px] text-[#6a717f] rounded-lg py-1.5 hover:bg-gray-50 transition-colors">
        Details
      </button>
    </div>
  );
}
