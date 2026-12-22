import "dotenv/config";
import { PaymentMethod, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("Seeding Saz Enterprises by Phoenix database...");

  // 1. Seed Admin & Demo Customer
  const adminPassword = await bcrypt.hash("Admin@Saz2026!", 12);
  const customerPassword = await bcrypt.hash("Customer@2026", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@sazenterprises.pk" },
    update: {},
    create: {
      name: "Saz Admin (Phoenix)",
      email: "admin@sazenterprises.pk",
      passwordHash: adminPassword,
      phone: "+92 332 5148507",
      city: "Gujranwala",
      address: "Saz Enterprises HQ, Gujranwala, Punjab, Pakistan",
      role: Role.ADMIN,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@sazenterprises.pk" },
    update: {},
    create: {
      name: "Ayesha Khan",
      email: "customer@sazenterprises.pk",
      passwordHash: customerPassword,
      phone: "+92 300 1234567",
      city: "Lahore",
      address: "House 42, Block C, Gulberg III, Lahore",
      role: Role.CUSTOMER,
    },
  });

  // 2. Seed Categories with real product imagery
  const oilsCategory = await prisma.category.upsert({
    where: { slug: "oils" },
    update: { image: "/images/products/super-oil-real.jpg" },
    create: {
      name: "Oils",
      slug: "oils",
      description:
        "15 Herbs & Natural Oils therapeutic blend crafted for hair, skin, and soothing body massage.",
      image: "/images/products/super-oil-real.jpg",
      sortOrder: 1,
    },
  });

  const herbsCategory = await prisma.category.upsert({
    where: { slug: "herbs-vitamins" },
    update: { image: "/images/products/vitamin-herbs-front.jpg" },
    create: {
      name: "Herbs & Vitamins",
      slug: "herbs-vitamins",
      description:
        "100% organic natural vitamin herbs — Amla, Tulsi, Ashwagandha, Shatavari, Giloy & Mint.",
      image: "/images/products/vitamin-herbs-front.jpg",
      sortOrder: 2,
    },
  });

  const artCategory = await prisma.category.upsert({
    where: { slug: "vintage-art" },
    update: { image: "/images/products/vintage-bird-painting.jpg" },
    create: {
      name: "Vintage Art",
      slug: "vintage-art",
      description:
        "Curated Vintage & Signature Phoenix fine art paintings crafted to elevate timeless interiors.",
      image: "/images/products/vintage-bird-painting.jpg",
      sortOrder: 3,
    },
  });

  // 3. Seed All Uploaded Products with authentic labels, descriptions & prices
  const products = [
    {
      name: "Super Oil, All in One (200 ml)",
      slug: "super-oil-all-in-one",
      shortDescription:
        "Herbal Oil Blend with 15 Herbs & Natural Oils for Hair, Skin & Soothing Massage (200 ml).",
      description:
        "Formulated by Saz Enterprises (Phoenix) in Gujranwala, Super Oil All in One combines 15 pure botanical extracts & cold-pressed oils: Amla Oil, Coconut Oil, Menthol, Almond Oil, Olive Oil, Chambeli Oil, Sarson Oil, Lavender Oil, Peppermint Oil, Ginger Oil, Sandalwood Oil, Ylang Ylang Oil, Camphor Oil, Tulsi Oil, and Amaltas Oil. Shake well and massage a small amount into hair, scalp, or skin. Leave on for 1–2 hours or overnight for deep nourishment.",
      price: 2450,
      compareAtPrice: 3200,
      sku: "SAZ-OIL-001",
      stock: 50,
      image: "/images/products/super-oil-real.jpg",
      gallery: [
        "/images/products/super-oil-real.jpg",
        "/images/products/hero-oil.jpg",
      ],
      featured: true,
      active: true,
      badge: "Bestseller • 200ml",
      highlights: [
        "15 Herbs & Natural Oils (Amla, Coconut, Almond, Olive, Tulsi & more)",
        "Triple-Action Formula: Hair Growth, Skin Glow & Relaxing Massage",
        "100% Free from Mineral Oils & Synthetic Fillers",
        "200 ml Sealed Bottle — Marketed by Saz Enterprises (Phoenix)",
      ],
      categoryId: oilsCategory.id,
    },
    {
      name: "100% Organic Natural Vitamin Herbs",
      slug: "100-organic-natural-vitamin-herbs",
      shortDescription:
        "Nature's Goodness for a Healthier Life — Organic blend of Amla, Tulsi, Ashwagandha, Shatavari, Giloy & Mint.",
      description:
        "A premium 100% organic blend of natural herbs rich in essential vitamins, minerals, and antioxidants to support immunity, energy, digestion, healthy skin & hair, and overall well-being. Ingredients: Amla, Tulsi, Ashwagandha, Shatavari, Giloy, Mint, and complementary natural herbs. How to use: Take 1–2 tsp powder, mix in a glass of water or juice, and consume 1–2 times daily.",
      price: 1950,
      compareAtPrice: 2500,
      sku: "SAZ-HRB-001",
      stock: 60,
      image: "/images/products/vitamin-herbs-front.jpg",
      gallery: [
        "/images/products/vitamin-herbs-front.jpg",
        "/images/products/vitamin-herbs-pack.jpg",
      ],
      featured: true,
      active: true,
      badge: "100% Organic",
      highlights: [
        "Boosts Immunity, Energy & Daily Stamina",
        "Supports Digestive Health, Skin & Hair Vitality",
        "Pure Ingredients: Amla, Tulsi, Ashwagandha, Shatavari, Giloy & Mint",
        "Resealable Freshness Pouch by Phoenix",
      ],
      categoryId: herbsCategory.id,
    },
    {
      name: "Vintage Botanical & River Landscape Painting",
      slug: "vintage-paintings",
      shortDescription:
        "Classic botanical rose & songbird overlooking a serene mountain river valley — by Phoenix.",
      description:
        "An heirloom-style vintage botanical and pastoral river landscape painting by Phoenix. Featuring delicate blush roses, a perched European goldfinch, a stone arched bridge, and tranquil waters beneath misty peaks. Printed & finished on archival museum-grade stock with an ornate vintage border for living rooms, lounges, and boutique spaces.",
      price: 14500,
      compareAtPrice: 18500,
      sku: "SAZ-ART-001",
      stock: 12,
      image: "/images/products/vintage-bird-painting.jpg",
      gallery: ["/images/products/vintage-bird-painting.jpg"],
      featured: true,
      active: true,
      badge: "Vintage Edition",
      highlights: [
        "Archival Museum-Grade Fine Art Finish",
        "Signature Vintage Border & 'by Phoenix' Seal",
        "Dimensions: 24 x 30 inches",
        "Protected Worldwide Crate Packaging",
      ],
      categoryId: artCategory.id,
    },
    {
      name: "Phoenix Rising Over Sunset Desert Painting",
      slug: "phoenix-sunset-desert-painting",
      shortDescription:
        "Radiant golden-crimson Phoenix soaring above sunlit desert dunes and saguaro silhouettes.",
      description:
        "A commanding signature fine art piece by Phoenix capturing the mythic firebird ascending through amber sunset clouds over dramatic desert ridges. Rich oil-texture depth and warm gilded tones make it a striking centerpiece for executive offices and modern heritage homes.",
      price: 16500,
      compareAtPrice: 21000,
      sku: "SAZ-ART-002",
      stock: 10,
      image: "/images/products/phoenix-desert-painting.jpg",
      gallery: ["/images/products/phoenix-desert-painting.jpg"],
      featured: true,
      active: true,
      badge: "Signature Art",
      highlights: [
        "Rich Oil-Style Textured Canvas Finish",
        "Signed 'by Phoenix' Collector Series",
        "Dimensions: 24 x 32 inches",
      ],
      categoryId: artCategory.id,
    },
    {
      name: "Moonlit Alpine Phoenix Fine Art Painting",
      slug: "moonlit-alpine-phoenix-painting",
      shortDescription:
        "Luminous fiery Phoenix ascending over misty indigo pine mountains under a glowing full moon.",
      description:
        "A dramatic contrast of blazing ember wings against serene midnight-blue alpine peaks, waterfalls, and starlit mist. Designed by Phoenix to inspire resilience, elegance, and visual depth in contemporary interiors.",
      price: 15800,
      compareAtPrice: 19500,
      sku: "SAZ-ART-003",
      stock: 10,
      image: "/images/products/phoenix-moon-painting.jpg",
      gallery: ["/images/products/phoenix-moon-painting.jpg"],
      featured: true,
      active: true,
      badge: "Limited Series",
      highlights: [
        "Vibrant Archival Pigment & Canvas Texture",
        "Signed 'by Phoenix' Collector Edition",
        "Dimensions: 24 x 32 inches",
      ],
      categoryId: artCategory.id,
    },
    {
      name: "Autumn Lake Phoenix Heritage Painting",
      slug: "autumn-lake-phoenix-painting",
      shortDescription:
        "Golden autumn foliage and tranquil reflective lake beneath the ascending Phoenix.",
      description:
        "Warm russet maple leaves, a lone wooden boat on shimmering amber waters, and a majestic Phoenix gliding across the horizon. A timeless fine-art statement piece by Phoenix.",
      price: 15500,
      compareAtPrice: 19000,
      sku: "SAZ-ART-004",
      stock: 10,
      image: "/images/products/phoenix-lake-painting.jpg",
      gallery: ["/images/products/phoenix-lake-painting.jpg"],
      featured: true,
      active: true,
      badge: "Collector's Piece",
      highlights: [
        "Museum-Grade Archival Canvas",
        "Signed 'by Phoenix' Heritage Collection",
        "Dimensions: 24 x 32 inches",
      ],
      categoryId: artCategory.id,
    },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        shortDescription: prod.shortDescription,
        description: prod.description,
        price: prod.price,
        compareAtPrice: prod.compareAtPrice,
        image: prod.image,
        gallery: prod.gallery,
        featured: prod.featured,
        badge: prod.badge,
        highlights: prod.highlights,
        categoryId: prod.categoryId,
      },
      create: prod,
    });
  }

  // Remove old placeholder slugs if they have no orders
  const oldSlugs = [
    "royal-botanical-scalp-elixir",
    "himalayan-moringa-turmeric-pack",
    "golden-meadow-heritage-canvas",
  ];
  for (const slug of oldSlugs) {
    const oldProd = await prisma.product.findUnique({ where: { slug } });
    if (oldProd) {
      const orderCount = await prisma.orderItem.count({
        where: { productId: oldProd.id },
      });
      if (orderCount === 0) {
        await prisma.product.delete({ where: { id: oldProd.id } });
      }
    }
  }

  // 4. Seed Reviews for the signature products
  const superOil = await prisma.product.findUnique({
    where: { slug: "super-oil-all-in-one" },
  });
  const vitaminHerbs = await prisma.product.findUnique({
    where: { slug: "100-organic-natural-vitamin-herbs" },
  });

  if (superOil) {
    const existingReview = await prisma.review.findFirst({
      where: { productId: superOil.id, userId: customer.id },
    });
    if (!existingReview) {
      await prisma.review.create({
        data: {
          productId: superOil.id,
          userId: customer.id,
          rating: 5,
          title: "Truly all-in-one & super pure!",
          comment:
            "I ordered Super Oil to Lahore via Cash on Delivery. The packaging is luxurious and my hair fall reduced noticeably within 3 weeks.",
        },
      });
    }
  }

  if (vitaminHerbs) {
    const existingReview = await prisma.review.findFirst({
      where: { productId: vitaminHerbs.id, userId: customer.id },
    });
    if (!existingReview) {
      await prisma.review.create({
        data: {
          productId: vitaminHerbs.id,
          userId: customer.id,
          rating: 5,
          title: "Fresh aroma and authentic organic quality",
          comment:
            "You can immediately smell how fresh and pure these herbs are. Great customer service on WhatsApp too!",
        },
      });
    }
  }

  // 5. Seed Dynamic Payment Methods (Bank Transfer, Easypaisa, JazzCash, COD)
  const paymentConfigs = [
    {
      method: PaymentMethod.BANK_TRANSFER,
      label: "Bank Transfer (Pakistan & Worldwide)",
      enabled: true,
      bankName: "Meezan Bank Limited",
      accountTitle: "Saz Enterprises by Phoenix",
      accountNumber: "0104-0105892341",
      iban: "PK42MEZN0001040105892341",
      instructions:
        "Transfer the exact order total to our Meezan Bank account, enter your Transaction Reference / FT Number, and upload a screenshot of your receipt.",
    },
    {
      method: PaymentMethod.EASYPAISA,
      label: "Easypaisa Mobile Wallet",
      enabled: true,
      bankName: "Easypaisa",
      accountTitle: "Saz Enterprises",
      accountNumber: "0332-5148507",
      iban: "",
      instructions:
        "Send the exact amount via Easypaisa App to 0332-5148507, enter your TID, and upload the payment screenshot.",
    },
    {
      method: PaymentMethod.JAZZCASH,
      label: "JazzCash Mobile Wallet",
      enabled: true,
      bankName: "JazzCash",
      accountTitle: "Saz Enterprises",
      accountNumber: "0332-5148507",
      iban: "",
      instructions:
        "Send the exact amount via JazzCash App (*786#) to 0332-5148507, enter your TID, and upload the payment screenshot.",
    },
    {
      method: PaymentMethod.COD,
      label: "Cash on Delivery (Pakistan Only)",
      enabled: true,
      bankName: "",
      accountTitle: "",
      accountNumber: "",
      iban: "",
      instructions:
        "Pay in cash at your doorstep when your parcel arrives anywhere in Pakistan. Free delivery on orders above PKR 5,000.",
    },
  ];

  for (const cfg of paymentConfigs) {
    await prisma.paymentConfig.upsert({
      where: { method: cfg.method },
      update: {},
      create: cfg,
    });
  }

  console.log("Seeding complete! Admin:", admin.email);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
