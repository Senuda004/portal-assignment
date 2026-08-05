"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCategories } from "@/lib/api/categories";
import { createProduct, updateProduct } from "@/lib/api/products";
import type { Product } from "@/lib/types/product";
import {
  Save,
  Plus,
  Upload,
  Loader2,
  ChevronDown,
  X,
  ImageIcon,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getStartOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDateForInput(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().split("T")[0];
  } catch {
    return "";
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Color Swatches & Tag Options ──────────────────────────────────────────────
const COLOR_SWATCHES = [
  { name: "Mint Green", hex: "#86efac" },
  { name: "Rose Pink", hex: "#fda4af" },
  { name: "Sky Blue", hex: "#93c5fd" },
  { name: "Pale Yellow", hex: "#fde68a" },
  { name: "Charcoal Black", hex: "#1f2937" },
];

const PREDEFINED_TAGS = [
  "New Arrival",
  "Best Seller",
  "Featured",
  "Sale",
  "Limited Edition",
  "Popular",
  "Trending",
  "Hot Deal",
];

// ─── Zod Schema with Strict Mandatory Validations ──────────────────────────────
const schema = z
  .object({
    name: z.string().min(1, "Product name is required"),
    description: z.string().min(1, "Product description is required"),
    price: z.coerce
      .number({ invalid_type_error: "Price must be a valid number" })
      .positive("Product price is required and must be greater than 0"),
    comparePrice: z.coerce
      .number({ invalid_type_error: "Discounted price must be a number" })
      .min(0, "Discounted price cannot be negative")
      .optional()
      .or(z.literal("")),
    sku: z.string().optional(),
    stock: z.coerce.number().min(0, "Stock quantity cannot be negative").optional(),
    stockStatus: z.string().min(1, "Stock status is required"),
    categoryId: z.string().min(1, "Please select a product category"),
    tag: z.string().min(1, "Please select a product tag"),
    startDate: z.string().min(1, "Expiration start date is required"),
    endDate: z.string().min(1, "Expiration end date is required"),
  })
  .refine(
    (data) => {
      if (!data.startDate) return true;
      const start = new Date(data.startDate + "T00:00:00");
      const today = getStartOfToday();
      return start >= today;
    },
    {
      message: "Expiration start date cannot be in the past",
      path: ["startDate"],
    }
  )
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      const start = new Date(data.startDate + "T00:00:00");
      const end = new Date(data.endDate + "T00:00:00");
      return end >= start;
    },
    {
      message: "Expiration end date must be on or after start date",
      path: ["endDate"],
    }
  );

type ProductForm = z.infer<typeof schema>;

// ─── Component ─────────────────────────────────────────────────────────────────
interface ProductFormProps {
  /** When provided — edit mode. Pre-fills all existing data. */
  existingProduct?: Product;
}

