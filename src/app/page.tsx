import Link from "next/link";
import { Headphones, MapPin, PackageCheck } from "lucide-react";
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

  const marqueeText =
    "PHOENIX BY SAZ ENTERPRISES — PURE HERBAL OILS, 100% ORGANIC VITAMIN HERBS & 33 VINTAGE ART DESIGNS • CASH ON DELIVERY IN PAKISTAN • ";

  return (
    <div className="w-full overflow-x-hidden bg-white text-black">
      {/* 1. Full-Width Animated Monochrome Hero Slider */}
      <HeroSlider />

      {/* 2. Animated Black & White Marquee Ticker */}
      <section
        id="home-marquee"
        className="w-full overflow-hidden border-y border-black bg-black py-4 text-white sm:py-5"
      >
        <div className="animate-marquee">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="whitespace-nowrap px-6 text-xs font-medium tracking-[0.22em] uppercase sm:text-sm"
            >
              {marqueeText}
            </span>
          ))}
        </div>
      </section>

      {/* 3. Vibrant Editorial Categories Grid (Text cleanly below photo — never covers product!) */}
      <section className="w-full border-b border-black/10 bg-white py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <p className="animate-fade-up text-[10px] tracking-[0.24em] text-black/55 uppercase">
              Curated Departments
            </p>
            <h2 className="animate-fade-up-delay-1 font-display mt-2 text-xl text-black sm:text-3xl">
              Shop by Category
            </h2>
          </div>

          <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="animate-fade-in-scale group flex flex-col overflow-hidden border border-black/12 bg-white transition-all duration-500 hover:-translate-y-1.5 hover:border-black hover:shadow-[0_24px_45px_-16px_rgba(0,0,0,0.16)]"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#F7F7F7] p-4 sm:p-5">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col items-center justify-between border-t border-black/10 px-5 py-5 text-center">
                  <h3 className="font-display text-base text-black sm:text-lg">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-black/60">
                      {cat.description}
                    </p>
                  )}
                  <span className="mt-4 inline-block border-b border-black pb-0.5 text-[10px] font-semibold tracking-[0.22em] text-black uppercase transition-all duration-300 group-hover:tracking-[0.28em]">
                    Explore Collection
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Products Section (min-w-0 guarantees zero mobile overflow!) */}
      <section className="w-full border-b border-black/15 bg-[#F5F5F5] py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <p className="text-[10px] tracking-[0.24em] text-black/55 uppercase">
              Signature Edit
            </p>
            <h2 className="font-display mt-2 text-xl text-black sm:text-3xl">
              Featured Collection
            </h2>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border border-black/15 bg-white p-10 text-center">
              <p className="font-display text-base text-black">
                No Featured Products Loaded
              </p>
            </div>
          )}

          <div className="mt-10 text-center sm:mt-12">
            <Link
              href="/shop"
              className="btn-animated inline-block border border-black bg-transparent px-10 py-3.5 text-[11px] font-medium tracking-[0.22em] text-black uppercase transition hover:bg-black hover:text-white"
            >
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Circular Full-Logo Brand Story */}
      <section className="w-full border-b border-black/15 bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex justify-center lg:col-span-5">
            <div className="animate-fade-in-scale flex h-56 w-56 items-center justify-center overflow-hidden rounded-full bg-[#091834] p-7 shadow-xl transition-transform duration-500 hover:scale-105 sm:h-72 sm:w-72 sm:p-9">
              <img
                src="/images/logo.jpg"
                alt="Phoenix by Saz Enterprises"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
          <div className="text-center lg:col-span-7 lg:text-left">
            <p className="text-[10px] tracking-[0.24em] text-black/55 uppercase">
              The Phoenix Standard
            </p>
            <h2 className="font-display mt-3 text-xl text-black sm:text-3xl">
              Quality Products. Trusted Shopping.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-black/75">
              Headquartered in Gujranwala, Punjab, Pakistan,{" "}
              <strong className="text-black">
                Phoenix by Saz Enterprises
              </strong>{" "}
              bridges pure botanical wellness with timeless fine-art heritage.
              Order effortlessly via Cash on Delivery across Pakistan or
              worldwide via Bank Transfer, Easypaisa, and JazzCash.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3.5 lg:justify-start">
              <Link
                href="/about"
                className="btn-animated bg-black px-8 py-3.5 text-[11px] font-medium tracking-[0.2em] text-white uppercase transition hover:bg-neutral-800"
              >
                Our Story
              </Link>
              <Link
                href="/contact"
                className="border border-black px-8 py-3.5 text-[11px] font-medium tracking-[0.2em] text-black uppercase transition hover:bg-black hover:text-white"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Minimal 3-Column Trust Bar */}
      <section className="w-full bg-[#F5F5F5] py-12 sm:py-14">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 text-center sm:grid-cols-3 sm:gap-10">
          <div className="flex flex-col items-center transition-transform duration-300 hover:-translate-y-1">
            <PackageCheck className="h-8 w-8 text-black" strokeWidth={1.25} />
            <p className="mt-3.5 text-[11px] font-semibold tracking-[0.2em] text-black uppercase">
              Order Tracking
            </p>
            <p className="mt-1 text-xs text-black/60">
              Track nationwide &amp; global parcels
            </p>
          </div>
          <div className="flex flex-col items-center transition-transform duration-300 hover:-translate-y-1">
            <MapPin className="h-8 w-8 text-black" strokeWidth={1.25} />
            <p className="mt-3.5 text-[11px] font-semibold tracking-[0.2em] text-black uppercase">
              Gujranwala HQ
            </p>
            <p className="mt-1 text-xs text-black/60">
              COD Pakistan • Worldwide Shipping
            </p>
          </div>
          <div className="flex flex-col items-center transition-transform duration-300 hover:-translate-y-1">
            <Headphones className="h-8 w-8 text-black" strokeWidth={1.25} />
            <p className="mt-3.5 text-[11px] font-semibold tracking-[0.2em] text-black uppercase">
              Support 24/7
            </p>
            <p className="mt-1 text-xs text-black/60">
              info@sazenterprises.com
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
