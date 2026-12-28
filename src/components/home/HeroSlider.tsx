"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

interface Slide {
  id: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  bgImage: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    eyebrow: "SIGNATURE BOTANICAL COLLECTION • 200 ML",
    title: "SUPER OIL, ALL IN ONE",
    subtitle:
      "15 pure herbs & natural oils crafted for hair nourishment, glowing skin & soothing massage.",
    ctaLabel: "SHOP NOW",
    ctaHref: "/products/super-oil-all-in-one",
    bgImage: "/images/products/hero-oil.jpg",
  },
  {
    id: 2,
    eyebrow: "100% ORGANIC • BY PHOENIX",
    title: "NATURAL VITAMIN HERBS",
    subtitle:
      "Amla, Tulsi, Ashwagandha, Shatavari, Giloy & Mint — nature's goodness for daily vitality.",
    ctaLabel: "SHOP NOW",
    ctaHref: "/products/100-organic-natural-vitamin-herbs",
    bgImage: "/images/products/vitamin-herbs.jpg",
  },
  {
    id: 3,
    eyebrow: "CURATED FINE ART • 33 DESIGNS",
    title: "VINTAGE & PHOENIX ART",
    subtitle:
      "Timeless archival paintings designed to elevate living rooms, lounges & executive spaces.",
    ctaLabel: "EXPLORE GALLERY",
    ctaHref: "/shop?category=vintage-art",
    bgImage: "/images/products/meadow-painting.jpg",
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

  const prev = () =>
    setCurrent((p) => (p - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setCurrent((p) => (p + 1) % SLIDES.length);

  const scrollToNext = () => {
    const el = document.getElementById("home-marquee");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full bg-[#1C1C1C]"
    >
      {/* Full-Width Edge-to-Edge Editorial Slideshow */}
      <div className="relative h-[440px] w-full overflow-hidden sm:h-[540px] lg:h-[640px]">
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
                <img
                  src={slide.bgImage}
                  alt={slide.title}
                  className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-linear ${
                    active ? "scale-105" : "scale-100"
                  }`}
                />
                {/* Subtle Editorial Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-black/15" />

                <div className="absolute inset-0 flex flex-col items-center justify-center px-10 text-center text-white sm:px-14">
                  <div
                    key={active ? `s-${slide.id}` : `i-${slide.id}`}
                    className={active ? "animate-fade-up" : "opacity-0"}
                  >
                    <p className="text-[9px] font-medium tracking-[0.22em] text-[#D8BF89] uppercase sm:text-xs sm:tracking-[0.26em]">
                      {slide.eyebrow}
                    </p>
                    <h1 className="font-display mt-3 text-2xl font-normal tracking-[0.14em] text-white sm:mt-4 sm:text-5xl sm:tracking-[0.18em] lg:text-6xl">
                      {slide.title}
                    </h1>
                    <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-white/90 sm:mt-4 sm:max-w-xl sm:text-base">
                      {slide.subtitle}
                    </p>
                    <div className="mt-6 sm:mt-8">
                      <Link
                        href={slide.ctaHref}
                        className="inline-block bg-white px-7 py-3 text-[10px] font-semibold tracking-[0.2em] text-[#1C1C1C] uppercase transition hover:bg-[#1C1C1C] hover:text-white sm:px-9 sm:py-3.5 sm:text-[11px] sm:tracking-[0.22em]"
                      >
                        {slide.ctaLabel}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Minimal Prev / Next Chevrons */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 z-20 -translate-y-1/2 p-2 text-white/80 transition hover:text-white"
        >
          <ChevronLeft className="h-7 w-7" strokeWidth={1.25} />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="absolute right-4 top-1/2 z-20 -translate-y-1/2 p-2 text-white/80 transition hover:text-white"
        >
          <ChevronRight className="h-7 w-7" strokeWidth={1.25} />
        </button>

        {/* Minimal Line Dots */}
        <div className="absolute bottom-10 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-[2px] transition-all duration-300 ${
                idx === current ? "w-10 bg-white" : "w-5 bg-white/45"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Nishat Linen–Style Centered White Circular Down-Chevron */}
      <button
        type="button"
        onClick={scrollToNext}
        aria-label="Scroll to next section"
        className="absolute -bottom-5 left-1/2 z-30 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-[#CFCFCF] bg-white text-[#1C1C1C] shadow-md transition hover:scale-105"
      >
        <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </section>
  );
}
