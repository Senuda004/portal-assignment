// TypeScript interfaces for every shape of data coming from the backend API.
// Keeping them in one file makes imports cleaner across the frontend.

export type ProductStatus = "DRAFT" | "PUBLISHED";

export interface Category {
  id: string;
  name: string;
  slug: string;              // URL-friendly name (e.g. "smart-phones")
  imageUrl?: string | null;
  _count?: { products: number }; // Included when the API returns product counts
}

export interface Tag {
  id: string;
  name: string;
}

// The join table shape returned when a product includes its tags
export interface ProductTag {
  tag: Tag;
}

// Full product object returned by GET /products and GET /products/:id
export interface Product {
  id: string;
  name: string;
  description?: string | null;
  price: string | number;        // Comes as a string from Prisma Decimal — parse before using in math
  comparePrice?: string | number | null;
  sku?: string | null;
  stock: number;
  isUnlimited?: boolean;         // If true, stock count is ignored — display "Unlimited" instead
  soldCount: number;
  status: ProductStatus;
  imageUrl?: string | null;      // Primary thumbnail
  images?: string[];             // Up to 4 images stored as base64 or URLs
  color?: string | null;
  startDate?: string | null;     // ISO date string
  endDate?: string | null;
  taxIncluded?: boolean;
  stockStatus?: string;          // 'in_stock', 'out_of_stock', or 'pre_order'
  featured?: boolean;
  category?: Category | null;
  categoryId?: string | null;
  tags: ProductTag[];
  createdAt: string;
  updatedAt: string;
}

// Wraps list endpoints that return data + pagination metadata
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Shape of the payload sent when creating a new product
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

// For updates, every field is optional (PATCH — only send what changed)
export interface UpdateProductDto extends Partial<CreateProductDto> {}

// Query params for the product list endpoint
export interface ProductQueryDto {
  search?: string;
  page?: number;
  limit?: number;
  categoryId?: string;
  status?: ProductStatus;
  sortBy?: string;
  order?: "asc" | "desc";
}
