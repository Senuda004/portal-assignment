// Dashboard panel that shows top categories and a few recent products with a quick "Add" shortcut.
// Shows skeleton placeholders while the API data loads.

"use client";

import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/lib/api/products";
import { getCategories } from "@/lib/api/categories";
import { formatCurrency } from "@/lib/utils";
import { Plus, ChevronRight, Package } from "lucide-react";
import Link from "next/link";

export default function AddNewProductPanel() {
  const { data: categoryData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const { data: productData } = useQuery({
    queryKey: ["products", "quick-add", { limit: 3, status: "PUBLISHED" }],
    queryFn: () => getProducts({ limit: 3, status: "PUBLISHED" }),
  });

  // Slice to show max 3 categories in this panel
  const categories = categoryData?.slice(0, 3) || [];
  const products = productData?.data || [];

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[16px] font-bold text-[#23272e]">Add New Product</h2>
        <Link
          href="/products/add"
          className="flex items-center gap-1 text-[13px] text-[#4ea674] font-medium hover:underline"
        >
          <Plus className="w-3.5 h-3.5" />
          Add New
        </Link>
      </div>

      {/* Categories section */}
      <div className="mb-4">
        <p className="text-[12px] font-bold text-[#023337] mb-3 uppercase tracking-wide">Categories</p>
        <div className="flex flex-col gap-2">
          {/* Show skeleton rows if category data hasn't loaded yet */}
          {categories.length === 0
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50">
                  <div className="w-9 h-9 bg-gray-100 rounded-lg animate-pulse shrink-0" />
                  <div className="flex-1 h-3 bg-gray-100 rounded animate-pulse" />
                </div>
              ))
            : categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0 hover:bg-gray-50 rounded-lg px-2 cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                    {cat.imageUrl ? (
                      <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-4 h-4 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <span className="flex-1 text-[14px] font-medium text-[#0f172a]">{cat.name}</span>
                  <ChevronRight className="w-4 h-4 text-[#94a3b8] shrink-0" />
                </div>
              ))}
          <button className="text-[13px] text-[#4ea674] font-medium text-center py-1 hover:underline">
            See more
          </button>
        </div>
      </div>

      {/* Quick-add products section — shows 3 recent published products with an Add button */}
      <div>
        <p className="text-[12px] font-bold text-[#023337] mb-3 uppercase tracking-wide">Product</p>
        <div className="flex flex-col gap-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0"
            >
              <div className="w-10 h-9 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-4 h-4 text-gray-300" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-[#0f172a] truncate">{p.name}</p>
                <p className="text-[12px] text-[#94a3b8]">{formatCurrency(p.price)}</p>
              </div>
              {/* Add button links to the add product form (not product-specific pre-fill) */}
              <Link href="/products/add">
                <button className="flex items-center gap-1 text-[12px] text-[#4ea674] border border-[#4ea674] px-2 py-1 rounded-md hover:bg-[#f0fdf4] transition-colors shrink-0">
                  <Plus className="w-3 h-3" />
                  Add
                </button>
              </Link>
            </div>
          ))}
        </div>
        <button className="mt-2 text-[13px] text-[#4ea674] font-medium text-center w-full py-1 hover:underline">
          See more
        </button>
      </div>
    </div>
  );
}
