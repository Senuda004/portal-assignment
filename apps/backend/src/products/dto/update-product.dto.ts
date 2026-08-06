// UpdateProductDto inherits all fields from CreateProductDto but makes every field optional.
// This way the frontend can send only the fields it wants to change (PATCH behavior).
// PartialType also carries over the Swagger docs and class-validator decorators automatically.

import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto extends PartialType(CreateProductDto) {}