export default function ProductFormPage({ existingProduct }: ProductFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEdit = !!existingProduct;

  // Initialize images (up to 4)
  const initialImages: string[] = (() => {
    if (!existingProduct) return [];
    if (existingProduct.images && existingProduct.images.length > 0) {
      return existingProduct.images.slice(0, 4);
    }
    if (existingProduct.imageUrl) {
      return [existingProduct.imageUrl];
    }
    return [];
  })();

  const [images, setImages] = useState<string[]>(initialImages);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [imageError, setImageError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Other form state
  const [unlimited, setUnlimited] = useState(
    existingProduct ? existingProduct.isUnlimited ?? (existingProduct.stock === 0) : false
  );
  const [taxIncluded, setTaxIncluded] = useState(
    existingProduct?.taxIncluded ?? true
  );
  const [featured, setFeatured] = useState(existingProduct?.featured ?? false);
  const [selectedColor, setSelectedColor] = useState<string>(
    existingProduct?.color || COLOR_SWATCHES[0].hex
  );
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
    setValue,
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
          stockStatus: existingProduct.stockStatus || "in_stock",
          categoryId: existingProduct.categoryId ?? "",
          tag: existingProduct.tags?.[0]?.tag?.name ?? "",
          startDate: formatDateForInput(existingProduct.startDate),
          endDate: formatDateForInput(existingProduct.endDate),
        }
      : {
          stockStatus: "in_stock",
          stock: 0,
        },
  });

  const watchedPrice = watch("price");
  const watchedCompare = watch("comparePrice");

  const salePrice =
    watchedPrice && watchedCompare && Number(watchedCompare) > 0
      ? (Number(watchedPrice) - Number(watchedCompare)).toFixed(2)
      : null;

  // ── Multi-image Upload (up to 4 images) ──────────────────────────────────────
  const handleFilesSelect = useCallback(
    async (fileList: FileList | File[]) => {
      setImageError("");
      const files = Array.from(fileList);

      if (images.length + files.length > 4) {
        setImageError(`You can upload a maximum of 4 images. You already have ${images.length}.`);
        return;
      }

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          setImageError("Please select valid image files (PNG, JPG, WEBP, etc.)");
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          setImageError(`"${file.name}" is too large. Each image must be under 2MB.`);
          return;
        }
      }

      try {
        const base64List = await Promise.all(files.map((f) => fileToBase64(f)));
        setImages((prev) => {
          const updated = [...prev, ...base64List].slice(0, 4);
          return updated;
        });
        setActiveImageIndex(images.length);
      } catch {
        setImageError("Failed to process image. Please try another file.");
      }
    },
    [images.length]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFilesSelect(files);
    }
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        handleFilesSelect(files);
      }
    },
    [handleFilesSelect]
  );

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => {
      const updated = prev.filter((_, idx) => idx !== indexToRemove);
      if (activeImageIndex >= updated.length) {
        setActiveImageIndex(Math.max(0, updated.length - 1));
      }
      return updated;
    });
    setImageError("");
  };

  const handleReplaceActiveImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setImageError("File too large. Image must be under 2MB.");
      return;
    }

    fileToBase64(file)
      .then((b64) => {
        setImages((prev) => {
          const updated = [...prev];
          updated[activeImageIndex] = b64;
          return updated;
        });
        setImageError("");
      })
      .catch(() => {
        setImageError("Failed to read replacement image.");
      });

    e.target.value = "";
  };

  const replaceFileInputRef = useRef<HTMLInputElement>(null);

  // ── Form Submit Handler ──────────────────────────────────────────────────────
  const onSave = async (data: ProductForm, status: "PUBLISHED" | "DRAFT") => {
    setSubmitError("");

    // Validate images required
    if (images.length === 0) {
      setImageError("At least 1 product image is required");
      setSubmitError("Please upload at least 1 product image before saving.");
      return;
    }

    setSubmitting(status);
    try {
      const tags = data.tag ? [data.tag] : undefined;

      const comparePriceVal =
        data.comparePrice !== undefined &&
        data.comparePrice !== "" &&
        !isNaN(Number(data.comparePrice)) &&
        Number(data.comparePrice) > 0
          ? Number(data.comparePrice)
          : undefined;

      const payload = {
        name: data.name.trim(),
        description: data.description.trim(),
        price: Number(data.price),
        comparePrice: comparePriceVal,
        sku: data.sku?.trim() || undefined,
        stock: unlimited ? 0 : Number(data.stock ?? 0),
        isUnlimited: unlimited,
        stockStatus: data.stockStatus,
        taxIncluded,
        featured,
        color: selectedColor || undefined,
        startDate: data.startDate,
        endDate: data.endDate,
        categoryId: data.categoryId,
        imageUrl: images[0] || undefined,
        images,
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
      if (isEdit && existingProduct) {
        await queryClient.invalidateQueries({ queryKey: ["product", existingProduct.id] });
      }

      router.push("/products");
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setSubmitError(
        Array.isArray(msg)
          ? msg.join(", ")
          : msg ?? "Failed to save product. Please check all fields and try again."
      );
    } finally {
      setSubmitting(null);
    }
  };

  const onInvalid = (formErrors: any) => {
    const errorKeys = Object.keys(formErrors);
    if (errorKeys.length > 0) {
      const firstError =
        formErrors[errorKeys[0]]?.message ||
        "Please fill in all mandatory required fields.";
      setSubmitError(firstError);
    }
    if (images.length === 0) {
      setImageError("At least 1 product image is required");
    }
  };

  const handlePublish = handleSubmit((data) => onSave(data, "PUBLISHED"), onInvalid);
  const handleDraft = handleSubmit((data) => onSave(data, "DRAFT"), onInvalid);

  const activeImage = images[activeImageIndex] || images[0] || "";

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-[#023337] tracking-[0.11px]">
            {isEdit ? `Edit Product: ${existingProduct.name}` : "Add New Product"}
          </h1>
          <p className="text-[13px] text-[#94a3b8] mt-0.5">
            {isEdit
              ? "Update product details, pricing, expiration, images, and category"
              : "Fill all mandatory fields marked with an asterisk (*) to add product"}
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

      {/* ── Two-column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_485px] gap-5 items-start">
        {/* ═══ LEFT PANEL ════════════════════════════════════════════ */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
          {/* Basic Details */}
          <section>
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Basic Details</h2>
            <div className="flex flex-col gap-5">
              {/* Product Name */}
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
                  <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Product Description */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
                  Product Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  {...register("description")}
                  rows={5}
                  placeholder="The iPhone 15 delivers cutting-edge performance with the A16 Bionic chip, an immersive Super Retina XDR display, advanced dual-camera system, and exceptional battery life."
                  className={cn(
                    "w-full p-3 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all resize-none leading-6",
                    errors.description ? "border-red-400" : "border-[#e5e7eb]"
                  )}
                />
                {errors.description && (
                  <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.description.message}
                  </p>
                )}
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
                  Product Price ($) <span className="text-red-500">*</span>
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
                    <span className="text-[13px] font-medium text-gray-500">US</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                {errors.price && (
                  <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.price.message}
                  </p>
                )}
              </div>

              {/* Discounted Price (Optional) + Tax Included (Mandatory) */}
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
                    Tax Included <span className="text-red-500">*</span>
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

              {/* Expiration Start & End with Past-Date & Range Validation */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
                  Expiration <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Start */}
                  <div>
                    <span className="text-[12px] font-semibold text-[#6a717f] block mb-1.5 uppercase tracking-wide">
                      Start <span className="text-red-500">*</span>
                    </span>
                    <div
                      className={cn(
                        "flex items-center h-12 bg-[#f9fafb] border rounded-lg px-3 gap-2 focus-within:border-[#4ea674] focus-within:ring-2 focus-within:ring-[#4ea674]/20 transition-all",
                        errors.startDate ? "border-red-400" : "border-[#e5e7eb]"
                      )}
                    >
                      <input
                        {...register("startDate")}
                        type="date"
                        min={formatDateForInput(new Date().toISOString())}
                        className="bg-transparent text-[14px] text-[#023337] outline-none flex-1 cursor-pointer"
                      />
                      <Calendar className="w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {errors.startDate && (
                      <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.startDate.message}
                      </p>
                    )}
                  </div>

                  {/* End */}
                  <div>
                    <span className="text-[12px] font-semibold text-[#6a717f] block mb-1.5 uppercase tracking-wide">
                      End <span className="text-red-500">*</span>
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
                        min={formatDateForInput(new Date().toISOString())}
                        className="bg-transparent text-[14px] text-[#023337] outline-none flex-1 cursor-pointer"
                      />
                      <Calendar className="w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {errors.endDate && (
                      <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.endDate.message}
                      </p>
                    )}
                  </div>
                </div>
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
                  Stock Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("stock")}
                  type="number"
                  min="0"
                  disabled={unlimited}
                  placeholder={unlimited ? "Unlimited" : "0"}
                  className={cn(
                    "w-full h-12 px-3 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all disabled:opacity-50",
                    errors.stock ? "border-red-400" : "border-[#e5e7eb]"
                  )}
                />
                {errors.stock && (
                  <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.stock.message}
                  </p>
                )}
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

              {/* Stock Status (Mandatory) */}
              <div>
                <label className="text-[15px] font-bold text-[#023337] block mb-2">
                  Stock Status <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    {...register("stockStatus")}
                    className={cn(
                      "w-full h-12 px-3 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all appearance-none cursor-pointer",
                      errors.stockStatus ? "border-red-400" : "border-[#e5e7eb]"
                    )}
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="pre_order">Pre-Order</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                {errors.stockStatus && (
                  <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.stockStatus.message}
                  </p>
                )}
              </div>
            </div>

            {/* SKU (Optional) */}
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

            {/* Featured Checkbox */}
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

          {/* Bottom Actions */}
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
          {/* Upload Product Image (Up to 4 Images) */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[22px] font-bold text-[#23272e]">Upload Product Image</h2>
              <span className="text-[12px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-[#023337]">
                {images.length}/4 Images
              </span>
            </div>

            <label className="text-[15px] font-bold text-[#023337] block mb-2">
              Product Images <span className="text-red-500">*</span>{" "}
              <span className="text-[12px] font-normal text-[#6a717f]">
                (Upload up to 4 images)
              </span>
            </label>

            {/* Hidden File Input for Adding Images */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Hidden File Input for Replacing Active Image */}
            <input
              ref={replaceFileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={handleReplaceActiveImage}
            />

            {/* Drop Zone / Active Image Preview Area */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => {
                if (images.length === 0) {
                  fileInputRef.current?.click();
                }
              }}
              className={cn(
                "border-2 rounded-xl overflow-hidden h-[240px] relative flex items-center justify-center transition-all mb-3",
                isDragging
                  ? "border-[#4ea674] bg-[#f0fdf4]"
                  : images.length > 0
                  ? "border-[#e5e7eb] bg-gray-50"
                  : "border-dashed border-gray-300 bg-gray-50 hover:border-[#4ea674] hover:bg-[#f0fdf4] cursor-pointer"
              )}
            >
              {activeImage ? (
                <>
                  <img
                    src={activeImage}
                    alt={`Product preview ${activeImageIndex + 1}`}
                    className="w-full h-full object-contain p-2"
                  />
                  {/* Overlay Controls for Active Image */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        replaceFileInputRef.current?.click();
                      }}
                      className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm border border-[#e5e7eb] rounded-lg px-3 py-1.5 text-[12px] font-semibold text-[#023337] hover:bg-white transition-all shadow-md"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#4ea674]" />
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(activeImageIndex);
                      }}
                      className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm border border-red-200 rounded-lg px-3 py-1.5 text-[12px] font-semibold text-red-600 hover:bg-red-50 transition-all shadow-md"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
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
                      Click to choose images or drag & drop
                    </p>
                    <p className="text-[12px] text-[#94a3b8] mt-1">
                      PNG, JPG, WEBP or GIF up to 2MB each (Max 4 images)
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Multi-Image Thumbnail Slots (Up to 4) */}
            <div className="grid grid-cols-4 gap-2 mb-3">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={cn(
                    "h-[68px] rounded-lg border-2 overflow-hidden relative cursor-pointer group bg-gray-50 transition-all",
                    activeImageIndex === idx
                      ? "border-[#4ea674] ring-2 ring-[#4ea674]/30 shadow-sm"
                      : "border-gray-200 hover:border-gray-400"
                  )}
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage(idx);
                    }}
                    className="absolute top-1 right-1 w-5 h-5 bg-black/60 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove image"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-0 inset-x-0 bg-[#4ea674] text-white text-[9px] font-bold text-center py-0.5">
                      Main
                    </span>
                  )}
                </div>
              ))}

              {/* Add Image Slot Button (if < 4 images) */}
              {images.length < 4 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-[68px] rounded-lg border-2 border-dashed border-gray-300 hover:border-[#4ea674] hover:bg-[#f0fdf4] flex flex-col items-center justify-center gap-1 transition-all text-[#4ea674]"
                  title="Upload another image"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-[10px] font-semibold">Add Image</span>
                </button>
              )}
            </div>

            {/* Browse Button */}
            <button
              type="button"
              disabled={images.length >= 4}
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 border border-[#e5e7eb] rounded-lg px-4 py-2.5 text-[13px] font-medium text-[#023337] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full justify-center shadow-sm"
            >
              <Upload className="w-4 h-4 text-[#4ea674]" />
              {images.length >= 4
                ? "Maximum 4 Images Reached"
                : `Browse Local File (${4 - images.length} remaining)`}
            </button>

            {imageError && (
              <p className="text-[12px] text-red-500 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {imageError}
              </p>
            )}
          </div>

          {/* Categories & Tags (Both Mandatory with Dropdowns) */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-[22px] font-bold text-[#23272e] mb-5">Categories & Tags</h2>

            {/* Category Dropdown (Mandatory) */}
            <div className="mb-4">
              <label className="text-[15px] font-bold text-[#023337] block mb-2">
                Product Categories <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  {...register("categoryId")}
                  className={cn(
                    "w-full h-12 px-3 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all appearance-none cursor-pointer",
                    errors.categoryId ? "border-red-400" : "border-[#e5e7eb]"
                  )}
                >
                  <option value="">Select your product category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              {errors.categoryId && (
                <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            {/* Product Tag Dropdown (Mandatory) */}
            <div className="mb-4">
              <label className="text-[15px] font-bold text-[#023337] block mb-2">
                Product Tag <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  {...register("tag")}
                  className={cn(
                    "w-full h-12 px-3 bg-[#f9fafb] border rounded-lg text-[15px] text-[#023337] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all appearance-none cursor-pointer",
                    errors.tag ? "border-red-400" : "border-[#e5e7eb]"
                  )}
                >
                  <option value="">Select a product tag</option>
                  {PREDEFINED_TAGS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              {errors.tag && (
                <p className="text-[12px] text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.tag.message}
                </p>
              )}
            </div>

            {/* Select Color Swatches + Custom Color Option (Mandatory - Saved to DB) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-[15px] font-bold text-[#023337] block">
                  Select your color <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-gray-300 shadow-sm"
                    style={{ backgroundColor: selectedColor || "#86efac" }}
                  />
                  <span className="text-[12px] text-[#6a717f] font-mono font-medium">
                    {COLOR_SWATCHES.find((c) => c.hex.toLowerCase() === selectedColor.toLowerCase())?.name ||
                      selectedColor ||
                      "#86efac"}
                  </span>
                </div>
              </div>

              {/* Preset Swatches */}
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                {COLOR_SWATCHES.map((color) => (
                  <button
                    key={color.hex}
                    type="button"
                    onClick={() => setSelectedColor(color.hex)}
                    title={color.name}
                    className={cn(
                      "w-9 h-9 rounded-full transition-all border border-black/10 relative flex items-center justify-center cursor-pointer",
                      selectedColor.toLowerCase() === color.hex.toLowerCase()
                        ? "ring-2 ring-offset-2 ring-[#4ea674] scale-110 shadow-md"
                        : "hover:scale-105 opacity-80 hover:opacity-100"
                    )}
                    style={{ backgroundColor: color.hex }}
                  >
                    {selectedColor.toLowerCase() === color.hex.toLowerCase() && (
                      <div className="w-2.5 h-2.5 rounded-full bg-white/90 shadow-sm" />
                    )}
                  </button>
                ))}
              </div>

              {/* Custom Color Input */}
              <div className="pt-2 border-t border-gray-100">
                <label className="text-[12px] font-semibold text-[#6a717f] block mb-1.5 uppercase tracking-wide">
                  Or Type / Pick Custom Color
                </label>
                <div className="flex items-center gap-2">
                  {/* Visual Color Picker input */}
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#e5e7eb] shrink-0 cursor-pointer shadow-sm hover:border-[#4ea674] transition-colors">
                    <input
                      type="color"
                      value={selectedColor.startsWith("#") && selectedColor.length === 7 ? selectedColor : "#86efac"}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="absolute -inset-2 w-16 h-16 cursor-pointer border-0 p-0 opacity-100"
                      title="Click to open color palette picker"
                    />
                  </div>

                  {/* Text Input for Hex code or color name */}
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      placeholder="#86efac or Coral, Navy..."
                      className="w-full h-10 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[13px] font-mono text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
