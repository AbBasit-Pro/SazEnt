"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUp, Mail, MapPin, MessageCircle } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-[#DDDDDD] bg-white text-[#1C1C1C]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Nishat Linen–Style 4-Column White Footer */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Column 1: Contact Us */}
          <div>
            <Link href="/" className="mb-5 inline-block">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#091834] p-3 shadow-sm">
                <img
                  src="/images/logo.jpg"
                  alt="Phoenix by Saz Enterprises"
                  className="h-full w-full object-contain"
                />
              </div>
            </Link>
            <h4 className="text-[11px] font-medium tracking-[0.18em] text-[#1C1C1C] uppercase">
              Contact Us
            </h4>
            <div className="mt-5 space-y-3 text-[13px] leading-relaxed text-[#1C1C1C]/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1C1C1C]/60" strokeWidth={1.5} />
                <span>Gujranwala, Punjab, Pakistan.</span>
              </p>
              <p>
                <a
                  href="mailto:info@sazenterprises.com"
                  className="inline-flex items-center gap-2.5 transition hover:text-[#C09E5A]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#1C1C1C]/60" strokeWidth={1.5} />
                  <span>info@sazenterprises.com</span>
                </a>
              </p>
              <p>
                <a
                  href="https://wa.me/923325148507"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition hover:text-[#C09E5A]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#1C1C1C]/60" strokeWidth={1.5} />
                  <span>+92 332 5148507</span>
                </a>
              </p>
            </div>
          </div>

          {/* Column 2: Information */}
          <div>
            <h4 className="text-[11px] font-medium tracking-[0.18em] text-[#1C1C1C] uppercase">
              Information
            </h4>
            <ul className="mt-5 space-y-2.5 text-[13px] text-[#1C1C1C]/80">
              <li>
                <Link href="/about" className="transition hover:text-[#C09E5A]">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=vintage-art"
                  className="inline-flex items-center gap-2 transition hover:text-[#C09E5A]"
                >
                  <span>Vintage Art Gallery</span>
                  <span className="bg-[#E32C2B] px-1.5 py-0.5 text-[9px] font-bold tracking-[0.12em] text-white uppercase">
                    New
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=oils"
                  className="transition hover:text-[#C09E5A]"
                >
                  Herbal Oils Collection
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=herbs-vitamins"
                  className="transition hover:text-[#C09E5A]"
                >
                  Organic Vitamin Herbs
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition hover:text-[#C09E5A]"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Services */}
          <div>
            <h4 className="text-[11px] font-medium tracking-[0.18em] text-[#1C1C1C] uppercase">
              Customer Services
            </h4>
            <ul className="mt-5 space-y-2.5 text-[13px] text-[#1C1C1C]/80">
              <li>
                <Link
                  href="/account"
                  className="transition hover:text-[#C09E5A]"
                >
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-[#C09E5A]"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="transition hover:text-[#C09E5A]"
                >
                  Delivery &amp; Payment
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="transition hover:text-[#C09E5A]"
                >
                  Return &amp; Exchange Policy
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition hover:text-[#C09E5A]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h4 className="text-[11px] font-medium tracking-[0.18em] text-[#1C1C1C] uppercase">
              Newsletter
            </h4>
            <p className="mt-5 text-[13px] leading-relaxed text-[#1C1C1C]/75">
              Sign up to our newsletter to receive exclusive offers and new
              collection updates.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail"
                className="w-full border border-[#DDDDDD] bg-white px-4 py-3 text-[13px] text-[#1C1C1C] placeholder:text-[#1C1C1C]/45 focus:border-[#1C1C1C] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full bg-[#1C1C1C] px-6 py-3 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition hover:bg-[#333333]"
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Payment Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-[#DDDDDD] pt-8 sm:flex-row">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll to top"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DDDDDD] bg-white text-[#1C1C1C] transition hover:border-[#1C1C1C]"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <p className="text-[11px] tracking-[0.16em] text-[#1C1C1C]/70 uppercase">
              © {new Date().getFullYear()} - Phoenix by Saz Enterprises
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {["Bank Transfer", "Easypaisa", "JazzCash", "COD"].map((pm) => (
              <span
                key={pm}
                className="border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#1C1C1C] uppercase"
              >
                {pm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
