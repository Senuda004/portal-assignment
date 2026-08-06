// Shows the top 6 best-selling products sorted by soldCount descending.
// Data comes live from the API — not hardcoded.

"use client";

import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/lib/api/products";
import { formatCurrency } from "@/lib/utils";
import { Filter, Package } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BestSellingTable() {
  // Distinct queryKey from the main product list so this cache entry is separate
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", "best-selling", { sortBy: "soldCount", order: "desc", limit: 6 }],
    queryFn: () => getProducts({ limit: 6, sortBy: "soldCount", order: "desc" }),
  });

  const products = data?.data || [];

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[16px] font-bold text-[#23272e]">Best selling product</h2>
        <button className="flex items-center gap-2 border border-gray-200 text-[13px] text-[#6a717f] px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
          <Filter className="w-3.5 h-3.5" />
          Filter
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] text-[#94a3b8] uppercase tracking-wide border-b border-gray-100">
              <th className="text-left pb-3 font-semibold">Product</th>
              <th className="text-left pb-3 font-semibold">Total Order</th>
              <th className="text-left pb-3 font-semibold">Status</th>
              <th className="text-right pb-3 font-semibold">Price</th>
            </tr>
          </thead>
          <tbody>
            {/* Skeleton rows while the request is in flight */}
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-50">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gray-100 rounded-lg animate-pulse shrink-0" />
                      <div className="h-3 bg-gray-100 rounded animate-pulse w-28" />
                    </div>
                  </td>
                  <td className="py-3"><div className="h-3 bg-gray-100 rounded animate-pulse w-8" /></td>
                  <td className="py-3"><div className="h-3 bg-gray-100 rounded animate-pulse w-16" /></td>
                  <td className="py-3 text-right"><div className="h-3 bg-gray-100 rounded animate-pulse w-16 ml-auto" /></td>
                </tr>
              ))}

            {!isLoading && isError && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-[#94a3b8] text-sm">
                  Failed to load products
                </td>
              </tr>
            )}

            {!isLoading &&
              products.map((p) => {
                // A product is in stock if it has unlimited stock OR if stock count is above 0
                const inStock = p.isUnlimited || p.stock > 0;
                return (
                  <tr
                    key={p.id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-4 h-4 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <span className="text-[13px] font-medium text-[#0f172a]">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-[13px] text-[#6a717f]">{p.soldCount}</td>
                    <td className="py-3">
                      {/* Green dot + "Stock" if available, red dot + "Stock out" if not */}
                      <span
                        className={cn(
                          "flex items-center gap-1.5 text-[13px] font-medium",
                          inStock ? "text-green-600" : "text-red-500"
                        )}
                      >
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full shrink-0",
                            inStock ? "bg-green-500" : "bg-red-500"
                          )}
                        />
                        {inStock ? "Stock" : "Stock out"}
                      </span>
                    </td>
                    <td className="py-3 text-[13px] font-bold text-[#0f172a] text-right">
                      {formatCurrency(p.price)}
                    </td>
                  </tr>
                );
              })}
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
