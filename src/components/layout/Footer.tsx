import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0B1D42] text-white">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link href="/" className="inline-block">
              <div className="h-28 w-28 overflow-hidden rounded-2xl border border-gold-400/50 bg-[#0B1938] p-1 shadow-lg">
                <img
                  src="/images/logo.jpg"
                  alt="Saz Enterprises by Phoenix"
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>
            </Link>
            <p className="mt-4 text-sm font-medium text-white/95">
              Quality Products. Trusted Shopping.
            </p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-white/65">
              Pure botanical oils, 100% organic vitamin herbs, and curated
              vintage &amp; Phoenix art delivered across Pakistan and worldwide.
            </p>
          </div>

          {/* Shop Column */}
          <div>
            <h4 className="text-sm font-bold tracking-wide text-[#E5C158]">
              Shop
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-white/90">
              <li>
                <Link
                  href="/shop?category=oils"
                  className="transition hover:text-[#E5C158]"
                >
                  Oils
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=herbs-vitamins"
                  className="transition hover:text-[#E5C158]"
                >
                  Herbs &amp; Vitamins
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=vintage-art"
                  className="transition hover:text-[#E5C158]"
                >
                  Vintage Art
                </Link>
              </li>
              <li>
                <Link href="/shop" className="transition hover:text-[#E5C158]">
                  All products
                </Link>
              </li>
            </ul>
          </div>

          {/* Help Column */}
          <div>
            <h4 className="text-sm font-bold tracking-wide text-[#E5C158]">
              Help
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-white/90">
              <li>
                <Link
                  href="/shipping-returns"
                  className="transition hover:text-[#E5C158]"
                >
                  Delivery &amp; Payment
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="transition hover:text-[#E5C158]"
                >
                  Track your order
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#E5C158]">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-[#E5C158]"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition hover:text-[#E5C158]"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="transition hover:text-[#E5C158]"
                >
                  Returns
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Payment Column */}
          <div>
            <h4 className="text-sm font-bold tracking-wide text-[#E5C158]">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-white/90">
              <li>
                <a
                  href="https://wa.me/923325148507"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-emerald-300"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>WhatsApp: +92 332 5148507</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@sazenterprises.com"
                  className="inline-flex items-center gap-2 transition hover:text-[#E5C158]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#E5C158]" />
                  <span>info@sazenterprises.com</span>
                </a>
              </li>
              <li className="inline-flex items-start gap-2 text-white/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C158]" />
                <span>Gujranwala, Punjab, Pakistan</span>
              </li>
            </ul>

            
            
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-6 text-center text-xs text-white/60">
          © {new Date().getFullYear()} Saz Enterprises by Phoenix. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
