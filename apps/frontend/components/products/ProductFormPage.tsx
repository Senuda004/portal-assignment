"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCategories } from "@/lib/api/categories";
import { createProduct, updateProduct } from "@/lib/api/products";
import type { Product } from "@/lib/types/product";
import {
  Save,
  Upload,
  Loader2,
  ChevronDown,
  X,
  ImageIcon,
  Calendar,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Validation Schema ──────────────────────────────────────────────────────────
const schema = z
  .object({
    name: z.string().min(1, "Product name is required"),
    description: z.string().optional(),
    price: z.coerce
      .number({ invalid_type_error: "Price must be a number" })
      .min(0, "Price cannot be negative")
      .default(0),
    comparePrice: z.coerce
      .number()
      .min(0, "Discounted price cannot be negative")
      .optional()
      .or(z.literal("")),
    sku: z.string().optional(),
    stock: z.coerce.number().min(0, "Stock cannot be negative").optional(),
    categoryId: z.string().optional(),
    tags: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.endDate) >= new Date(data.startDate);
      }
      return true;
    },
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    }
  );

type ProductForm = z.infer<typeof schema>;

const COLOR_SWATCHES = ["#86efac", "#fda4af", "#93c5fd", "#fde68a", "#1f2937"];

// ─── File to Base64 Helper ─────────────────────────────────────────────────────
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Component ─────────────────────────────────────────────────────────────────
interface ProductFormProps {
  /** When provided — edit mode. Pre-fills the form. */
  existingProduct?: Product;
}

