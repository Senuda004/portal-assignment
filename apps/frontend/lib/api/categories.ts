import apiClient from "./client";
import type { Category } from "../types/product";

export async function getCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<Category[]>("/categories");
  return data;
}
