"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/products/ProductCard";

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

export function ShopClient({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(searchParams.get("category") || "all");
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (category && category !== "all") params.set("category", category);
      if (search.trim()) params.set("search", search.trim());
      if (sort) params.set("sort", sort);

      try {
        const res = await fetch(`/api/products?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (active) setProducts(data.products ?? []);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [category, search, sort]);

  const selectCategory = (slug: string) => {
    setCategory(slug);
    const params = new URLSearchParams();
    if (slug !== "all") params.set("category", slug);
    if (search.trim()) params.set("search", search.trim());
    router.replace(`/shop${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-cream-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Saz Enterprises Catalog
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold text-navy-900 sm:text-4xl">
          Shop Our Collection
        </h1>
        <p className="mt-2 text-sm text-navy-800/75">
          Explore pure herbal oils, 100% organic vitamin herbs, and handcrafted vintage art.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => selectCategory("all")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              category === "all"
                ? "bg-navy-900 text-gold-300 shadow-sm"
                : "border border-cream-200 bg-white text-navy-800 hover:border-gold-400"
            }`}
          >
            All Products
          </button>
          {initialCategories.map((c) => (
            <button
              key={c.id}
              onClick={() => selectCategory(c.slug)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                category === c.slug
                  ? "bg-navy-900 text-gold-300 shadow-sm"
                  : "border border-cream-200 bg-white text-navy-800 hover:border-gold-400"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-800/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-cream-200 bg-white py-2 pl-9 pr-4 text-sm text-navy-900 focus:border-gold-500 focus:outline-none sm:w-64"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-navy-800/60" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-cream-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-2xl border border-cream-200 bg-white"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-cream-200 bg-white p-12 text-center">
          <p className="font-display text-xl font-bold text-navy-900">
            No matching products found
          </p>
          <p className="mt-2 text-sm text-navy-800/70">
            Try clearing your search or selecting another category.
          </p>
          <button
            onClick={() => {
              setSearch("");
              selectCategory("all");
            }}
            className="mt-5 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
