"use client";

import { useQuery } from "@tanstack/react-query";
import { getProduct } from "@/lib/api/products";
import ProductFormPage from "@/components/products/ProductFormPage";
import { Loader2, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

interface EditProductPageProps {
  params: { id: string };
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const router = useRouter();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", params.id],
    queryFn: () => getProduct(params.id),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 text-[#94a3b8]">
        <Loader2 className="w-8 h-8 animate-spin mr-3" />
        <span className="text-[15px]">Loading product...</span>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-[#94a3b8] gap-4">
        <AlertTriangle className="w-10 h-10 text-red-400" />
        <p className="text-[15px] text-[#6a717f]">Product not found.</p>
        <button
          onClick={() => router.back()}
          className="text-[13px] text-[#4ea674] hover:underline font-medium"
        >
          ← Go back
        </button>
      </div>
    );
  }

  return <ProductFormPage existingProduct={product} />;
}
