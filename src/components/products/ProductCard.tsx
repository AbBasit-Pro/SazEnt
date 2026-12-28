"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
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
    <div className="animate-fade-in-scale group flex w-full min-w-0 flex-col overflow-hidden border border-black/15 bg-white transition-all duration-500 hover:-translate-y-1 hover:border-black hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.18)]">
      {/* Full-Frame Monochrome Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F5F5F5]">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full p-2.5 sm:p-3"
        >
          <img
            src={currentImage}
            alt={product.name}
            className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Crisp Black & White Badges (clamped so they never overflow mobile) */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex max-w-[calc(100%-3.5rem)] flex-col gap-1">
          {discount && (
            <span className="w-fit bg-black px-2 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase">
              -{discount}% OFF
            </span>
          )}
          {product.badge && (
            <span className="w-fit max-w-full truncate border border-black bg-white px-2 py-0.5 text-[9px] font-semibold tracking-[0.12em] text-black uppercase sm:text-[10px]">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist Icon */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`absolute right-2.5 top-2.5 rounded-full bg-white/90 p-1.5 transition hover:scale-110 ${
            isWishlisted ? "text-black" : "text-black/60 hover:text-black"
          }`}
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? "fill-black" : ""}`}
            strokeWidth={1.5}
          />
        </button>

        {/* Design Switcher Arrows */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={prevImg}
              aria-label="Previous design"
              className="absolute left-2 top-1/2 -translate-y-1/2 border border-black/15 bg-white/95 p-1.5 text-black transition hover:bg-black hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={nextImg}
              aria-label="Next design"
              className="absolute right-2 top-1/2 -translate-y-1/2 border border-black/15 bg-white/95 p-1.5 text-black transition hover:bg-black hover:text-white"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 bg-black px-2.5 py-0.5 text-[10px] tracking-[0.14em] text-white uppercase">
              {activeIdx + 1} / {images.length}
            </span>
          </>
        )}

        {product.stock <= 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80">
            <span className="border border-black bg-white px-4 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-black uppercase">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Inline Scrollable Design Switcher Strip (constrained width so grid never overflows!) */}
      {hasMultiple && (
        <div className="w-full max-w-full overflow-x-auto border-b border-black/10 bg-white px-3 py-2">
          <div className="flex w-max gap-1.5">
            {images.map((img, idx) => (
              <button
                key={`${product.id}-thumb-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                title={`Design ${idx + 1}`}
                className={`h-10 w-10 shrink-0 overflow-hidden border transition ${
                  activeIdx === idx
                    ? "border-black scale-105"
                    : "border-black/15 opacity-55 hover:opacity-100"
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
        </div>
      )}

      {/* Minimal Black & White Product Details */}
      <div className="flex flex-1 flex-col p-4 text-center sm:p-5">
        <div className="flex items-center justify-center gap-2 text-[10px] tracking-[0.18em] text-black/55 uppercase">
          <span className="truncate">{product.category?.name ?? "Collection"}</span>
          <span>•</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-black">
            <Star className="h-3 w-3 fill-black text-black" />
            {product.avgRating ?? 5.0}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="font-display mt-2.5 text-sm leading-snug text-black transition-opacity hover:opacity-65 line-clamp-2"
        >
          {product.name}
        </Link>

        <div className="mt-3 flex flex-wrap items-baseline justify-center gap-2">
          <span className="text-sm font-bold text-black">
            {formatPKR(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-black/45 line-through">
              {formatPKR(product.compareAtPrice)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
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
            className="btn-animated w-full bg-black px-4 py-3 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-black/40"
          >
            {product.stock <= 0
              ? "Sold Out"
              : hasMultiple
                ? `Add Design #${activeIdx + 1}`
                : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
