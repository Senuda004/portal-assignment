"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getProduct } from "@/lib/api/products";
import ProductFormPage from "@/components/products/ProductFormPage";
import { Loader2, AlertTriangle, ArrowLeft } from "lucide-react";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-[#6a717f] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#4ea674]" />
        <span className="text-[15px] font-medium">Loading product details...</span>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-[#6a717f] gap-4 bg-white rounded-xl border border-gray-100 p-8">
        <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-red-500" />
        </div>
        <div className="text-center">
          <h3 className="text-[18px] font-bold text-[#023337] mb-1">Product Not Found</h3>
          <p className="text-[14px] text-[#94a3b8]">
            {(error as any)?.response?.data?.message || "The product you are trying to edit could not be found."}
          </p>
        </div>
        <button
          onClick={() => router.push("/products")}
          className="flex items-center gap-2 text-[14px] font-semibold text-[#4ea674] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Product List
        </button>
      </div>
    );
  }

  return <ProductFormPage existingProduct={product} />;
}
