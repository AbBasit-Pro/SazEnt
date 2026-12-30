"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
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

  const hasMultipleDesigns = images.length > 1;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showAllDesigns, setShowAllDesigns] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<ReviewItem[]>(product.reviews);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const selectedImage = images[selectedIndex] ?? images[0];
  const isWishlisted = wishlistIds.includes(product.id);
  const designLabel = hasMultipleDesigns
    ? `Design #${selectedIndex + 1}`
    : null;

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  const prevImage = () =>
    setSelectedIndex((i) => (i - 1 + images.length) % images.length);
  const nextImage = () => setSelectedIndex((i) => (i + 1) % images.length);

  const cartItemPayload = {
    productId: product.id,
    slug: product.slug,
    name: designLabel ? `${product.name} (${designLabel})` : product.name,
    price: product.price,
    image: selectedImage,
    stock: product.stock,
  };

  const handleBuyNow = () => {
    addToCart(cartItemPayload, quantity);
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-navy-800/65">
        <Link href="/" className="underline-offset-2 hover:text-navy-900 hover:underline">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category.slug}`}
          className="underline-offset-2 hover:text-navy-900 hover:underline"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="font-semibold text-navy-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Gallery with Arrows, Zoom & Design Thumbnails */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-cream-200 bg-[#F8F5EE] p-3 shadow-sm">
            <img
              src={selectedImage}
              alt={`${product.name} ${designLabel ?? ""}`}
              className="aspect-square w-full rounded-2xl object-contain transition-all duration-300"
            />

            {/* Zoom Button */}
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute right-4 top-4 rounded-full border border-cream-200 bg-white/95 p-2.5 text-navy-900 shadow-md backdrop-blur-xs transition hover:scale-105 hover:bg-white"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Design Counter Badge */}
            {hasMultipleDesigns && (
              <span className="absolute left-4 top-4 rounded-full bg-[#0B1D42]/90 px-3 py-1 text-xs font-bold text-[#E5C158] backdrop-blur-xs">
                {selectedIndex + 1} / {images.length}
              </span>
            )}

            {/* Prev / Next Arrows */}
            {hasMultipleDesigns && (
              <>
                <button
                  type="button"
                  onClick={prevImage}
                  aria-label="Previous design"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-cream-200 bg-white/90 p-2 text-navy-900 shadow-md transition hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next design"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-cream-200 bg-white/90 p-2 text-navy-900 shadow-md transition hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {/* Clickable Thumbnail Strip */}
          {hasMultipleDesigns && (
            <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedIndex === idx
                      ? "border-[#0B1D42] shadow-md ring-2 ring-gold-400/50"
                      : "border-cream-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} Design ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-0.5 right-0.5 rounded bg-black/65 px-1 text-[10px] font-bold text-white">
                    {idx + 1}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Choose Design Section */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                product.stock > 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {product.stock > 0 ? "In stock" : "Out of stock"}
            </span>
            <span className="rounded-full bg-gold-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-600">
              {product.category.name}
            </span>
            {product.badge && (
              <span className="rounded-full bg-[#0B1D42] px-3 py-1 text-xs font-semibold text-[#E5C158]">
                {product.badge}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900">
              <Star className="h-4 w-4 fill-gold-500 text-gold-500" />
              {avgRating} ({reviews.length})
            </span>
          </div>

          <h1 className="font-display mt-4 text-3xl font-bold text-navy-950 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#0B1D42]">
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

          {/* Choose Design Button Picker */}
          {hasMultipleDesigns && (
            <div className="mt-6 rounded-2xl border border-cream-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0B1D42]">
                    Choose Design
                  </p>
                  <p className="mt-0.5 text-xs text-navy-700/75">
                    Selected:{" "}
                    <strong className="text-[#0B1D42]">
                      Design #{selectedIndex + 1} of {images.length}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllDesigns((v) => !v)}
                  className="rounded-xl border border-gold-400/60 bg-cream-50 px-3 py-1.5 text-xs font-bold text-[#0B1D42] transition hover:bg-cream-100"
                >
                  {showAllDesigns ? "Hide designs" : `Choose design (${images.length})`}
                </button>
              </div>

              <div
                className={`mt-3 flex flex-wrap gap-2 ${
                  showAllDesigns ? "max-h-56 overflow-y-auto pr-1" : ""
                }`}
              >
                {(showAllDesigns ? images : images.slice(0, 8)).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      selectedIndex === idx
                        ? "border-[#0B1D42] bg-[#0B1D42] text-[#E5C158] shadow-sm"
                        : "border-cream-200 bg-cream-50 text-navy-800 hover:border-gold-400"
                    }`}
                  >
                    Design {idx + 1}
                  </button>
                ))}
                {!showAllDesigns && images.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setShowAllDesigns(true)}
                    className="rounded-xl border border-dashed border-gold-400 bg-white px-3 py-1.5 text-xs font-bold text-gold-600 hover:bg-cream-50"
                  >
                    +{images.length - 8} more
                  </button>
                )}
              </div>
            </div>
          )}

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
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-navy-900 hover:text-gold-600"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold text-navy-900">
                {quantity}
              </span>
              <button
                type="button"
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
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(cartItemPayload, quantity)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B1D42] px-6 py-3.5 text-sm font-semibold text-[#E5C158] shadow-lg transition hover:bg-navy-800 disabled:bg-navy-900/40"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                {designLabel ? `Add ${designLabel} to Cart` : "Add to Cart"}
              </span>
            </button>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E5C158] px-6 py-3.5 text-sm font-bold text-[#0B1D42] shadow-md transition hover:bg-gold-400 disabled:opacity-50"
            >
              Buy Now
            </button>

            <button
              type="button"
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
              <Truck className="h-4 w-4 text-[#0B1D42]" />
              <span>Pakistan &amp; Worldwide Delivery via Tracked Courier</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#0B1D42]" />
              <span>Easypaisa, JazzCash &amp; Bank Transfer accepted</span>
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
                className="w-full rounded-xl bg-[#0B1D42] py-2.5 text-sm font-semibold text-[#E5C158] transition hover:bg-navy-800 disabled:opacity-60"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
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

      {/* Fullscreen Zoom Lightbox */}
      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] max-w-4xl flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute -top-12 right-0 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={selectedImage}
              alt={`${product.name} ${designLabel ?? ""}`}
              className="max-h-[80vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            {hasMultipleDesigns && (
              <div className="mt-4 flex items-center gap-4 text-white">
                <button
                  type="button"
                  onClick={prevImage}
                  className="rounded-full bg-white/15 p-2 hover:bg-white/30"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-sm font-semibold">
                  Design #{selectedIndex + 1} of {images.length}
                </span>
                <button
                  type="button"
                  onClick={nextImage}
                  className="rounded-full bg-white/15 p-2 hover:bg-white/30"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
