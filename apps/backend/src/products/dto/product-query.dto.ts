// Defines the query parameters accepted by GET /products.
// These come from the URL as strings (e.g. ?page=2&search=iphone),
// so @Type(() => Number) is needed to convert them to actual numbers before validation.

import { ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class ProductQueryDto {
  @ApiPropertyOptional({ example: 'iPhone' })
  @IsOptional()
  @IsString()
  search?: string; // Filters products where name contains this text (case-insensitive)

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1; // Default is page 1 if not provided

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10; // How many products to return per page

  @ApiPropertyOptional({ example: 'clxyz123' })
  @IsOptional()
  @IsString()
  categoryId?: string; // Filter by a specific category

  @ApiPropertyOptional({ enum: ProductStatus })
  @IsOptional()
  @IsEnum(ProductStatus) // Only 'DRAFT' or 'PUBLISHED' are valid
  status?: ProductStatus;

  @ApiPropertyOptional({ example: 'soldCount', enum: ['soldCount', 'createdAt', 'price', 'name', 'stock'] })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt'; // The field to sort by — defaults to newest first

  @ApiPropertyOptional({ example: 'desc', enum: ['asc', 'desc'] })
  @IsOptional()
  @IsString()
  order?: 'asc' | 'desc' = 'desc';
}
