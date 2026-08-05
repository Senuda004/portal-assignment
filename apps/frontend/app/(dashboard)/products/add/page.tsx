"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCategories } from "@/lib/api/categories";
import { createProduct } from "@/lib/api/products";
import { Save, Plus, Upload, Loader2, ChevronDown, Package } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.coerce.number().positive("Price must be positive"),
  comparePrice: z.coerce.number().positive().optional().or(z.literal("")),
  sku: z.string().optional(),
  stock: z.coerce.number().min(0).optional(),
  categoryId: z.string().optional(),
  imageUrl: z.string().optional(),
  tags: z.string().optional(),
});
type ProductForm = z.infer<typeof schema>;

const COLOR_SWATCHES = ["#86efac", "#fda4af", "#93c5fd", "#fde68a", "#1f2937"];

export default function AddProductPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [unlimited, setUnlimited] = useState(false);
  const [taxIncluded, setTaxIncluded] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [selectedColor, setSelectedColor] = useState(0);
  const [imagePreview, setImagePreview] = useState("");

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProductForm>({ resolver: zodResolver(schema) });

  const watchedImageUrl = watch("imageUrl");
  const watchedPrice = watch("price");
  const watchedCompare = watch("comparePrice");

  const mutation = useMutation({
    mutationFn: (status: "PUBLISHED" | "DRAFT") =>
      handleSubmit(async (data) => {
        const tags = data.tags
          ? data.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : undefined;
        await createProduct({
          name: data.name,
          description: data.description,
          price: data.price,
          comparePrice: data.comparePrice ? Number(data.comparePrice) : undefined,
          sku: data.sku,
          stock: unlimited ? 0 : data.stock,
          categoryId: data.categoryId || undefined,
          imageUrl: data.imageUrl || undefined,
          tags,
          status,
        });
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        router.push("/products");
      })(),
    onError: () => {},
  });

  const salePrice =
    watchedPrice && watchedCompare
      ? (Number(watchedPrice) - Number(watchedCompare)).toFixed(2)
      : null;

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[22px] font-bold text-[#023337] tracking-[0.11px]">
          Add New Product
        </h1>
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <input
              type="text"
              placeholder="Search product for add"
              className="text-[13px] outline-none text-[#6a717f] placeholder:text-gray-400 w-44"
            />
          </div>

          {/* Publish */}
          <button
            onClick={() => mutation.mutate("PUBLISHED")}
            disabled={mutation.isPending}
            className="flex items-center gap-2 bg-[#4ea674] hover:bg-[#3d8f62] disabled:opacity-60 text-white text-[15px] font-bold px-4 py-2.5 rounded-lg transition-colors h-12"
          >
            {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Publish Product
          </button>

          {/* Save as draft */}
          <button
            onClick={() => mutation.mutate("DRAFT")}
            disabled={mutation.isPending}
            className="flex items-center gap-2 bg-white border border-[#e5e7eb] hover:bg-gray-50 disabled:opacity-60 text-[#023337] text-[15px] font-bold px-4 py-2.5 rounded-lg transition-colors h-12"
          >
            <Save className="w-4 h-4" />
            Save to draft
          </button>

          {/* Extra */}
          <button className="w-12 h-12 bg-white border border-[#e5e7eb] rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors">
            <Plus className="w-5 h-5 text-[#6a717f]" />
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-[1fr_485px] gap-5 items-start">
        {/* ── LEFT PANEL ──────────────────────────────────────── */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
          {/* Basic Details */}
          <div>
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Basic Details</h2>

            <div className="flex flex-col gap-5">
              {/* Product Name */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-3">
                  Product Name
                </label>
                <input
                  {...register("name")}
                  placeholder="iPhone 15"
                  className={cn(
                    "w-full h-12 px-3 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all",
                    errors.name ? "border-red-400" : "border-[#e5e7eb]"
                  )}
                />
                {errors.name && (
                  <p className="text-[12px] text-red-500 mt-1">{errors.name.message}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-3">
                  Product Description
                </label>
                <div className="relative">
                  <textarea
                    {...register("description")}
                    rows={5}
                    placeholder="The iPhone 15 delivers cutting-edge performance with the A16 Bionic chip..."
                    className="w-full p-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all resize-none leading-6"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-2" />

          {/* Pricing */}
          <div>
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Pricing</h2>

            <div className="flex flex-col gap-5">
              {/* Product Price */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-3">
                  Product Price
                </label>
                <div className="relative">
                  <input
                    {...register("price")}
                    type="number"
                    step="0.01"
                    placeholder="$999.89"
                    className={cn(
                      "w-full h-12 px-3 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all",
                      errors.price ? "border-red-400" : "border-[#e5e7eb]"
                    )}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 border-l border-gray-200 pl-3">
                    <span className="text-[18px]">🇺🇸</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                {errors.price && (
                  <p className="text-[12px] text-red-500 mt-1">{errors.price.message}</p>
                )}
              </div>

              {/* Discounted Price + Tax */}
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[15px] font-bold text-[#023337] block mb-3">
                    Discounted Price{" "}
                    <span className="font-normal text-[#6a717f]">(Optional)</span>
                  </label>
                  <div className="relative flex items-center h-12 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg px-3 gap-2">
                    <div className="bg-[#e9f9e6] rounded px-2 py-1 text-[15px] font-bold text-black">
                      $
                    </div>
                    <input
                      {...register("comparePrice")}
                      type="number"
                      step="0.01"
                      placeholder="99"
                      className="bg-transparent text-[15px] font-bold text-[#023337] outline-none flex-1 w-16"
                    />
                    {salePrice && (
                      <span className="text-[13px] font-bold text-[#023337] whitespace-nowrap">
                        Sale= ${salePrice}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-[15px] font-bold text-[#023337] block mb-3">
                    Tax Included
                  </label>
                  <div className="flex flex-col gap-2 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div
                        onClick={() => setTaxIncluded(true)}
                        className={cn(
                          "w-4 h-4 rounded-full border flex items-center justify-center",
                          taxIncluded ? "border-[#6467f2]" : "border-[#6a717f]"
                        )}
                      >
                        {taxIncluded && <div className="w-2.5 h-2.5 rounded-full bg-[#6467f2]" />}
                      </div>
                      <span className={cn("text-[15px]", taxIncluded ? "font-bold text-[#023337]" : "text-[#6a717f]")}>
                        Yes
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div
                        onClick={() => setTaxIncluded(false)}
                        className={cn(
                          "w-4 h-4 rounded-full border flex items-center justify-center",
                          !taxIncluded ? "border-[#6467f2]" : "border-[#6a717f]"
                        )}
                      >
                        {!taxIncluded && <div className="w-2.5 h-2.5 rounded-full bg-[#6467f2]" />}
                      </div>
                      <span className={cn("text-[15px]", !taxIncluded ? "font-bold text-[#023337]" : "text-[#6a717f]")}>
                        No
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Expiration */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-3">
                  Expiration
                </label>
                <div className="grid grid-cols-2 gap-5">
                  <div className="flex items-center h-12 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg px-3 gap-2">
                    <input
                      type="date"
                      placeholder="Start"
                      className="bg-transparent text-[15px] text-[#023337] outline-none flex-1"
                    />
                  </div>
                  <div className="flex items-center h-12 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg px-3 gap-2">
                    <input
                      type="date"
                      placeholder="End"
                      className="bg-transparent text-[15px] text-[#023337] outline-none flex-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-2" />

          {/* Inventory */}
          <div>
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Inventory</h2>

            <div className="grid grid-cols-2 gap-5">
              {/* Stock Quantity */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-3">
                  Stock Quantity
                </label>
                <input
                  {...register("stock")}
                  type="number"
                  min="0"
                  disabled={unlimited}
                  placeholder={unlimited ? "Unlimited" : "0"}
                  className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all disabled:opacity-50"
                />
                <div className="flex items-center gap-3 mt-3">
                  <button
                    type="button"
                    onClick={() => setUnlimited(!unlimited)}
                    className={cn(
                      "w-12 h-6 rounded-full flex items-center transition-all",
                      unlimited ? "bg-[#4ea674] justify-end pr-1" : "bg-gray-200 justify-start pl-1"
                    )}
                  >
                    <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
                  </button>
                  <span className="text-[15px] text-[#023337]">Unlimited</span>
                </div>
              </div>

              {/* Stock Status */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-3">
                  Stock Status
                </label>
                <div className="relative">
                  <select className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all appearance-none cursor-pointer">
                    <option value="in_stock">In Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="pre_order">Pre-Order</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* SKU */}
            <div className="mt-4">
              <label className="text-[15px] font-bold text-[#023337] block mb-3">
                SKU <span className="font-normal text-[#6a717f]">(Optional)</span>
              </label>
              <input
                {...register("sku")}
                placeholder="APL-IPH-15"
                className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
              />
            </div>

            {/* Featured checkbox */}
            <div className="flex items-center gap-3 mt-5">
              <div
                onClick={() => setFeatured(!featured)}
                className={cn(
                  "w-5 h-5 rounded flex items-center justify-center cursor-pointer transition-all shrink-0",
                  featured ? "bg-[#4ea674]" : "border-2 border-gray-300"
                )}
              >
                {featured && (
                  <svg viewBox="0 0 12 10" className="w-3 h-3 fill-white">
                    <path d="M1 5l3 3 7-7" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  </svg>
                )}
              </div>
              <span className="text-[15px] text-[#6a717f]">
                Highlight this product in a featured section.
              </span>
            </div>
          </div>

          {/* Bottom actions */}
          <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={() => mutation.mutate("DRAFT")}
              disabled={mutation.isPending}
              className="flex items-center gap-2 border border-[#e5e7eb] hover:bg-gray-50 disabled:opacity-60 text-[#023337] text-[15px] font-bold px-4 py-2 rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              Save to draft
            </button>
            <button
              type="button"
              onClick={() => mutation.mutate("PUBLISHED")}
              disabled={mutation.isPending}
              className="flex items-center gap-2 bg-[#4ea674] hover:bg-[#3d8f62] disabled:opacity-60 text-white text-[15px] font-bold px-5 py-2 rounded-lg transition-colors"
            >
              {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Publish Product
            </button>
          </div>
        </div>

        {/* ── RIGHT PANEL ─────────────────────────────────────── */}
        <div className="flex flex-col gap-5">
          {/* Upload Product Image */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Upload Product Image</h2>

            <div className="mb-4">
              <label className="text-[15px] font-bold text-[#023337] block mb-3">
                Product Image (URL)
              </label>
              <input
                {...register("imageUrl")}
                placeholder="https://example.com/product-image.jpg"
                className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[14px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
              />
            </div>

            {/* Image Preview */}
            <div className="border border-[#e5e7eb] rounded-lg overflow-hidden h-[200px] bg-gray-50 mb-3 relative flex items-center justify-center">
              {watchedImageUrl ? (
                <img
                  src={watchedImageUrl}
                  alt="Product preview"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-300">
                  <Package className="w-12 h-12" />
                  <p className="text-[13px]">Image preview</p>
                </div>
              )}

              <div className="absolute bottom-3 left-3 flex items-center gap-1 border border-[#e5e7eb] bg-white rounded-lg px-3 py-1.5 text-[13px] text-[#6a717f] cursor-pointer hover:bg-gray-50 transition-colors">
                <Upload className="w-4 h-4" />
                Browse
              </div>
              {watchedImageUrl && (
                <div className="absolute bottom-3 right-3 bg-white shadow-sm rounded-lg px-2 py-1.5 text-[13px] text-gray-700 flex items-center gap-1 cursor-pointer hover:bg-gray-50 transition-colors border border-gray-100">
                  Replace
                </div>
              )}
            </div>

            {/* Additional images placeholder */}
            <div className="flex gap-3 mt-2">
              <div className="w-[98px] h-[76px] border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                <img
                  src="https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=100"
                  className="w-full h-full object-cover"
                  alt="thumbnail"
                />
              </div>
              <div className="w-[98px] h-[76px] border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                <img
                  src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100"
                  className="w-full h-full object-cover"
                  alt="thumbnail"
                />
              </div>
              <div className="w-[98px] h-[76px] border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-[#4ea674] hover:bg-[#f0fdf4] transition-all">
                <Plus className="w-5 h-5 text-[#4ea674]" />
                <span className="text-[11px] text-[#4ea674] font-medium">Add Image</span>
              </div>
            </div>
          </div>

          {/* Categories & Tags */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Categories</h2>

            {/* Category Select */}
            <div className="mb-4">
              <label className="text-[15px] font-bold text-[#023337] block mb-3">
                Product Categories
              </label>
              <div className="relative">
                <select
                  {...register("categoryId")}
                  className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all appearance-none cursor-pointer"
                >
                  <option value="">Select your product</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Tags */}
            <div className="mb-4">
              <label className="text-[15px] font-bold text-[#023337] block mb-3">
                Product Tag
              </label>
              <div className="relative">
                <input
                  {...register("tags")}
                  placeholder="New Arrival, Best Seller, Sale (comma-separated)"
                  className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
                />
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Color swatches */}
            <div>
              <label className="text-[15px] font-bold text-[#023337] block mb-3">
                Select your color
              </label>
              <div className="flex items-center gap-3">
                {COLOR_SWATCHES.map((color, i) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(i)}
                    className={cn(
                      "w-9 h-9 rounded-full transition-all",
                      selectedColor === i
                        ? "ring-2 ring-offset-2 ring-[#4ea674] scale-110"
                        : "hover:scale-105"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
