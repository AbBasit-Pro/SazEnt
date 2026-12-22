"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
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
  badge?: string | null;
  category?: { name: string; slug: string };
  avgRating?: number;
  reviewCount?: number;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : null;

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl border border-cream-200/90 bg-white shadow-[0_4px_20px_-6px_rgba(30,41,59,0.06)] transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/70 hover:shadow-[0_24px_45px_-12px_rgba(30,41,59,0.12)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />
        </Link>

        {/* Subtle Light Badges */}
        <div className="absolute left-3.5 top-3.5 flex flex-col gap-1.5">
          {product.badge && (
            <span className="rounded-full border border-white/60 bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-navy-900 shadow-xs backdrop-blur-md">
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
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`absolute right-3.5 top-3.5 rounded-full p-2.5 shadow-sm backdrop-blur-md transition-all duration-300 ${
            isWishlisted
              ? "bg-rose-500 text-white scale-105"
              : "bg-white/90 text-navy-800 hover:bg-white hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {product.stock <= 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/65 backdrop-blur-[2px]">
            <span className="rounded-full border border-cream-200 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-navy-900 shadow-sm">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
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

        <div className="mt-auto pt-5">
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
            disabled={product.stock <= 0}
            onClick={() =>
              addToCart({
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.image,
                stock: product.stock,
              })
            }
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-950 px-4 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-gold-600 hover:shadow-md disabled:cursor-not-allowed disabled:bg-navy-900/35"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{product.stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
