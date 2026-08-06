// Add Product page — just a thin wrapper that renders the shared form component.
// Keeping the page file minimal lets the same form be reused for Edit too.

import ProductFormPage from "@/components/products/ProductFormPage";

export const metadata = {
  title: "Add Product — DEALPORT",
};

export default function AddProductPage() {
  return <ProductFormPage />; // No existingProduct prop = create mode
}
