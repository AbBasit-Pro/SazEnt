"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Sparkles,
} from "lucide-react";

interface Slide {
  id: number;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  bgImage: string;
  thumbImage: string;
  priceTag: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    eyebrow: "15 Herbs & Cold-Pressed Oils • 200 ml",
    title: "Super Oil,",
    highlight: "All in One.",
    description:
      "Pure botanical nourishment with Amla, Almond, Olive, Lavender, Sandalwood & Tulsi — crafted for stronger hair, glowing skin, and soothing massage.",
    ctaLabel: "Shop Super Oil",
    ctaHref: "/products/super-oil-all-in-one",
    secondaryLabel: "Explore Oils",
    secondaryHref: "/shop?category=oils",
    bgImage: "/images/products/hero-oil.jpg",
    thumbImage: "/images/products/super-oil-real.jpg",
    priceTag: "PKR 2,450",
  },
  {
    id: 2,
    eyebrow: "100% Organic • Natural Product by Phoenix",
    title: "Natural Vitamin",
    highlight: "Herbs Blend.",
    description:
      "Nature's goodness for a healthier life — Amla, Tulsi, Ashwagandha, Shatavari, Giloy & Mint to boost immunity, energy, and daily vitality.",
    ctaLabel: "Shop Vitamin Herbs",
    ctaHref: "/products/100-organic-natural-vitamin-herbs",
    secondaryLabel: "Explore Herbs",
    secondaryHref: "/shop?category=herbs-vitamins",
    bgImage: "/images/products/vitamin-herbs.jpg",
    thumbImage: "/images/products/vitamin-herbs-pack.jpg",
    priceTag: "PKR 1,950",
  },
  {
    id: 3,
    eyebrow: "Curated Fine Art • Signed by Phoenix",
    title: "Vintage & Phoenix",
    highlight: "Art Collection.",
    description:
      "Heirloom-inspired landscapes and signature Phoenix paintings finished on archival canvas to bring timeless warmth and elegance to your space.",
    ctaLabel: "Explore Vintage Art",
    ctaHref: "/shop?category=vintage-art",
    secondaryLabel: "View Paintings",
    secondaryHref: "/products/vintage-paintings",
    bgImage: "/images/products/meadow-painting.jpg",
    thumbImage: "/images/products/vintage-bird-painting.jpg",
    priceTag: "From PKR 14,500",
  },
];

export function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const prev = () =>
    setCurrent((p) => (p - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setCurrent((p) => (p + 1) % SLIDES.length);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full overflow-hidden bg-navy-950"
    >
      {/* Full-Screen Sliding Track */}
      <div className="relative h-[560px] w-full sm:h-[620px] lg:h-[680px]">
        <div
          className="flex h-full w-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {SLIDES.map((slide, idx) => {
            const active = idx === current;
            return (
              <div
                key={slide.id}
                className="relative h-full w-full shrink-0 overflow-hidden"
              >
                {/* Vivid Full-Screen Background with Continuous Ken Burns Motion */}
                <img
                  src={slide.bgImage}
                  alt={slide.title}
                  className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-linear ${
                    active ? "scale-110" : "scale-100"
                  }`}
                />

                {/* Balanced Scrim: Keeps Photography Vivid While Making Text Crisp */}
                <div className="absolute inset-0 bg-gradient-to-r from-navy-950/75 via-navy-950/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 via-transparent to-navy-950/15" />

                {/* Animated Content Overlay */}
                <div className="absolute inset-0 mx-auto flex max-w-7xl items-center px-4 sm:px-6 lg:px-8">
                  <div className="grid w-full items-center gap-8 lg:grid-cols-12">
                    <div
                      key={active ? `active-${slide.id}` : `idle-${slide.id}`}
                      className={`lg:col-span-7 ${active ? "animate-fade-up" : "opacity-0"}`}
                    >
                      <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/50 bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-300 backdrop-blur-md">
                        <Sparkles className="h-3.5 w-3.5" />
                        {slide.eyebrow}
                      </span>

                      <h1 className="font-display mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
                        {slide.title}{" "}
                        <span className="text-gold-300">{slide.highlight}</span>
                      </h1>

                      <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 drop-shadow-xs sm:text-lg">
                        {slide.description}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-gold-400 px-4 py-1.5 text-sm font-bold text-navy-950 shadow-md">
                          {slide.priceTag}
                        </span>
                         
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-3.5">
                        <Link
                          href={slide.ctaHref}
                          className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-navy-950 shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold-300"
                        >
                          <span>{slide.ctaLabel}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          href={slide.secondaryHref}
                          className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/25"
                        >
                          {slide.secondaryLabel}
                        </Link>
                        <a
                          href="https://wa.me/923325148507"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-3 text-xs font-semibold text-emerald-200 backdrop-blur-md transition hover:bg-emerald-500/35"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>

                    {/* Floating Product Card on Right */}
                    <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
                      <Link
                        href={slide.ctaHref}
                        className="animate-float-slow group w-72 overflow-hidden rounded-3xl border border-white/30 bg-white/90 p-2.5 shadow-2xl backdrop-blur-md transition-transform duration-500 hover:scale-105"
                      >
                        <div className="overflow-hidden rounded-2xl bg-cream-100">
                          <img
                            src={slide.thumbImage}
                            alt={slide.title}
                            className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex items-center justify-between px-2.5 pt-2.5 pb-1">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-600">
                              Saz Enterprises
                            </p>
                            <p className="font-display text-sm font-bold text-navy-950">
                              {slide.title} {slide.highlight}
                            </p>
                          </div>
                          <span className="rounded-full bg-navy-950 p-2 text-white">
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Left / Right Glass Navigation Arrows */}
        <button
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/30 bg-white/20 p-3 text-white backdrop-blur-md transition hover:bg-white/40"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={next}
          aria-label="Next slide"
          className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/30 bg-white/20 p-3 text-white backdrop-blur-md transition hover:bg-white/40"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Bottom Progress Dots */}
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/25 bg-navy-950/45 px-4 py-2 backdrop-blur-md">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrent(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === current
                  ? "w-8 bg-gold-300"
                  : "w-2 bg-white/45 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
