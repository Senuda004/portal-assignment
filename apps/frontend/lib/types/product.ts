export type ProductStatus = "DRAFT" | "PUBLISHED";

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  _count?: { products: number };
}

export interface Tag {
  id: string;
  name: string;
}

export interface ProductTag {
  tag: Tag;
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: string | number;
  comparePrice?: string | number | null;
  sku?: string | null;
  stock: number;
  isUnlimited?: boolean;
  soldCount: number;
  status: ProductStatus;
  imageUrl?: string | null;
  images?: string[];
  color?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  taxIncluded?: boolean;
  stockStatus?: string;
  featured?: boolean;
  category?: Category | null;
  categoryId?: string | null;
  tags: ProductTag[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateProductDto {
  name: string;
  description?: string;
  price: number;
  comparePrice?: number;
  sku?: string;
  stock?: number;
  isUnlimited?: boolean;
  status?: ProductStatus;
  imageUrl?: string;
  images?: string[];
  color?: string;
  startDate?: string;
  endDate?: string;
  taxIncluded?: boolean;
  stockStatus?: string;
  featured?: boolean;
  categoryId?: string;
  tags?: string[];
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}

export interface ProductQueryDto {
  search?: string;
  page?: number;
  limit?: number;
  categoryId?: string;
  status?: ProductStatus;
  sortBy?: string;
  order?: "asc" | "desc";
}
