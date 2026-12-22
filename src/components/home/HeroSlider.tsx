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
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  bgImage: string;
  productPreview: string;
  productLabel: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    badge: "15 Herbs & Natural Oils • 200 ml",
    title: "Super Oil,",
    highlight: "All in One.",
    subtitle:
      "A pure herbal blend of Amla, Coconut, Almond, Olive, Lavender, Sandalwood, Tulsi & 8 more botanical oils for hair strength, glowing skin, and soothing massage.",
    ctaText: "Shop Super Oil",
    ctaHref: "/products/super-oil-all-in-one",
    bgImage: "/images/products/hero-oil.jpg",
    productPreview: "/images/products/super-oil-real.jpg",
    productLabel: "Super Oil • All in One (200 ml)",
  },
  {
    id: 2,
    badge: "100% Organic • Natural Product",
    title: "Natural Vitamin",
    highlight: "Herbs by Phoenix.",
    subtitle:
      "Nature's goodness for a healthier life — enriched with Amla, Tulsi, Ashwagandha, Shatavari, Giloy & Mint to boost immunity, energy, and daily vitality.",
    ctaText: "Shop Vitamin Herbs",
    ctaHref: "/products/100-organic-natural-vitamin-herbs",
    bgImage: "/images/products/vitamin-herbs.jpg",
    productPreview: "/images/products/vitamin-herbs-front.jpg",
    productLabel: "100% Organic Natural Vitamin Herbs",
  },
  {
    id: 3,
    badge: "Curated Fine Art • by Phoenix",
    title: "Timeless Vintage",
    highlight: "& Phoenix Paintings.",
    subtitle:
      "Museum-inspired landscapes and signature Phoenix artwork crafted to bring warmth, heritage, and elegance to your home or executive office.",
    ctaText: "Explore Vintage Art",
    ctaHref: "/shop?category=vintage-art",
    bgImage: "/images/products/meadow-painting.jpg",
    productPreview: "/images/products/vintage-bird-painting.jpg",
    productLabel: "Signature Vintage & Phoenix Collection",
  },
];

export function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setCurrent((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full overflow-hidden bg-cream-100"
    >
      <div className="relative min-h-[560px] w-full sm:min-h-[600px] lg:min-h-[650px]">
        {SLIDES.map((slide, idx) => {
          const active = idx === current;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-all duration-1000 ease-out ${
                active
                  ? "z-10 opacity-100 translate-x-0"
                  : "pointer-events-none z-0 opacity-0 translate-x-4"
              }`}
            >
              {/* Full-Screen Background Photo with Subtle Light Editorial Overlay */}
              <img
                src={slide.bgImage}
                alt={slide.title}
                className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${
                  active ? "scale-105" : "scale-100"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#FDFBF7]/95 via-[#FDFBF7]/85 to-[#FDFBF7]/35" />

              {/* Content Container */}
              <div className="relative mx-auto flex h-full max-w-7xl items-center px-4 py-14 sm:px-6 lg:px-8">
                <div className="grid w-full items-center gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-gold-600 shadow-xs backdrop-blur-sm">
                      <Sparkles className="h-3.5 w-3.5" />
                      {slide.badge}
                    </span>

                    <h1 className="font-display mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-navy-950 sm:text-5xl lg:text-6xl">
                      {slide.title}{" "}
                      <span className="text-gold-600">{slide.highlight}</span>
                    </h1>

                    <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-800 sm:text-lg">
                      {slide.subtitle}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <Link
                        href={slide.ctaHref}
                        className="inline-flex items-center gap-2.5 rounded-full bg-navy-950 px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold-600"
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <a
                        href="https://wa.me/923325148507"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-cream-200 bg-white/95 px-6 py-3.5 text-sm font-semibold text-navy-900 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/40"
                      >
                        <MessageCircle className="h-4 w-4 text-emerald-600" />
                        <span>Order on WhatsApp</span>
                      </a>
                    </div>

                  </div>

                  {/* Floating Featured Product Showcase Card */}
                  <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
                    <Link
                      href={slide.ctaHref}
                      className="group relative w-full max-w-sm overflow-hidden rounded-[2rem] border border-white/80 bg-white/95 p-3 shadow-2xl backdrop-blur-md transition-transform duration-500 hover:-translate-y-1.5"
                    >
                      <div className="overflow-hidden rounded-[1.5rem] bg-cream-100">
                        <img
                          src={slide.productPreview}
                          alt={slide.productLabel}
                          className="aspect-[4/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex items-center justify-between px-3 pt-3 pb-1">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-gold-600">
                            Featured Authentic Product
                          </p>
                          <p className="font-display text-sm font-bold text-navy-950">
                            {slide.productLabel}
                          </p>
                        </div>
                        <span className="rounded-full bg-navy-950 p-2 text-white transition group-hover:bg-gold-600">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Prev / Next Arrows */}
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-cream-200 bg-white/85 p-3 text-navy-900 shadow-md backdrop-blur-sm transition hover:bg-white sm:inline-flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-cream-200 bg-white/85 p-3 text-navy-900 shadow-md backdrop-blur-sm transition hover:bg-white sm:inline-flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Bottom Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-cream-200/80 bg-white/85 px-4 py-2 shadow-sm backdrop-blur-md">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrent(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === current
                  ? "w-8 bg-gold-600"
                  : "w-2.5 bg-navy-900/20 hover:bg-navy-900/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
