import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Leaf,
  CreditCard,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/products/ProductCard";
import { HeroSlider } from "@/components/home/HeroSlider";

export const revalidate = 60;

export default async function HomePage() {
  let categories: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    image: string;
  }[] = [];

  let featuredProducts: {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    image: string;
    gallery: string[];
    badge: string | null;
    category: { name: string; slug: string };
    avgRating: number;
    reviewCount: number;
  }[] = [];

  try {
    const [cats, rawProducts] = await Promise.all([
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        take: 6,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          image: true,
        },
      }),
      prisma.product.findMany({
        where: { active: true, featured: true },
        orderBy: { createdAt: "asc" },
        take: 6,
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          price: true,
          compareAtPrice: true,
          stock: true,
          image: true,
          gallery: true,
          badge: true,
          category: { select: { name: true, slug: true } },
          reviews: { select: { rating: true } },
        },
      }),
    ]);

    categories = cats;
    featuredProducts = rawProducts.map((p) => {
      const reviewCount = p.reviews.length;
      const avgRating =
        reviewCount > 0
          ? Number(
              (
                p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
              ).toFixed(1)
            )
          : 5.0;
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        shortDescription: p.shortDescription,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        stock: p.stock,
        image: p.image,
        gallery: p.gallery,
        badge: p.badge,
        category: p.category,
        avgRating,
        reviewCount,
      };
    });
  } catch {
    // Graceful fallback if DB is unavailable
  }

  return (
    <div>
      {/* Full-Width Animated Hero Slider */}
      <HeroSlider />

      {/* Light Trust Strip */}
      <section className="border-y border-cream-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream-100 text-gold-600">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950">100% Authentic</p>
              <p className="text-xs text-navy-700/75">Pure organic &amp; curated</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream-100 text-gold-600">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950">Fast Delivery</p>
             
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream-100 text-gold-600">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950">Verified Payments</p>
              <p className="text-xs text-navy-700/75">Bank, Easypaisa, JazzCash, COD</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream-100 text-gold-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950">Trusted Worldwide</p>
              <p className="text-xs text-navy-700/75">Global Bank Transfer orders</p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Curated Departments
            </span>
            <h2 className="font-display mt-1 text-3xl font-bold text-navy-950 sm:text-4xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition hover:text-gold-600"
          >
            <span>View All Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-xs transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/70 hover:shadow-[0_20px_40px_-15px_rgba(30,41,59,0.1)]"
            >
              <div className="aspect-square overflow-hidden bg-[#F8F5EE] p-3">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full rounded-2xl object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 text-center">
                <h3 className="font-display text-xl font-bold text-navy-950 transition-colors group-hover:text-gold-600">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-navy-700/80 line-clamp-2">
                    {cat.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-t border-cream-200 bg-cream-100/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                Customer Favorites
              </span>
              <h2 className="font-display mt-1 text-3xl font-bold text-navy-950 sm:text-4xl">
                Featured Products
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition hover:text-gold-600"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-cream-200 bg-white p-10 text-center">
              <p className="font-display text-xl font-bold text-navy-950">
                No featured products loaded yet
              </p>
              <p className="mt-2 text-sm text-navy-700">
                Run <code>npm run db:push &amp;&amp; npm run db:seed</code> to populate your catalog.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Light Editorial Brand Story */}
      <section className="border-t border-cream-200 bg-white py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex justify-center lg:col-span-4">
            <div className="h-64 w-56 overflow-hidden rounded-3xl bg-[#0B1D42] p-2 shadow-xl transition-transform duration-500 hover:scale-105">
              <img
                src="/images/logo.jpg"
                alt="Phoenix by Saz Enterprises"
                className="h-full w-full rounded-2xl object-contain"
              />
            </div>
          </div>
          <div className="lg:col-span-8">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              The Phoenix Standard
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-navy-950 sm:text-4xl">
              Quality Products. Trusted Shopping.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-navy-700 sm:text-base">
              Headquartered in Gujranwala, Punjab, Pakistan,{" "}
              <strong className="text-navy-950">
                Saz Enterprises by Phoenix
              </strong>{" "}
              bridges pure botanical wellness with timeless artistic heritage.
              Pay seamlessly via{" "}
              <strong>Cash on Delivery, Easypaisa, JazzCash, or Bank Transfer</strong>{" "}
              with receipt verification and dedicated WhatsApp support.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="rounded-full bg-navy-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gold-600"
              >
                Read Our Story
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-cream-200 bg-cream-50 px-6 py-3 text-sm font-semibold text-navy-900 transition hover:border-gold-400"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
