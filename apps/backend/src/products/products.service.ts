// Contains all the database logic for products.
// The controller calls these methods — the service is the only place that touches the DB.

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto) {
    const {
      search,
      page = 1,
      limit = 10,
      categoryId,
      status,
      sortBy = 'createdAt',
      order = 'desc',
    } = query;

    // Calculate how many records to skip for the current page
    const skip = (page - 1) * limit;

    // Build the WHERE clause dynamically — only add a condition if the filter was provided
    const where: Prisma.ProductWhereInput = {
      ...(search && {
        name: { contains: search, mode: 'insensitive' }, // case-insensitive search
      }),
      ...(categoryId && { categoryId }),
      ...(status && { status }),
    };

    // Whitelist allowed sort fields to prevent arbitrary column injection
    const validSortFields = ['soldCount', 'createdAt', 'price', 'name', 'stock'];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

    // Run the data fetch and total count in parallel to save time
    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [orderByField]: order },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          tags: { include: { tag: true } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: true } },
      },
    });

    // Throw a 404 if no product matches the given ID
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return product;
  }

  async create(createProductDto: CreateProductDto) {
    // Pull out the relational fields that need special handling before spreading the rest
    const { tags, categoryId, startDate, endDate, images, imageUrl, ...data } = createProductDto;

    const tagConnections = await this.resolveTagConnections(tags);

    // Use imageUrl if provided, otherwise fall back to the first image in the array
    const primaryImageUrl = imageUrl || (images && images.length > 0 ? images[0] : undefined);

    return this.prisma.product.create({
      data: {
        ...data,
        imageUrl: primaryImageUrl,
        images: images || (primaryImageUrl ? [primaryImageUrl] : []),
        startDate: startDate ? new Date(startDate) : undefined, // Convert date string to Date object
        endDate: endDate ? new Date(endDate) : undefined,
        ...(categoryId && { category: { connect: { id: categoryId } } }), // Link to existing Category
        ...(tagConnections.length > 0 && {
          tags: { create: tagConnections }, // Create ProductTag join records
        }),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: true } },
      },
    });
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    await this.findOne(id); // Throws 404 early if the product doesn't exist
    const { tags, categoryId, startDate, endDate, images, imageUrl, ...data } = updateProductDto;

    if (tags !== undefined) {
      // Delete all existing tag links first, then recreate with the new set
      await this.prisma.productTag.deleteMany({ where: { productId: id } });
      const tagConnections = await this.resolveTagConnections(tags);
      if (tagConnections.length > 0) {
        await this.prisma.productTag.createMany({
          data: tagConnections.map((tc) => ({ productId: id, tagId: tc.tag.connect!.id! })),
        });
      }
    }

    // Determine the primary image: explicit imageUrl takes priority, otherwise use first from array
    const primaryImageUrl =
      imageUrl !== undefined
        ? imageUrl
        : images && images.length > 0
        ? images[0]
        : undefined;

    return this.prisma.product.update({
      where: { id },
      data: {
        ...data,
        ...(primaryImageUrl !== undefined && { imageUrl: primaryImageUrl }),
        ...(images !== undefined && { images }),
        ...(startDate !== undefined && {
          startDate: startDate ? new Date(startDate) : null, // null clears the date
        }),
        ...(endDate !== undefined && {
          endDate: endDate ? new Date(endDate) : null,
        }),
        ...(categoryId !== undefined && {
          // If categoryId is an empty string, disconnect the category; otherwise connect the new one
          category: categoryId ? { connect: { id: categoryId } } : { disconnect: true },
        }),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Throws 404 if not found before attempting delete
    return this.prisma.product.delete({ where: { id } });
  }

  // Looks up each tag by name; creates it in the Tag table if it doesn't exist yet.
  // Returns the connection objects that Prisma uses to link a tag to a product.
  private async resolveTagConnections(tags?: string[]) {
    if (!tags || tags.length === 0) return [];

    const connections = [];
    for (const tagName of tags) {
      const trimmed = tagName.trim();
      if (!trimmed) continue;

      // upsert = insert if not found, skip update if already exists
      const tag = await this.prisma.tag.upsert({
        where: { name: trimmed },
        create: { name: trimmed },
        update: {},
      });

      connections.push({ tag: { connect: { id: tag.id } } });
    }
    return connections;
  }
}
