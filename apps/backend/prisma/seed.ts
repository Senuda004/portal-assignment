import { PrismaClient, ProductStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // ─── Admin User ───────────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dealport.com' },
    update: {},
    create: {
      email: 'admin@dealport.com',
      password: hashedPassword,
      name: 'Dealport Admin',
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user:', admin.email);

  // ─── Categories ───────────────────────────────────────────────────────────
  const categories = [
    { name: 'Electronics', slug: 'electronics', imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=100' },
    { name: 'Fashion', slug: 'fashion', imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=100' },
    { name: 'Home & Living', slug: 'home-living', imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100' },
    { name: 'Sports', slug: 'sports', imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=100' },
    { name: 'Beauty', slug: 'beauty', imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=100' },
    { name: 'Books', slug: 'books', imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=100' },
  ];

  const createdCategories: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories[cat.slug] = created.id;
  }
  console.log('✅ Categories seeded:', Object.keys(createdCategories).join(', '));

  // ─── Tags ─────────────────────────────────────────────────────────────────
  const tagNames = ['New Arrival', 'Best Seller', 'Sale', 'Premium', 'Trending'];
  const createdTags: Record<string, string> = {};
  for (const name of tagNames) {
    const tag = await prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    createdTags[name] = tag.id;
  }
  console.log('✅ Tags seeded');

  // ─── Products ─────────────────────────────────────────────────────────────
  const products = [
    {
      name: 'Apple iPhone 13',
      description: 'Latest Apple smartphone with A15 Bionic chip, 6.1-inch Super Retina XDR display.',
      price: 999.00, comparePrice: 1099.00, sku: 'APL-IPH-13', stock: 45, soldCount: 506,
      status: ProductStatus.PUBLISHED, categorySlug: 'electronics',
      imageUrl: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400',
    },
    {
      name: 'Nike Air Jordan',
      description: 'Iconic basketball sneakers with premium leather and Air cushioning.',
      price: 179.99, comparePrice: 220.00, sku: 'NK-AJ-001', stock: 28, soldCount: 266,
      status: ProductStatus.PUBLISHED, categorySlug: 'fashion',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    },
    {
      name: 'Cotton Crew T-Shirt',
      description: 'Premium 100% cotton crew neck t-shirt, available in multiple colors.',
      price: 35.40, comparePrice: 45.00, sku: 'FSH-TSH-001', stock: 120, soldCount: 104,
      status: ProductStatus.PUBLISHED, categorySlug: 'fashion',
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
    },
    {
      name: 'Assorted Cross Bag',
      description: 'Stylish crossbody bag with adjustable strap and multiple compartments.',
      price: 80.00, comparePrice: null, sku: 'FSH-BAG-001', stock: 18, soldCount: 80,
      status: ProductStatus.PUBLISHED, categorySlug: 'fashion',
      imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400',
    },
    {
      name: 'Fur Pom Gloves',
      description: 'Cozy winter gloves with faux fur pom-pom detail.',
      price: 24.99, comparePrice: 35.00, sku: 'FSH-GLV-001', stock: 56, soldCount: 56,
      status: ProductStatus.PUBLISHED, categorySlug: 'fashion',
      imageUrl: 'https://images.unsplash.com/photo-1584736286279-3fcb8b62a16a?w=400',
    },
    {
      name: 'Smart Fitness Tracker',
      description: 'Track steps, heart rate, sleep and calories with this sleek fitness band.',
      price: 39.99, comparePrice: 59.99, sku: 'ELC-FIT-001', stock: 67, soldCount: 145,
      status: ProductStatus.PUBLISHED, categorySlug: 'electronics',
      imageUrl: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400',
    },
    {
      name: 'Leather Wallet',
      description: 'Genuine leather bifold wallet with RFID blocking technology.',
      price: 19.99, comparePrice: 29.99, sku: 'FSH-WLT-001', stock: 90, soldCount: 213,
      status: ProductStatus.PUBLISHED, categorySlug: 'fashion',
      imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400',
    },
    {
      name: 'Electric Hair Trimmer',
      description: 'Professional-grade cordless hair trimmer with self-sharpening blades.',
      price: 34.99, comparePrice: 49.99, sku: 'BTY-TRM-001', stock: 33, soldCount: 98,
      status: ProductStatus.PUBLISHED, categorySlug: 'beauty',
      imageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400',
    },
    {
      name: 'Sony WH-1000XM5 Headphones',
      description: 'Industry-leading noise canceling wireless headphones.',
      price: 349.99, comparePrice: 399.99, sku: 'ELC-SON-001', stock: 22, soldCount: 178,
      status: ProductStatus.PUBLISHED, categorySlug: 'electronics',
      imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400',
    },
    {
      name: 'Yoga Mat Pro',
      description: 'Non-slip premium yoga mat with alignment lines, 6mm thickness.',
      price: 45.00, comparePrice: 65.00, sku: 'SPT-YGA-001', stock: 55, soldCount: 189,
      status: ProductStatus.PUBLISHED, categorySlug: 'sports',
      imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400',
    },
    {
      name: 'Ceramic Coffee Mug Set',
      description: 'Set of 4 handcrafted ceramic mugs, dishwasher safe.',
      price: 29.99, comparePrice: null, sku: 'HOM-MUG-001', stock: 78, soldCount: 132,
      status: ProductStatus.PUBLISHED, categorySlug: 'home-living',
      imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
    },
    {
      name: 'Wireless Charging Pad',
      description: '15W fast wireless charger compatible with all Qi-enabled devices.',
      price: 25.99, comparePrice: 39.99, sku: 'ELC-CHG-001', stock: 0, soldCount: 243,
      status: ProductStatus.PUBLISHED, categorySlug: 'electronics',
      imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400',
    },
    {
      name: 'Running Shoes Air Boost',
      description: 'Lightweight running shoes with responsive cushioning and breathable mesh.',
      price: 119.99, comparePrice: 149.99, sku: 'SPT-RUN-001', stock: 40, soldCount: 161,
      status: ProductStatus.PUBLISHED, categorySlug: 'sports',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    },
    {
      name: 'Minimalist Desk Lamp',
      description: 'LED desk lamp with touch dimmer, USB charging port, and adjustable arm.',
      price: 49.99, comparePrice: 70.00, sku: 'HOM-LMP-001', stock: 37, soldCount: 95,
      status: ProductStatus.DRAFT, categorySlug: 'home-living',
      imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
    },
    {
      name: 'Vitamin C Serum',
      description: 'Brightening vitamin C serum with hyaluronic acid, 30ml.',
      price: 22.99, comparePrice: 35.00, sku: 'BTY-SRM-001', stock: 88, soldCount: 310,
      status: ProductStatus.PUBLISHED, categorySlug: 'beauty',
      imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400',
    },
    {
      name: 'JavaScript: The Good Parts',
      description: 'The definitive guide to writing better JavaScript by Douglas Crockford.',
      price: 18.99, comparePrice: null, sku: 'BKS-JS-001', stock: 60, soldCount: 74,
      status: ProductStatus.DRAFT, categorySlug: 'books',
      imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400',
    },
    {
      name: 'MacBook Pro M3 Case',
      description: 'Slim hardshell case for MacBook Pro 14-inch, matte finish.',
      price: 34.99, comparePrice: 44.99, sku: 'ELC-MBC-001', stock: 51, soldCount: 127,
      status: ProductStatus.PUBLISHED, categorySlug: 'electronics',
      imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
    },
    {
      name: 'Resistance Band Set',
      description: 'Set of 5 latex resistance bands for full-body workout, varying resistance levels.',
      price: 16.99, comparePrice: 24.99, sku: 'SPT-RBS-001', stock: 200, soldCount: 287,
      status: ProductStatus.PUBLISHED, categorySlug: 'sports',
      imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    },
    {
      name: 'Scented Soy Candle',
      description: 'Hand-poured soy wax candle with lavender and vanilla scent, 40hr burn time.',
      price: 14.99, comparePrice: null, sku: 'HOM-CND-001', stock: 110, soldCount: 198,
      status: ProductStatus.PUBLISHED, categorySlug: 'home-living',
      imageUrl: 'https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=400',
    },
    {
      name: 'Portable Bluetooth Speaker',
      description: 'IPX7 waterproof Bluetooth speaker, 360° sound, 24hr battery.',
      price: 79.99, comparePrice: 99.99, sku: 'ELC-SPK-001', stock: 0, soldCount: 342,
      status: ProductStatus.DRAFT, categorySlug: 'electronics',
      imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
    },
  ];

  for (const p of products) {
    const { categorySlug, ...productData } = p;
    await prisma.product.upsert({
      where: { sku: productData.sku! },
      update: {},
      create: {
        ...productData,
        price: productData.price,
        comparePrice: productData.comparePrice ?? undefined,
        categoryId: createdCategories[categorySlug],
      },
    });
  }
  console.log(`✅ ${products.length} products seeded`);

  console.log('🎉 Seed complete!');
  console.log('');
  console.log('Login credentials:');
  console.log('  Email:    admin@dealport.com');
  console.log('  Password: Admin@123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
