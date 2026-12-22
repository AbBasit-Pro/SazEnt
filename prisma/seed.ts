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

  // 2. Seed Categories (matching the Saz Enterprises template with real Unsplash photography)
  const oilsCategory = await prisma.category.upsert({
    where: { slug: "oils" },
    update: { image: "/images/products/super-oil.jpg" },
    create: {
      name: "Oils",
      slug: "oils",
      description:
        "Cold-pressed, multi-purpose botanical and therapeutic oils crafted for holistic wellness.",
      image: "/images/products/super-oil.jpg",
      sortOrder: 1,
    },
  });

  const herbsCategory = await prisma.category.upsert({
    where: { slug: "herbs-vitamins" },
    update: { image: "/images/products/vitamin-herbs.jpg" },
    create: {
      name: "Herbs & Vitamins",
      slug: "herbs-vitamins",
      description:
        "100% organic, lab-tested natural vitamin herbs and daily vitality blends.",
      image: "/images/products/vitamin-herbs.jpg",
      sortOrder: 2,
    },
  });

  const artCategory = await prisma.category.upsert({
    where: { slug: "vintage-art" },
    update: { image: "/images/products/vintage-painting.jpg" },
    create: {
      name: "Vintage Art",
      slug: "vintage-art",
      description:
        "Curated museum-style vintage landscape paintings in antique gold frames.",
      image: "/images/products/vintage-painting.jpg",
      sortOrder: 3,
    },
  });

  // 3. Seed Products (exact 3 signature products + complementary items)
  const products = [
    {
      name: "Super Oil, All in One",
      slug: "super-oil-all-in-one",
      shortDescription:
        "Our signature cold-pressed botanical elixir for hair nourishment, skin radiance, and joint comfort.",
      description:
        "Formulated with a proprietary blend of cold-pressed black seed, moringa, rosemary, almond, and pure olive extracts, Super Oil All in One delivers deep nourishment from root to tip. Free from mineral oils, parabens, and synthetic fragrances. Suitable for daily hair massage, glowing skin hydration, and soothing muscle/joint care.",
      price: 2450,
      compareAtPrice: 3200,
      sku: "SAZ-OIL-001",
      stock: 45,
      image: "/images/products/super-oil.jpg",
      gallery: ["/images/products/super-oil.jpg", "/images/products/hero-oil.jpg"],
      featured: true,
      active: true,
      badge: "Bestseller",
      highlights: [
        "100% Cold-Pressed Botanical Formula",
        "Zero Mineral Oil, Parabens, or Silicones",
        "Supports Hair Strength, Skin Glow & Joint Relief",
        "Amber UV-Protected Glass Dropper (100ml)",
      ],
      categoryId: oilsCategory.id,
    },
    {
      name: "100% Organic Natural Vitamin Herbs",
      slug: "100-organic-natural-vitamin-herbs",
      shortDescription:
        "Pure sun-dried organic moringa, ashwagandha, turmeric, and hibiscus vitamin-rich herbal blend.",
      description:
        "Harvested from certified organic farms and gently shade-dried to preserve bio-available vitamins A, C, E, iron, and antioxidants. Ideal for daily herbal infusions, immunity support, natural energy, and holistic vitality without synthetic fillers.",
      price: 1950,
      compareAtPrice: 2500,
      sku: "SAZ-HRB-001",
      stock: 60,
      image: "/images/products/vitamin-herbs.jpg",
      gallery: ["/images/products/vitamin-herbs.jpg", "/images/products/moringa-herbs.jpg"],
      featured: true,
      active: true,
      badge: "100% Organic",
      highlights: [
        "Certified Organic & Chemical-Free",
        "Rich in Natural Vitamins A, C, E & Minerals",
        "Supports Immunity, Digestion & Natural Energy",
        "Sealed Freshness Pack (250g)",
      ],
      categoryId: herbsCategory.id,
    },
    {
      name: "Vintage Paintings",
      slug: "vintage-paintings",
      shortDescription:
        "Timeless hand-finished vintage landscape oil painting presented in an ornate antique gold frame.",
      description:
        "Bring classic European & heritage gallery charm into your living space. Each Vintage Painting features rich textured brushwork on archival canvas, framed in a handcrafted antique-gold wooden frame. Ready to hang for living rooms, executive offices, and curated interiors.",
      price: 14500,
      compareAtPrice: 18500,
      sku: "SAZ-ART-001",
      stock: 12,
      image: "/images/products/vintage-painting.jpg",
      gallery: ["/images/products/vintage-painting.jpg", "/images/products/meadow-painting.jpg"],
      featured: true,
      active: true,
      badge: "Collector's Piece",
      highlights: [
        "Archival Canvas with Textured Oil Finish",
        "Handcrafted Ornate Antique Gold Frame",
        "Dimensions: 24 x 30 inches (Ready to Hang)",
        "Secure Wooden Crate Packaging Worldwide",
      ],
      categoryId: artCategory.id,
    },
    {
      name: "Royal Botanical Scalp & Beard Elixir",
      slug: "royal-botanical-scalp-elixir",
      shortDescription:
        "Concentrated rosemary, argan, and cedarwood oil blend for thicker, healthier hair growth.",
      description:
        "A lightweight, fast-absorbing herbal infusion crafted to stimulate follicles, reduce dryness, and leave hair naturally lustrous.",
      price: 1850,
      compareAtPrice: 2300,
      sku: "SAZ-OIL-002",
      stock: 30,
      image: "/images/products/scalp-oil.jpg",
      gallery: ["/images/products/scalp-oil.jpg", "/images/products/super-oil.jpg"],
      featured: false,
      active: true,
      badge: "New Arrival",
      highlights: [
        "Rosemary & Moroccan Argan Blend",
        "Non-Greasy Fast Absorption",
        "50ml Amber Glass Dropper",
      ],
      categoryId: oilsCategory.id,
    },
    {
      name: "Himalayan Moringa & Turmeric Immunity Pack",
      slug: "himalayan-moringa-turmeric-pack",
      shortDescription:
        "Dual-herb wellness pack combining pure moringa leaf powder and golden curcumin turmeric.",
      description:
        "Sourced directly from pristine foothills to support daily anti-inflammatory wellness, metabolism, and natural vitality.",
      price: 1650,
      compareAtPrice: null,
      sku: "SAZ-HRB-002",
      stock: 40,
      image: "/images/products/moringa-herbs.jpg",
      gallery: ["/images/products/moringa-herbs.jpg"],
      featured: false,
      active: true,
      badge: "Pure Harvest",
      highlights: [
        "100% Single-Origin Herbs",
        "No Preservatives or Artificial Colors",
        "200g Resealable Pouch",
      ],
      categoryId: herbsCategory.id,
    },
    {
      name: "Golden Meadow Heritage Framed Canvas",
      slug: "golden-meadow-heritage-canvas",
      shortDescription:
        "Warm pastoral oil-style canvas artwork in a brushed bronze-gold museum frame.",
      description:
        "Inspired by 19th-century pastoral landscapes, adding warmth, depth, and sophistication to modern or traditional interiors.",
      price: 12800,
      compareAtPrice: 15500,
      sku: "SAZ-ART-002",
      stock: 8,
      image: "/images/products/meadow-painting.jpg",
      gallery: ["/images/products/meadow-painting.jpg"],
      featured: false,
      active: true,
      badge: "Limited Edition",
      highlights: [
        "Museum-Grade Canvas Print & Brushwork",
        "Solid Wood Antique Frame",
        "Dimensions: 20 x 24 inches",
      ],
      categoryId: artCategory.id,
    },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        image: prod.image,
        gallery: prod.gallery,
      },
      create: prod,
    });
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
        "Transfer the exact order total to our Meezan Bank account and enter your Transaction Reference / FT Number below. Worldwide customers may use SWIFT/IBAN.",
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
        "Send the exact amount via Easypaisa App or retailer to 0332-5148507 and enter your 11-digit Easypaisa Transaction ID (TID) below.",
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
        "Send the exact amount via JazzCash App (*786#) to 0332-5148507 and enter your JazzCash Transaction ID (TID) below.",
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
