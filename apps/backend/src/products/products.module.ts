// Bundles the controller and service together so NestJS knows they belong to the products feature.
// NestJS uses modules to organize the app — you must register every controller and provider here.

import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService], // providers are classes that can be injected (like services)
})
export class ProductsModule {}
