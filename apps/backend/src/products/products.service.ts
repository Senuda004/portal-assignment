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

    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      ...(search && {
        name: { contains: search, mode: 'insensitive' },
      }),
      ...(categoryId && { categoryId }),
      ...(status && { status }),
    };

    const validSortFields = ['soldCount', 'createdAt', 'price', 'name', 'stock'];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';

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

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return product;
  }

  async create(createProductDto: CreateProductDto) {
    const {
      tags,
      categoryId,
      startDate,
      endDate,
      images,
      imageUrl,
      price,
      comparePrice,
      stock,
      isUnlimited,
      ...data
    } = createProductDto;

    // Resolve or create tags
    const tagConnections = await this.resolveTagConnections(tags);

    const primaryImageUrl = imageUrl || (images && images.length > 0 ? images[0] : undefined);
    const resolvedImages = images && images.length > 0 ? images : (primaryImageUrl ? [primaryImageUrl] : []);

    const createData: Prisma.ProductCreateInput = {
      name: data.name,
      description: data.description,
      price: price,
      comparePrice: comparePrice,
      sku: data.sku,
      stock: stock ?? 0,
      isUnlimited: isUnlimited ?? false,
      stockStatus: data.stockStatus ?? 'in_stock',
      taxIncluded: data.taxIncluded ?? true,
      featured: data.featured ?? false,
      color: data.color,
      status: data.status,
      imageUrl: primaryImageUrl,
      images: resolvedImages,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      ...(categoryId && { category: { connect: { id: categoryId } } }),
      ...(tagConnections.length > 0 && {
        tags: { create: tagConnections },
      }),
    };

    return this.prisma.product.create({
      data: createData,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: true } },
      },
    });
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    await this.findOne(id);
    const {
      tags,
      categoryId,
      startDate,
      endDate,
      images,
      imageUrl,
      price,
      comparePrice,
      stock,
      isUnlimited,
      ...data
    } = updateProductDto;

    // Handle tags update
    if (tags !== undefined) {
      await this.prisma.productTag.deleteMany({ where: { productId: id } });
      const tagConnections = await this.resolveTagConnections(tags);
      if (tagConnections.length > 0) {
        await this.prisma.productTag.createMany({
          data: tagConnections.map((tc) => ({ productId: id, tagId: tc.tag.connect!.id! })),
        });
      }
    }

    const primaryImageUrl =
      imageUrl !== undefined
        ? imageUrl
        : images && images.length > 0
        ? images[0]
        : undefined;

    const updateData: Prisma.ProductUpdateInput = {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(price !== undefined && { price }),
      ...(comparePrice !== undefined && { comparePrice }),
      ...(data.sku !== undefined && { sku: data.sku }),
      ...(stock !== undefined && { stock }),
      ...(isUnlimited !== undefined && { isUnlimited }),
      ...(data.stockStatus !== undefined && { stockStatus: data.stockStatus }),
      ...(data.taxIncluded !== undefined && { taxIncluded: data.taxIncluded }),
      ...(data.featured !== undefined && { featured: data.featured }),
      ...(data.color !== undefined && { color: data.color }),
      ...(data.status !== undefined && { status: data.status }),
      ...(primaryImageUrl !== undefined && { imageUrl: primaryImageUrl }),
      ...(images !== undefined && { images: { set: images } }),
      ...(startDate !== undefined && {
        startDate: startDate ? new Date(startDate) : null,
      }),
      ...(endDate !== undefined && {
        endDate: endDate ? new Date(endDate) : null,
      }),
      ...(categoryId !== undefined && {
        category: categoryId ? { connect: { id: categoryId } } : { disconnect: true },
      }),
    };

    return this.prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tags: { include: { tag: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.product.delete({ where: { id } });
  }

  private async resolveTagConnections(tags?: string[]) {
    if (!tags || tags.length === 0) return [];

    const connections = [];
    for (const tagName of tags) {
      const trimmed = tagName.trim();
      if (!trimmed) continue;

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
