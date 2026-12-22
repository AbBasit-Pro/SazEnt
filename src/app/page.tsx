import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Leaf,
  CreditCard,
  MessageCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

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
    badge: string | null;
    category: { name: string; slug: string };
    avgRating: number;
    reviewCount: number;
  }[] = [];

  try {
    categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      take: 6,
    });

    const rawProducts = await prisma.product.findMany({
      where: { active: true, featured: true },
      orderBy: { createdAt: "asc" },
      take: 6,
      include: {
        category: { select: { name: true, slug: true } },
        reviews: { select: { rating: true } },
      },
    });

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
      {/* Light Luxury Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FDFBF7] via-[#F7F3EB] to-[#FFFFFF]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-emerald-200/20 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-emerald-700/15 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-gold-500" />
                Your Online Store • Saz Enterprises
              </span>

              <h1 className="animate-fade-up-delay-1 font-display mt-5 text-4xl font-bold leading-[1.12] tracking-tight text-navy-950 sm:text-5xl lg:text-6xl">
                Discover Quality.{" "}
                <span className="text-gold-600">Shop with Confidence.</span>
              </h1>

              <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-relaxed text-navy-700 sm:text-lg">
                Explore carefully curated botanical wellness &amp; heritage
                collections — featuring{" "}
                <strong className="text-navy-950">Super Oil, All in One</strong>,{" "}
                <strong className="text-navy-950">
                  100% Organic Natural Vitamin Herbs
                </strong>
                , and timeless{" "}
                <strong className="text-navy-950">Vintage Paintings</strong>.
              </p>

              <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2.5 rounded-full bg-navy-950 px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold-600"
                >
                  <span>Explore Our Collection</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="https://wa.me/923325148507"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-cream-200 bg-white px-6 py-3.5 text-sm font-semibold text-navy-900 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-emerald-50/50"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>

              <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-2.5 text-xs font-medium text-navy-700">
                <span className="rounded-full border border-cream-200 bg-white/80 px-3.5 py-1.5 shadow-2xs">
                  Bank Transfer
                </span>
                <span className="rounded-full border border-cream-200 bg-white/80 px-3.5 py-1.5 shadow-2xs">
                  Easypaisa
                </span>
                <span className="rounded-full border border-cream-200 bg-white/80 px-3.5 py-1.5 shadow-2xs">
                  JazzCash
                </span>
                <span className="rounded-full border border-cream-200 bg-white/80 px-3.5 py-1.5 shadow-2xs">
                  Cash on Delivery
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 animate-fade-up-delay-2">
              <div className="relative overflow-hidden rounded-[2rem] border border-cream-200 bg-white p-2.5 shadow-[0_25px_60px_-15px_rgba(30,41,59,0.14)]">
                <div className="overflow-hidden rounded-[1.5rem]">
                  <img
                    src="/images/products/hero-oil.jpg"
                    alt="Saz Enterprises Botanical Oils & Wellness"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-1000 hover:scale-105"
                  />
                </div>
                <div className="animate-float-slow absolute bottom-6 left-6 right-6 flex items-center justify-between rounded-2xl border border-white/70 bg-white/90 px-5 py-3.5 shadow-lg backdrop-blur-md">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-600">
                      Pure Botanical &amp; Fine Art
                    </p>
                    <p className="font-display text-sm font-bold text-navy-950 sm:text-base">
                      Handcrafted Quality Delivered to Your Door
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    className="shrink-0 rounded-full bg-navy-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-gold-600"
                  >
                    Shop Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
              <p className="text-xs text-navy-700/75">Free COD above PKR 5,000</p>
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
              <div className="aspect-[4/3] overflow-hidden bg-cream-100">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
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
            <div className="h-56 w-56 overflow-hidden rounded-3xl border border-gold-400/50 bg-cream-100 p-2 shadow-xl transition-transform duration-500 hover:scale-105">
              <img
                src="/images/logo.jpg"
                alt="Saz Enterprises Crest"
                className="h-full w-full rounded-2xl object-cover"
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