export default function ProductFormPage({ existingProduct }: ProductFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEdit = !!existingProduct;

  // Image state (base64 or URL)
  const [imageData, setImageData] = useState<string>(existingProduct?.imageUrl ?? "");
  const [imageInputMode, setImageInputMode] = useState<"file" | "url">("file");
  const [imageUrlText, setImageUrlText] = useState<string>(
    existingProduct?.imageUrl && !existingProduct.imageUrl.startsWith("data:")
      ? existingProduct.imageUrl
      : ""
  );
  const [imageError, setImageError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Other UI state
  const [unlimited, setUnlimited] = useState(existingProduct ? existingProduct.stock === 0 : false);
  const [taxIncluded, setTaxIncluded] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [selectedColor, setSelectedColor] = useState(0);
  const [submitting, setSubmitting] = useState<"PUBLISHED" | "DRAFT" | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(schema),
    defaultValues: existingProduct
      ? {
          name: existingProduct.name,
          description: existingProduct.description ?? "",
          price: Number(existingProduct.price),
          comparePrice: existingProduct.comparePrice
            ? Number(existingProduct.comparePrice)
            : undefined,
          sku: existingProduct.sku ?? "",
          stock: existingProduct.stock,
          categoryId: existingProduct.categoryId ?? "",
          tags: existingProduct.tags?.map((t) => t.tag.name).join(", ") ?? "",
        }
      : {
          price: 0,
          stock: 0,
        },
  });

  const watchedPrice = watch("price");
  const watchedCompare = watch("comparePrice");

  const salePrice =
    watchedPrice && watchedCompare && Number(watchedCompare) > 0
      ? (Number(watchedPrice) - Number(watchedCompare)).toFixed(2)
      : null;

  // ── Image handling ──────────────────────────────────────────────────────────
  const handleFileSelect = useCallback(async (file: File) => {
    setImageError("");
    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image file (PNG, JPG, WEBP, etc.)");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setImageError("File too large. Please select an image under 2MB.");
      return;
    }
    try {
      const base64 = await fileToBase64(file);
      setImageData(base64);
      setImageUrlText("");
    } catch {
      setImageError("Failed to process image. Please try another file.");
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleUrlApply = () => {
    if (!imageUrlText.trim()) {
      setImageError("Please enter a valid image URL");
      return;
    }
    setImageData(imageUrlText.trim());
    setImageError("");
  };

  const handleRemoveImage = () => {
    setImageData("");
    setImageUrlText("");
    setImageError("");
  };

  // ── Form submit ─────────────────────────────────────────────────────────────
  const onSave = async (data: ProductForm, status: "PUBLISHED" | "DRAFT") => {
    setSubmitError("");
    setSubmitting(status);
    try {
      const tags = data.tags
        ? data.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : undefined;

      const payload = {
        name: data.name.trim(),
        description: data.description?.trim() || undefined,
        price: Number(data.price) || 0,
        comparePrice:
          data.comparePrice !== undefined && data.comparePrice !== ""
            ? Number(data.comparePrice)
            : undefined,
        sku: data.sku?.trim() || undefined,
        stock: unlimited ? 0 : Number(data.stock ?? 0),
        categoryId: data.categoryId || undefined,
        imageUrl: imageData || undefined,
        tags,
        status,
      };

      if (isEdit && existingProduct) {
        await updateProduct(existingProduct.id, payload);
      } else {
        await createProduct(payload);
      }

      setSubmitSuccess(true);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      // Invalidate specific product query if in edit mode
      if (isEdit && existingProduct) {
        await queryClient.invalidateQueries({ queryKey: ["product", existingProduct.id] });
      }

      router.push("/products");
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setSubmitError(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg ?? "Failed to save product. Please check the inputs and try again."
      );
    } finally {
      setSubmitting(null);
    }
  };

  const onInvalid = (formErrors: any) => {
    const errorKeys = Object.keys(formErrors);
    if (errorKeys.length > 0) {
      const firstError = formErrors[errorKeys[0]]?.message || "Please fix validation errors before proceeding.";
      setSubmitError(firstError);
    }
  };

  const handlePublish = handleSubmit((data) => onSave(data, "PUBLISHED"), onInvalid);
  const handleDraft = handleSubmit((data) => onSave(data, "DRAFT"), onInvalid);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* ── Page header ── */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#023337] tracking-[0.11px]">
            {isEdit ? `Edit Product: ${existingProduct.name}` : "Add New Product"}
          </h1>
          <p className="text-[13px] text-[#94a3b8] mt-0.5">
            {isEdit
              ? "Update product details, pricing, inventory, and status"
              : "Create and publish a new product to your store inventory"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Publish */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={!!submitting}
            className="flex items-center gap-2 bg-[#4ea674] hover:bg-[#3d8f62] disabled:opacity-60 text-white text-[15px] font-bold px-5 py-2.5 rounded-lg transition-colors h-12 shadow-sm"
          >
            {submitting === "PUBLISHED" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {isEdit ? "Update & Publish" : "Publish Product"}
          </button>

          {/* Save as draft */}
          <button
            type="button"
            onClick={handleDraft}
            disabled={!!submitting}
            className="flex items-center gap-2 bg-white border border-[#e5e7eb] hover:bg-gray-50 disabled:opacity-60 text-[#023337] text-[15px] font-bold px-4 py-2.5 rounded-lg transition-colors h-12 shadow-sm"
          >
            {submitting === "DRAFT" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save to draft
          </button>

          {/* Cancel */}
          <button
            type="button"
            onClick={() => router.push("/products")}
            className="w-12 h-12 bg-white border border-[#e5e7eb] rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors text-[#6a717f] shadow-sm"
            title="Cancel and return to products"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Alerts */}
      {submitError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-lg mb-5 flex items-start gap-2 animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-500" />
          <span>{submitError}</span>
        </div>
      )}

      {submitSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-[13px] px-4 py-3 rounded-lg mb-5 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-green-500" />
          <span>Product saved successfully! Redirecting...</span>
        </div>
      )}

      {/* ── Two-column layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_485px] gap-5 items-start">
        {/* ═══ LEFT PANEL ════════════════════════════════════════════ */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
          {/* Basic Details */}
          <section>
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Basic Details</h2>
            <div className="flex flex-col gap-5">
              {/* Name */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("name")}
                  placeholder="e.g. iPhone 15 Pro Max"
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
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
                  Product Description
                </label>
                <textarea
                  {...register("description")}
                  rows={5}
                  placeholder="Enter detailed description about the product features, specs, and warranty..."
                  className="w-full p-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all resize-none leading-6"
                />
              </div>
            </div>
          </section>

          <div className="border-t border-gray-100" />

          {/* Pricing */}
          <section>
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Pricing</h2>
            <div className="flex flex-col gap-5">
              {/* Product Price */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
                  Product Price ($)
                </label>
                <div className="relative">
                  <input
                    {...register("price")}
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="999.89"
                    className={cn(
                      "w-full h-12 px-3 pr-24 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all",
                      errors.price ? "border-red-400" : "border-[#e5e7eb]"
                    )}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 border-l border-gray-200 pl-3 pointer-events-none">
                    <span className="text-[18px]">🇺🇸</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                {errors.price && (
                  <p className="text-[12px] text-red-500 mt-1">{errors.price.message}</p>
                )}
              </div>

              {/* Discounted Price + Tax */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-[15px] font-bold text-[#023337] block mb-2">
                    Discounted Price{" "}
                    <span className="font-normal text-[#6a717f]">(Optional)</span>
                  </label>
                  <div className="flex items-center h-12 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg px-3 gap-2">
                    <div className="bg-[#e9f9e6] rounded px-2 py-1 text-[15px] font-bold text-black shrink-0">
                      $
                    </div>
                    <input
                      {...register("comparePrice")}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="99"
                      className="bg-transparent text-[15px] font-bold text-[#023337] outline-none flex-1 w-0"
                    />
                    {salePrice && (
                      <span className="text-[12px] font-bold text-green-600 whitespace-nowrap shrink-0">
                        Sale = ${salePrice}
                      </span>
                    )}
                  </div>
                  {errors.comparePrice && (
                    <p className="text-[12px] text-red-500 mt-1">
                      {errors.comparePrice.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-[15px] font-bold text-[#023337] block mb-2">
                    Tax Included
                  </label>
                  <div className="flex flex-col gap-2 pt-1.5">
                    {["Yes", "No"].map((opt) => (
                      <label
                        key={opt}
                        className="flex items-center gap-2 cursor-pointer select-none"
                      >
                        <div
                          onClick={() => setTaxIncluded(opt === "Yes")}
                          className={cn(
                            "w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all",
                            (opt === "Yes") === taxIncluded
                              ? "border-[#6467f2]"
                              : "border-[#94a3b8]"
                          )}
                        >
                          {(opt === "Yes") === taxIncluded && (
                            <div className="w-2 h-2 rounded-full bg-[#6467f2]" />
                          )}
                        </div>
                        <span
                          className={cn(
                            "text-[15px]",
                            (opt === "Yes") === taxIncluded
                              ? "font-bold text-[#023337]"
                              : "text-[#6a717f]"
                          )}
                        >
                          {opt}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Expiration with Start & End Labels and Date Validation */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
                  Expiration
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Start */}
                  <div>
                    <span className="text-[12px] font-semibold text-[#6a717f] block mb-1.5 uppercase tracking-wide">
                      Start
                    </span>
                    <div className="flex items-center h-12 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg px-3 gap-2 focus-within:border-[#4ea674] focus-within:ring-2 focus-within:ring-[#4ea674]/20 transition-all">
                      <input
                        {...register("startDate")}
                        type="date"
                        placeholder="mm/dd/yyyy"
                        className="bg-transparent text-[14px] text-[#023337] outline-none flex-1 cursor-pointer"
                      />
                      <Calendar className="w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* End */}
                  <div>
                    <span className="text-[12px] font-semibold text-[#6a717f] block mb-1.5 uppercase tracking-wide">
                      End
                    </span>
                    <div
                      className={cn(
                        "flex items-center h-12 bg-[#f9fafb] border rounded-lg px-3 gap-2 focus-within:border-[#4ea674] focus-within:ring-2 focus-within:ring-[#4ea674]/20 transition-all",
                        errors.endDate ? "border-red-400" : "border-[#e5e7eb]"
                      )}
                    >
                      <input
                        {...register("endDate")}
                        type="date"
                        placeholder="mm/dd/yyyy"
                        className="bg-transparent text-[14px] text-[#023337] outline-none flex-1 cursor-pointer"
                      />
                      <Calendar className="w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
                {errors.endDate && (
                  <p className="text-[12px] text-red-500 mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.endDate.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="border-t border-gray-100" />

          {/* Inventory */}
          <section>
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Inventory</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Stock Quantity */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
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
                <button
                  type="button"
                  onClick={() => setUnlimited(!unlimited)}
                  className="flex items-center gap-3 mt-3 cursor-pointer"
                >
                  <div
                    className={cn(
                      "w-12 h-6 rounded-full flex items-center transition-all px-1",
                      unlimited ? "bg-[#4ea674] justify-end" : "bg-gray-300 justify-start"
                    )}
                  >
                    <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
                  </div>
                  <span className="text-[14px] text-[#023337] font-medium">Unlimited</span>
                </button>
              </div>

              {/* Stock Status */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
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
            <div className="mt-5">
              <label className="text-[15px] font-bold text-[#023337] block mb-2">
                SKU <span className="font-normal text-[#6a717f]">(Optional)</span>
              </label>
              <input
                {...register("sku")}
                placeholder="e.g. APL-IPH-15"
                className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
              />
            </div>

            {/* Featured checkbox */}
            <button
              type="button"
              onClick={() => setFeatured(!featured)}
              className="flex items-center gap-3 mt-5 cursor-pointer select-none"
            >
              <div
                className={cn(
                  "w-5 h-5 rounded flex items-center justify-center transition-all shrink-0",
                  featured ? "bg-[#4ea674]" : "border-2 border-gray-300 bg-white"
                )}
              >
                {featured && (
                  <svg viewBox="0 0 12 10" className="w-3 h-3">
                    <path
                      d="M1 5l3 3 7-7"
                      stroke="white"
                      strokeWidth="1.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <span className="text-[15px] text-[#6a717f]">
                Highlight this product in a featured section.
              </span>
            </button>
          </section>

          {/* Bottom actions */}
          <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={handleDraft}
              disabled={!!submitting}
              className="flex items-center gap-2 border border-[#e5e7eb] hover:bg-gray-50 disabled:opacity-60 text-[#023337] text-[15px] font-bold px-4 py-2 rounded-lg transition-colors"
            >
              {submitting === "DRAFT" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save to draft
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={!!submitting}
              className="flex items-center gap-2 bg-[#4ea674] hover:bg-[#3d8f62] disabled:opacity-60 text-white text-[15px] font-bold px-5 py-2 rounded-lg transition-colors"
            >
              {submitting === "PUBLISHED" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {isEdit ? "Update & Publish" : "Publish Product"}
            </button>
          </div>
        </div>

        {/* ═══ RIGHT PANEL ════════════════════════════════════════════ */}
        <div className="flex flex-col gap-5">
          {/* Upload Product Image */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[22px] font-bold text-[#23272e]">Upload Product Image</h2>
              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg text-[12px] font-medium">
                <button
                  type="button"
                  onClick={() => setImageInputMode("file")}
                  className={cn(
                    "px-2.5 py-1 rounded transition-colors",
                    imageInputMode === "file"
                      ? "bg-white text-[#023337] shadow-sm"
                      : "text-[#6a717f] hover:text-[#023337]"
                  )}
                >
                  Local File
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode("url")}
                  className={cn(
                    "px-2.5 py-1 rounded transition-colors",
                    imageInputMode === "url"
                      ? "bg-white text-[#023337] shadow-sm"
                      : "text-[#6a717f] hover:text-[#023337]"
                  )}
                >
                  URL
                </button>
              </div>
            </div>

            {/* URL input mode */}
            {imageInputMode === "url" && (
              <div className="mb-4">
                <label className="text-[13px] font-semibold text-[#023337] block mb-1.5">
                  Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrlText}
                    onChange={(e) => setImageUrlText(e.target.value)}
                    placeholder="https://example.com/product.jpg"
                    className="flex-1 h-10 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[13px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674]"
                  />
                  <button
                    type="button"
                    onClick={handleUrlApply}
                    className="h-10 px-3.5 bg-[#4ea674] text-white rounded-lg text-[13px] font-semibold hover:bg-[#3d8f62] transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Drop zone / preview area */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => {
                if (!imageData) {
                  fileInputRef.current?.click();
                }
              }}
              className={cn(
                "border-2 rounded-xl overflow-hidden h-[240px] relative flex items-center justify-center transition-all mb-3",
                isDragging
                  ? "border-[#4ea674] bg-[#f0fdf4]"
                  : imageData
                  ? "border-[#e5e7eb] bg-gray-50"
                  : "border-dashed border-gray-300 bg-gray-50 hover:border-[#4ea674] hover:bg-[#f0fdf4] cursor-pointer"
              )}
            >
              {imageData ? (
                <>
                  <img
                    src={imageData}
                    alt="Product preview"
                    className="w-full h-full object-contain p-2"
                  />
                  {/* Overlay controls */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm border border-[#e5e7eb] rounded-lg px-3 py-1.5 text-[12px] font-semibold text-[#023337] hover:bg-white transition-all shadow-md"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#4ea674]" />
                      Change File
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage();
                      }}
                      className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm border border-red-200 rounded-lg px-3 py-1.5 text-[12px] font-semibold text-red-600 hover:bg-red-50 transition-all shadow-md"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 text-center px-4 pointer-events-none">
                  <div className="w-14 h-14 bg-white rounded-2xl shadow-sm border border-gray-200 flex items-center justify-center">
                    <Upload className="w-6 h-6 text-[#4ea674]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-[#023337]">
                      Click to choose a file or drag & drop
                    </p>
                    <p className="text-[12px] text-[#94a3b8] mt-1">
                      PNG, JPG, WEBP or GIF up to 2MB (Saved directly to DB)
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Local file action buttons */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 border border-[#e5e7eb] rounded-lg px-4 py-2.5 text-[13px] font-medium text-[#023337] hover:bg-gray-50 transition-colors w-full justify-center shadow-sm"
            >
              <Upload className="w-4 h-4 text-[#4ea674]" />
              Browse Local File
            </button>

            {imageError && (
              <p className="text-[12px] text-red-500 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {imageError}
              </p>
            )}
          </div>

          {/* Categories & Tags */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Categories</h2>

            {/* Category */}
            <div className="mb-4">
              <label className="text-[15px] font-bold text-[#023337] block mb-2">
                Product Category
              </label>
              <div className="relative">
                <select
                  {...register("categoryId")}
                  className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all appearance-none cursor-pointer"
                >
                  <option value="">Select a category</option>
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
              <label className="text-[15px] font-bold text-[#023337] block mb-2">
                Product Tags
              </label>
              <input
                {...register("tags")}
                placeholder="New Arrival, Best Seller, Sale (comma separated)"
                className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
              />
              <p className="text-[11px] text-[#94a3b8] mt-1">
                Separate tags with commas (e.g. Featured, Summer, Discount)
              </p>
            </div>

            {/* Color swatches */}
            <div>
              <label className="text-[15px] font-bold text-[#023337] block mb-3">
                Product Color Variant
              </label>
              <div className="flex items-center gap-3">
                {COLOR_SWATCHES.map((color, i) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(i)}
                    className={cn(
                      "w-9 h-9 rounded-full transition-all border border-black/10",
                      selectedColor === i
                        ? "ring-2 ring-offset-2 ring-[#4ea674] scale-110 shadow-sm"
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
