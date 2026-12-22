"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function Navbar() {
  const { user, logout, cartCount, setCartOpen, wishlistIds } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery("");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-cream-200/80 bg-white/85 text-navy-900 backdrop-blur-md transition-all">
      {/* Subtle Light Announcement Bar */}
      <div className="border-b border-cream-200 bg-cream-100 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-navy-800 sm:text-xs">
        Cash on Delivery in Pakistan • Worldwide Orders by Bank Transfer • Free Delivery Above PKR 5,000
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative h-11 w-11 overflow-hidden rounded-full border border-gold-400/60 bg-cream-100 shadow-xs transition-transform duration-300 group-hover:scale-105">
            <img
              src="/images/logo.jpg"
              alt="Saz Enterprises by Phoenix"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="leading-tight">
            <span className="font-display block text-lg font-bold tracking-tight text-navy-950 sm:text-xl">
              Saz Enterprises
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-600">
              by Phoenix
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-navy-800 md:flex">
          <Link href="/" className="transition-colors hover:text-gold-600">
            Home
          </Link>
          <Link href="/shop" className="transition-colors hover:text-gold-600">
            Shop
          </Link>
          <Link
            href="/shop?category=oils"
            className="transition-colors hover:text-gold-600"
          >
            Oils
          </Link>
          <Link
            href="/shop?category=herbs-vitamins"
            className="transition-colors hover:text-gold-600"
          >
            Herbs &amp; Vitamins
          </Link>
          <Link
            href="/shop?category=vintage-art"
            className="transition-colors hover:text-gold-600"
          >
            Vintage Art
          </Link>
          <Link href="/about" className="transition-colors hover:text-gold-600">
            About
          </Link>
          <Link href="/contact" className="transition-colors hover:text-gold-600">
            Contact
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search products"
            className="rounded-full p-2 text-navy-800 transition-colors hover:bg-cream-100 hover:text-gold-600"
          >
            <Search className="h-4.5 w-4.5" />
          </button>

          <Link
            href="/account?tab=wishlist"
            aria-label="Wishlist"
            className="relative hidden rounded-full p-2 text-navy-800 transition-colors hover:bg-cream-100 hover:text-gold-600 sm:inline-flex"
          >
            <Heart className="h-4.5 w-4.5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold-500 text-[10px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-1.5">
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="hidden items-center gap-1.5 rounded-full border border-gold-400/50 bg-cream-100 px-3 py-1.5 text-xs font-semibold text-gold-600 transition hover:bg-gold-500 hover:text-white sm:inline-flex"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-navy-800 transition hover:bg-cream-100 hover:text-gold-600"
              >
                <User className="h-4 w-4" />
                <span className="hidden lg:inline">{user.name.split(" ")[0]}</span>
              </Link>
              <button
                onClick={logout}
                title="Sign Out"
                className="hidden rounded-full p-2 text-navy-700 transition hover:bg-rose-50 hover:text-rose-600 sm:inline-flex"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-200 bg-cream-50 px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-gold-400 hover:bg-cream-100 sm:text-sm"
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            onClick={() => setCartOpen(true)}
            aria-label="Open Cart"
            className="relative inline-flex items-center gap-2 rounded-full bg-navy-950 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-800 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4 text-gold-300" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="rounded-lg p-2 text-navy-900 hover:bg-cream-100 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-cream-200 bg-cream-50 px-4 py-3 animate-fade-up">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Super Oil, Vitamin Herbs, Vintage Paintings..."
              autoFocus
              className="w-full rounded-xl border border-cream-200 bg-white px-4 py-2 text-sm text-navy-900 placeholder:text-navy-700/50 focus:border-gold-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-navy-950 px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-800"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-cream-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-navy-900">
            <Link href="/" onClick={() => setMobileOpen(false)} className="py-1">
              Home
            </Link>
            <Link href="/shop" onClick={() => setMobileOpen(false)} className="py-1">
              All Products
            </Link>
            <Link href="/shop?category=oils" onClick={() => setMobileOpen(false)} className="py-1">
              Oils
            </Link>
            <Link href="/shop?category=herbs-vitamins" onClick={() => setMobileOpen(false)} className="py-1">
              Herbs &amp; Vitamins
            </Link>
            <Link href="/shop?category=vintage-art" onClick={() => setMobileOpen(false)} className="py-1">
              Vintage Art
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="py-1">
              About Us
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="py-1">
              Contact
            </Link>
            {user?.role === "ADMIN" && (
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="py-1 font-semibold text-gold-600">
                Admin Dashboard
              </Link>
            )}
            {user && (
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="py-1 text-left text-rose-600"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
