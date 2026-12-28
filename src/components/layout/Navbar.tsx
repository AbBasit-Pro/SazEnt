"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

const PROMOS = [
  {
    text: "CASH ON DELIVERY IN PAKISTAN — FREE ABOVE PKR 5,000",
    linkLabel: "SHOP",
    href: "/shop",
  },
  {
    text: "VINTAGE & PHOENIX ART — 33 CURATED DESIGNS",
    linkLabel: "VIEW",
    href: "/shop?category=vintage-art",
  },
  {
    text: "BANK TRANSFER • EASYPAISA • JAZZCASH • COD",
    linkLabel: "INFO",
    href: "/shipping-returns",
  },
];

export function Navbar() {
  const { user, logout, cartCount, setCartOpen } = useStore();
  const [promoIdx, setPromoIdx] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const t = setInterval(() => {
      setPromoIdx((i) => (i + 1) % PROMOS.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery("");
  };

  const promo = PROMOS[promoIdx];

  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      {/* Pure Black Announcement Bar */}
      <div className="flex w-full items-center justify-between gap-2 bg-black px-2 py-2 text-white sm:px-6 sm:py-2.5">
        <button
          type="button"
          onClick={() =>
            setPromoIdx((i) => (i - 1 + PROMOS.length) % PROMOS.length)
          }
          aria-label="Previous announcement"
          className="shrink-0 p-1 text-white/70 transition hover:text-white"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <p className="min-w-0 truncate text-center text-[9px] tracking-[0.14em] uppercase sm:text-[11px] sm:tracking-[0.18em]">
          {promo.text}{" "}
          <Link
            href={promo.href}
            className="ml-1.5 font-semibold underline underline-offset-4 transition hover:opacity-70"
          >
            {promo.linkLabel}
          </Link>
        </p>

        <button
          type="button"
          onClick={() => setPromoIdx((i) => (i + 1) % PROMOS.length)}
          aria-label="Next announcement"
          className="shrink-0 p-1 text-white/70 transition hover:text-white"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Pure White Sticky Header */}
      <div className="border-b border-black/15 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-6 lg:px-8">
          {/* Circular Full-Visibility Logo */}
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#091834] p-1.5 transition-transform duration-300 hover:scale-105 sm:h-14 sm:w-14 sm:p-2">
              <img
                src="/images/logo.jpg"
                alt="Phoenix by Saz Enterprises"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 leading-none">
              <span className="block truncate text-sm font-semibold tracking-[0.18em] text-black uppercase sm:text-base">
                Phoenix
              </span>
              <span className="mt-1 block truncate text-[8px] tracking-[0.2em] text-black/55 uppercase sm:text-[9px]">
                Saz Enterprises
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 text-[11px] font-medium tracking-[0.18em] text-black uppercase lg:flex">
            <Link href="/shop" className="border-b border-black pb-0.5 transition hover:opacity-60">
              Shop All
            </Link>
            <Link href="/shop?category=oils" className="transition hover:opacity-55">
              Oils
            </Link>
            <Link href="/shop?category=herbs-vitamins" className="transition hover:opacity-55">
              Herbs &amp; Vitamins
            </Link>
            <Link href="/shop?category=vintage-art" className="transition hover:opacity-55">
              Vintage Art
            </Link>
            <Link href="/about" className="transition hover:opacity-55">
              About
            </Link>
            <Link href="/contact" className="transition hover:opacity-55">
              Contact
            </Link>
          </nav>

          {/* Right Outline Icons */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden items-center gap-1.5 border border-black px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-black uppercase transition hover:bg-black hover:text-white sm:inline-flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}

            <Link
              href={user ? "/account" : "/login"}
              aria-label="Account"
              className="p-1 text-black transition hover:opacity-55"
            >
              <User className="h-5 w-5" strokeWidth={1.5} />
            </Link>

            {user && (
              <button
                type="button"
                onClick={logout}
                aria-label="Sign Out"
                className="hidden p-1 text-black transition hover:opacity-55 sm:inline-flex"
              >
                <LogOut className="h-4.5 w-4.5" strokeWidth={1.5} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="p-1 text-black transition hover:opacity-55"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative p-1 text-black transition hover:opacity-55"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="p-1 text-black lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Minimal Search Bar */}
      {searchOpen && (
        <div className="animate-fade-up border-b border-black/15 bg-white px-3 py-3 sm:px-6">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH OILS, HERBS, VINTAGE ART..."
              autoFocus
              className="min-w-0 flex-1 border border-black/25 bg-white px-3 py-2.5 text-xs tracking-[0.12em] text-black placeholder:text-black/40 focus:border-black focus:outline-none sm:px-4"
            />
            <button
              type="submit"
              className="shrink-0 bg-black px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition hover:bg-neutral-800 sm:px-7"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="animate-fade-up border-b border-black/15 bg-white px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-4 text-xs font-medium tracking-[0.18em] text-black uppercase">
            <Link href="/shop" onClick={() => setMobileOpen(false)}>
              Shop All
            </Link>
            <Link href="/shop?category=oils" onClick={() => setMobileOpen(false)}>
              Oils
            </Link>
            <Link
              href="/shop?category=herbs-vitamins"
              onClick={() => setMobileOpen(false)}
            >
              Herbs &amp; Vitamins
            </Link>
            <Link
              href="/shop?category=vintage-art"
              onClick={() => setMobileOpen(false)}
            >
              Vintage Art
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)}>
              About Us
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)}>
              Contact
            </Link>
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="font-bold underline underline-offset-4"
              >
                Admin Panel
              </Link>
            )}
            {user && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="text-left text-black/60"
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
