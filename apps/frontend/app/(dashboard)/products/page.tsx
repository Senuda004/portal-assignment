// Product List page — fetches products from the API and renders them in a paginated table.
// Supports search (with debounce), category filter, and status filter.
// Also handles the delete confirmation flow.

"use client";

import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProducts, deleteProduct } from "@/lib/api/products";
import { getCategories } from "@/lib/api/categories";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { ProductStatus } from "@/lib/types/product";
import {
  Search, Plus, Trash2, Pencil, ChevronLeft, ChevronRight,
  Package, ChevronDown, AlertTriangle, X, Loader2,
} from "lucide-react";
import Link from "next/link";

// Tailwind class map for the status badge — keyed by ProductStatus enum value
const STATUS_COLORS: Record<ProductStatus, string> = {
  PUBLISHED: "bg-green-100 text-green-700",
  DRAFT: "bg-gray-100 text-gray-600",
};

// Modal rendered on top of the page when the user clicks the delete icon
function DeleteModal({
  productName,
  onConfirm,
  onCancel,
  loading,
}: {
  productName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in fade-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <h3 className="text-[18px] font-bold text-[#0f172a] mb-2">Delete Product</h3>
        <p className="text-[14px] text-[#6a717f] mb-6">
          Are you sure you want to delete <strong className="text-[#0f172a]">{productName}</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 h-10 border border-gray-200 rounded-lg text-[14px] font-medium text-[#6a717f] hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 h-10 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white rounded-lg text-[14px] font-medium transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductListPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<ProductStatus | "">("");
  const [page, setPage] = useState(1);
  // Stores the product to delete — null means the modal is closed
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // Debounce the search input — waits 400ms after the user stops typing before fetching
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t); // Clears the timer if the user types again before 400ms
  }, [search]);

  // React Query caches this request. The queryKey array acts as the cache key —
  // any change to page, search, categoryId, or status triggers a new fetch.
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", { page, search: debouncedSearch, categoryId, status }],
    queryFn: () =>
      getProducts({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        categoryId: categoryId || undefined,
        status: (status as ProductStatus) || undefined,
      }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      // Invalidate the products cache so the list refreshes automatically after delete
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setDeleteTarget(null); // Close the modal
    },
  });

  const products = data?.data || [];
  const meta = data?.meta;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-bold text-[#023337]">Product List</h1>
          <p className="text-[13px] text-[#94a3b8] mt-1">
            {meta?.total ?? 0} total products
          </p>
        </div>
        <Link href="/products/add">
          <button className="flex items-center gap-2 bg-[#4ea674] hover:bg-[#3d8f62] text-white text-[14px] font-bold px-4 py-2.5 rounded-lg transition-colors">
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-5 flex items-center gap-4 flex-wrap">
        {/* Search */}
        <div className="flex items-center gap-2 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg px-3 py-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} // Reset to page 1 when search changes
            placeholder="Search products..."
            className="bg-transparent text-[14px] text-[#0f172a] placeholder:text-gray-400 outline-none flex-1"
          />
        </div>

        {/* Category filter */}
        <div className="relative">
          <select
            value={categoryId}
            onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}
            className="appearance-none bg-[#f9fafb] border border-[#e5e7eb] rounded-lg pl-3 pr-8 py-2 text-[14px] text-[#0f172a] outline-none focus:border-[#4ea674] cursor-pointer min-w-[160px]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        {/* Status filter */}
        <div className="relative">
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value as ProductStatus | ""); setPage(1); }}
            className="appearance-none bg-[#f9fafb] border border-[#e5e7eb] rounded-lg pl-3 pr-8 py-2 text-[14px] text-[#0f172a] outline-none focus:border-[#4ea674] cursor-pointer min-w-[130px]"
          >
            <option value="">All Status</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3.5 text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wide">Product</th>
                <th className="text-left px-4 py-3.5 text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wide">Category</th>
                <th className="text-left px-4 py-3.5 text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wide">Price</th>
                <th className="text-left px-4 py-3.5 text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wide">Stock</th>
                <th className="text-left px-4 py-3.5 text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wide">Sold</th>
                <th className="text-left px-4 py-3.5 text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wide">Status</th>
                <th className="text-right px-5 py-3.5 text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Skeleton rows shown while data is loading */}
              {isLoading &&
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-3 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))}

              {isError && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[#94a3b8]">
                    Failed to load products. Check your API connection.
                  </td>
                </tr>
              )}

              {!isLoading && products.length === 0 && !isError && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-[#94a3b8]">
                      <Package className="w-10 h-10" />
                      <p className="text-[14px]">No products found</p>
                      <Link href="/products/add">
                        <button className="text-[13px] text-[#4ea674] hover:underline font-medium">
                          Add your first product
                        </button>
                      </Link>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                products.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors group"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-4 h-4 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          {/* Clicking the product name navigates to the edit page */}
                          <Link href={`/products/edit/${p.id}`} className="hover:underline">
                            <p className="text-[13px] font-medium text-[#0f172a] truncate max-w-[180px] hover:text-[#4ea674] transition-colors">
                              {p.name}
                            </p>
                          </Link>
                          {p.sku && <p className="text-[11px] text-[#94a3b8]">{p.sku}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[13px] text-[#6a717f]">
                      {p.category?.name || <span className="text-[#94a3b8]">—</span>}
                    </td>
                    <td className="px-4 py-4 text-[13px] font-medium text-[#0f172a]">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="px-4 py-4 text-[13px]">
                      {/* Show 'Unlimited' badge if isUnlimited is true, otherwise show the count in red if 0 */}
                      {p.isUnlimited ? (
                        <span className="inline-flex items-center text-[12px] font-semibold text-[#023337] bg-[#e9f9e6] px-2.5 py-0.5 rounded-full">
                          Unlimited
                        </span>
                      ) : (
                        <span className={p.stock === 0 ? "text-red-500 font-medium" : "text-[#6a717f]"}>
                          {p.stock}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-[13px] text-[#6a717f]">{p.soldCount}</td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "text-[12px] font-medium px-2.5 py-1 rounded-full",
                          STATUS_COLORS[p.status]
                        )}
                      >
                        {p.status === "PUBLISHED" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/products/edit/${p.id}`} title="Edit product">
                          <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-[#4ea674] hover:text-[#4ea674] hover:bg-[#f0fdf4] transition-colors text-[#6a717f] bg-white">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </Link>
                        <button
                          onClick={() => setDeleteTarget({ id: p.id, name: p.name })}
                          title="Delete product"
                          className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-red-400 hover:text-red-500 hover:bg-red-50 transition-colors text-[#6a717f] bg-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination — only shown when there's more than one page */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100 bg-white">
            <p className="text-[13px] text-[#94a3b8]">
              Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, meta.total)} of {meta.total}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-[#6a717f]" />
              </button>

              {/* Render up to 5 page number buttons */}
              {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      "w-8 h-8 rounded-lg text-[13px] font-medium transition-colors",
                      page === p
                        ? "bg-[#4ea674] text-white"
                        : "border border-gray-200 text-[#6a717f] hover:bg-gray-50"
                    )}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={page === meta.totalPages}
                className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[#6a717f]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirmation modal — only rendered when a delete target is set */}
      {deleteTarget && (
        <DeleteModal
          productName={deleteTarget.name}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
