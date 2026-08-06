// CRUD functions for the products API — all use the shared Axios client
// which automatically attaches the JWT token to every request.

import apiClient from "./client";
import type {
  Product,
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
  PaginatedResponse,
} from "../types/product";

// Fetches a paginated, filterable list of products
export async function getProducts(
  params: ProductQueryDto = {}
): Promise<PaginatedResponse<Product>> {
  const { data } = await apiClient.get<PaginatedResponse<Product>>("/products", {
    params, // Passed as URL query params: ?page=1&search=iphone&status=PUBLISHED
  });
  return data;
}

export async function getProduct(id: string): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/products/${id}`);
  return data;
}

export async function createProduct(dto: CreateProductDto): Promise<Product> {
  const { data } = await apiClient.post<Product>("/products", dto);
  return data;
}

// PATCH — sends only the changed fields, not the entire product object
export async function updateProduct(
  id: string,
  dto: UpdateProductDto
): Promise<Product> {
  const { data } = await apiClient.patch<Product>(`/products/${id}`, dto);
  return data;
}

export async function deleteProduct(id: string): Promise<void> {
  await apiClient.delete(`/products/${id}`);
}
