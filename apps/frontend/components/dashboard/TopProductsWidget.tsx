"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/lib/api/products";
import { formatCurrency } from "@/lib/utils";
import { Search, Package } from "lucide-react";
import Link from "next/link";

export default function TopProductsWidget() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", "top", { limit: 5 }],
    queryFn: () => getProducts({ limit: 5, sortBy: "soldCount", order: "desc", status: "PUBLISHED" }),
  });

  const products = data?.data || [];
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[16px] font-bold text-[#23272e]">Top Products</h2>
        <a href="/products" className="text-[13px] text-[#4ea674] font-medium hover:underline">
          All product
        </a>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-4">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search"
          className="bg-transparent text-[13px] outline-none flex-1 text-[#0f172a] placeholder:text-gray-400"
        />
      </div>

      {/* Product list */}
      <div className="flex flex-col">
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-3 border-b border-gray-50">
              <div className="w-14 h-10 bg-gray-100 rounded animate-pulse shrink-0" />
              <div className="flex-1">
                <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4 mb-1.5" />
                <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/2" />
              </div>
            </div>
          ))}

        {isError && (
          <div className="text-center py-6 text-[#94a3b8] text-sm">
            Failed to load products
          </div>
        )}

        {!isLoading && filteredProducts.length === 0 && (
          <div className="text-center py-6 text-[#94a3b8] text-sm">
            {searchTerm ? "No matching products found" : "No products available"}
          </div>
        )}

        {!isLoading &&
          filteredProducts.map((p, i) => (
            <div
              key={p.id}
              className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50/70 rounded-lg px-1 transition-colors"
            >
              <div className="w-14 h-10 bg-gray-100 rounded-lg overflow-hidden shrink-0 relative">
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
              <div className="flex-1 min-w-0">
                <Link href={`/products/edit/${p.id}`} className="hover:underline">
                  <p className="text-[13px] font-medium text-[#0f172a] truncate hover:text-[#4ea674] transition-colors">
                    {p.name}
                  </p>
                </Link>
                <p className="text-[11px] text-[#94a3b8]">{p.sku ? p.sku : `Item: #FXZ-${1000 + i}`}</p>
              </div>
              <span className="text-[13px] font-bold text-[#0f172a] shrink-0">
                {formatCurrency(p.price)}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
