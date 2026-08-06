// Fetches all categories for use in dropdowns (Add Product, filters, etc.)
// No pagination — categories are a small, flat list.

import apiClient from "./client";
import type { Category } from "../types/product";

export async function getCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<Category[]>("/categories");
  return data;
}
