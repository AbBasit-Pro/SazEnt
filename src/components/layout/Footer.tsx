import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-cream-200 bg-cream-100 text-navy-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 h-28 w-28 overflow-hidden rounded-2xl border border-gold-400/60 bg-white p-1.5 shadow-md">
            <img
              src="/images/logo-light.jpg"
              alt="Saz Enterprises by Phoenix"
              className="h-full w-full rounded-xl object-contain"
            />
          </div>
          <h3 className="font-display text-2xl font-bold text-navy-950">
            Saz Enterprises by Phoenix
          </h3>
          <p className="mt-1.5 text-sm text-navy-700">
            Quality Products. Trusted Shopping.
          </p>

          {/* Footer Nav */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-navy-800">
            <Link href="/about" className="transition hover:text-gold-600">
              About Us
            </Link>
            <span className="text-gold-500/60">•</span>
            <Link href="/contact" className="transition hover:text-gold-600">
              Contact
            </Link>
            <span className="text-gold-500/60">•</span>
            <Link href="/privacy" className="transition hover:text-gold-600">
              Privacy
            </Link>
            <span className="text-gold-500/60">•</span>
            <Link
              href="/shipping-returns"
              className="transition hover:text-gold-600"
            >
              Shipping &amp; Returns
            </Link>
          </div>

          <p className="mt-6 text-xs text-navy-700 sm:text-sm">
            Cash on Delivery in Pakistan • Worldwide orders by Bank Transfer • Easypaisa &amp; JazzCash Accepted
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm">
            <a
              href="mailto:info@sazenterprises.com"
              className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-white px-4 py-1.5 font-medium text-navy-900 transition hover:border-gold-500 hover:text-gold-600"
            >
              <Mail className="h-4 w-4 text-gold-600" />
              <span>info@sazenterprises.com</span>
            </a>
            <a
              href="https://wa.me/923325148507"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-600/25 bg-emerald-50 px-4 py-1.5 font-medium text-emerald-800 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp: +92 332 5148507</span>
            </a>
            <span className="inline-flex items-center gap-1.5 text-navy-700">
              <MapPin className="h-4 w-4 text-gold-600" />
              Gujranwala, Punjab, Pakistan
            </span>
          </div>
        </div>

        <div className="mt-10 border-t border-cream-200 pt-6 text-center text-xs text-navy-700/70">
          © {new Date().getFullYear()} Saz Enterprises by Phoenix. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
