"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPKR } from "@/lib/format";

interface ReviewItem {
  id: string;
  rating: number;
  title?: string | null;
  comment: string;
  createdAt: string;
  user: { id: string; name: string };
}

interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    description: string;
    price: number;
    compareAtPrice?: number | null;
    sku?: string | null;
    stock: number;
    image: string;
    gallery: string[];
    badge?: string | null;
    highlights: string[];
    category: { id: string; name: string; slug: string };
    reviews: ReviewItem[];
  };
}

export function ProductDetailClient({ product }: ProductDetailProps) {
  const { addToCart, user, wishlistIds, toggleWishlist, showToast } = useStore();
  const router = useRouter();
  const images =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];

  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<ReviewItem[]>(product.reviews);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  const handleBuyNow = () => {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
      },
      quantity
    );
    router.push("/checkout");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast("Please sign in to submit a review", "error");
      router.push("/login");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to submit review", "error");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setReviewTitle("");
      setReviewComment("");
      setRating(5);
      showToast("Thank you! Your review has been posted.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-navy-800/60">
        <Link href="/" className="hover:text-navy-900">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="hover:text-navy-900"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-navy-900 font-semibold">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm">
            <img
              src={selectedImage}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === img
                      ? "border-gold-500 shadow-md"
                      : "border-cream-200 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-gold-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-600">
              {product.category.name}
            </span>
            {product.badge && (
              <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-gold-300">
                {product.badge}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900">
              <Star className="h-4 w-4 fill-gold-500 text-gold-500" />
              {avgRating} ({reviews.length} reviews)
            </span>
          </div>

          <h1 className="font-display mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-navy-900">
              {formatPKR(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-lg text-navy-800/45 line-through">
                {formatPKR(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-navy-800/80 sm:text-base">
            {product.description}
          </p>

          {/* Highlights */}
          {product.highlights.length > 0 && (
            <ul className="mt-6 space-y-2.5 rounded-2xl border border-cream-200 bg-white p-5">
              {product.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-navy-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Stock & Quantity */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-xl border border-cream-200 bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-navy-900 hover:text-gold-600"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold text-navy-900">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, q + 1))
                }
                className="p-3 text-navy-900 hover:text-gold-600"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <span
              className={`text-xs font-semibold ${
                product.stock > 0 ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {product.stock > 0
                ? `${product.stock} in stock — Ready to ship`
                : "Currently out of stock"}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              disabled={product.stock <= 0}
              onClick={() =>
                addToCart(
                  {
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                  },
                  quantity
                )
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3.5 text-sm font-semibold text-gold-300 shadow-lg transition hover:bg-navy-800 disabled:bg-navy-900/40"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Cart</span>
            </button>

            <button
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-md transition hover:bg-gold-400 disabled:opacity-50"
            >
              Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label="Save to wishlist"
              className={`flex items-center justify-center rounded-xl border px-4 py-3.5 transition ${
                isWishlisted
                  ? "border-rose-300 bg-rose-50 text-rose-600"
                  : "border-cream-200 bg-white text-navy-900 hover:border-gold-400"
              }`}
            >
              <Heart
                className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`}
              />
            </button>
          </div>

          {/* Shipping & Payment Assurance */}
          <div className="mt-6 grid gap-3 rounded-2xl border border-cream-200 bg-cream-100/70 p-4 text-xs text-navy-800 sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-navy-900" />
              <span>COD across Pakistan • Worldwide via Bank Transfer</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-navy-900" />
              <span>Bank Transfer, Easypaisa &amp; JazzCash accepted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-cream-200 pt-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Customer Reviews ({reviews.length})
            </h2>
            <p className="mt-1 text-sm text-navy-800/75">
              Share your experience with {product.name}.
            </p>

            <form
              onSubmit={handleSubmitReview}
              className="mt-6 space-y-4 rounded-2xl border border-cream-200 bg-white p-6 shadow-xs"
            >
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Rating
                </label>
                <div className="mt-2 flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "fill-gold-500 text-gold-500"
                            : "text-cream-200"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Headline (optional)
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g., Pure & effective quality"
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Write your honest feedback..."
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-xl bg-navy-900 py-2.5 text-sm font-semibold text-gold-300 transition hover:bg-navy-800 disabled:opacity-60"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-cream-200 bg-white p-8 text-center text-sm text-navy-800/70">
                No reviews yet. Be the first to review this product!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-cream-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-gold-500 text-gold-500"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-navy-800/50">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {rev.title && (
                    <h4 className="mt-2 text-sm font-bold text-navy-900">
                      {rev.title}
                    </h4>
                  )}
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-800/80">
                    {rev.comment}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-gold-600">
                    — {rev.user.name} (Verified Customer)
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
