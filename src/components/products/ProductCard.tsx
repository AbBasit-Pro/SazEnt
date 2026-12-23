"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingBag,
  Star,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPKR } from "@/lib/format";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  image: string;
  gallery?: string[];
  badge?: string | null;
  category?: { name: string; slug: string };
  avgRating?: number;
  reviewCount?: number;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const images =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];
  const hasMultiple = images.length > 1;
  const [activeIdx, setActiveIdx] = useState(0);

  const currentImage = images[activeIdx] ?? product.image;
  const isWishlisted = wishlistIds.includes(product.id);
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : null;

  const prevImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIdx((i) => (i - 1 + images.length) % images.length);
  };

  const nextImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIdx((i) => (i + 1) % images.length);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl border border-cream-200/90 bg-white shadow-[0_4px_20px_-6px_rgba(30,41,59,0.06)] transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/70 hover:shadow-[0_24px_45px_-12px_rgba(30,41,59,0.12)]">
      {/* Full-Frame Image Container (no cropping!) */}
      <div className="relative aspect-square overflow-hidden bg-[#F8F5EE]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full p-2">
          <img
            src={currentImage}
            alt={product.name}
            className="h-full w-full rounded-2xl object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Subtle Light Badges */}
        <div className="pointer-events-none absolute left-3.5 top-3.5 flex flex-col gap-1.5">
          {product.badge && (
            <span className="rounded-full border border-white/60 bg-white/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-navy-900 shadow-xs backdrop-blur-md">
              {product.badge}
            </span>
          )}
          {discount && (
            <span className="w-fit rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              -{discount}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`absolute right-3.5 top-3.5 rounded-full p-2.5 shadow-sm backdrop-blur-md transition-all duration-300 ${
            isWishlisted
              ? "bg-rose-500 text-white scale-105"
              : "bg-white/95 text-navy-800 hover:bg-white hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Prev / Next Design Switcher Arrows */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={prevImg}
              aria-label="Previous design"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-navy-900 shadow-md transition hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextImg}
              aria-label="Next design"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-navy-900 shadow-md transition hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#0B1D42]/85 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
              Design {activeIdx + 1} / {images.length}
            </span>
          </>
        )}

        {product.stock <= 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/65 backdrop-blur-[2px]">
            <span className="rounded-full border border-cream-200 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-navy-900 shadow-sm">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Inline Scrollable Design Switcher Strip */}
      {hasMultiple && (
        <div className="flex gap-1.5 overflow-x-auto border-b border-cream-200/70 bg-white px-4 py-2.5">
          {images.map((img, idx) => (
            <button
              key={`${product.id}-thumb-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              title={`Design ${idx + 1}`}
              className={`h-11 w-11 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                activeIdx === idx
                  ? "border-[#0B1D42] scale-105 shadow-sm"
                  : "border-cream-200 opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt={`Design ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-wider text-gold-600">
            {product.category?.name ?? "Collection"}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-navy-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.avgRating ?? 5.0}
            {product.reviewCount ? ` (${product.reviewCount})` : ""}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="font-display mt-2 text-xl font-bold text-navy-950 transition-colors hover:text-gold-600 line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 text-xs leading-relaxed text-navy-700/80 line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2.5">
            <span className="text-lg font-bold text-navy-950">
              {formatPKR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-navy-700/45 line-through">
                {formatPKR(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() =>
              addToCart({
                productId: product.id,
                slug: product.slug,
                name: hasMultiple
                  ? `${product.name} (Design #${activeIdx + 1})`
                  : product.name,
                price: product.price,
                image: currentImage,
                stock: product.stock,
              })
            }
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-950 px-4 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-gold-600 hover:shadow-md disabled:cursor-not-allowed disabled:bg-navy-900/35"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>
              {product.stock <= 0
                ? "Out of Stock"
                : hasMultiple
                  ? `Add Design #${activeIdx + 1} to Cart`
                  : "Add to Cart"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
