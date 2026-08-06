// Defines what data the frontend must send when creating a new product.
// Each property has decorators from class-validator that automatically
// validate the incoming request body before it reaches the service.

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,  // Field is not required — can be left out of the request
  IsPositive,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer'; // Converts string values (from JSON) to the declared type (e.g. "999" → 999)

export class CreateProductDto {
  @ApiProperty({ example: 'Apple iPhone 13' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Latest Apple smartphone...' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 999.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive() // Must be greater than 0
  @Type(() => Number)
  price: number;

  @ApiPropertyOptional({ example: 1099.99 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0) // 0 is allowed; we use Min instead of IsPositive so an empty field doesn't throw an error
  @Type(() => Number)
  comparePrice?: number;

  @ApiPropertyOptional({ example: 'APL-IPH-13' })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stock?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isUnlimited?: boolean; // When true, the product has no stock limit — stored separately from stock count

  @ApiPropertyOptional({ enum: ProductStatus, example: ProductStatus.PUBLISHED })
  @IsOptional()
  @IsEnum(ProductStatus) // Only accepts 'DRAFT' or 'PUBLISHED'
  status?: ProductStatus;

  @ApiPropertyOptional({ example: 'https://example.com/image.jpg' })
  @IsOptional()
  @IsString()
  imageUrl?: string; // Primary image URL (used as thumbnail in the product list)

  @ApiPropertyOptional({ example: ['data:image/png;base64,...'], type: [String] })
  @IsOptional()
  @IsString({ each: true }) // Validates every item in the array is a string
  images?: string[]; // Up to 4 images stored as base64 strings or URLs

  @ApiPropertyOptional({ example: '#86efac' })
  @IsOptional()
  @IsString()
  color?: string; // Hex code or color name selected by the user

  @ApiPropertyOptional({ example: '2026-08-06' })
  @IsOptional()
  @IsString()
  startDate?: string; // Expiration start date — stored as string and converted to Date in the service

  @ApiPropertyOptional({ example: '2026-08-10' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  taxIncluded?: boolean;

  @ApiPropertyOptional({ example: 'in_stock' })
  @IsOptional()
  @IsString()
  stockStatus?: string; // 'in_stock', 'out_of_stock', or 'pre_order'

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  featured?: boolean; // Marks the product to appear in a featured section

  @ApiPropertyOptional({ example: 'clxyz123' })
  @IsOptional()
  @IsString()
  categoryId?: string; // The ID of an existing Category record to link to

  @ApiPropertyOptional({ example: ['New Arrival', 'Best Seller'], type: [String] })
  @IsOptional()
  @IsString({ each: true })
  tags?: string[]; // Tag names — the service will create them if they don't exist yet
}
