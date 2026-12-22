import Link from "next/link";
import { Award, Globe2, Leaf, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Our Heritage &amp; Mission
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-navy-900">
          About Saz Enterprises by Phoenix
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-navy-800/80">
          Founded in Gujranwala, Punjab, Pakistan, Saz Enterprises by Phoenix is
          dedicated to delivering authentic natural wellness remedies and
          timeless curated art with uncompromising quality and customer trust.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-xs">
          <Leaf className="h-7 w-7 text-gold-600" />
          <h2 className="font-display mt-3 text-xl font-bold text-navy-900">
            Pure Botanical Formulations
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-800/75">
            From our signature <strong>Super Oil, All in One</strong> to{" "}
            <strong>100% Organic Natural Vitamin Herbs</strong>, every batch is
            sourced and crafted without synthetic fillers or harmful chemicals.
          </p>
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-xs">
          <Award className="h-7 w-7 text-gold-600" />
          <h2 className="font-display mt-3 text-xl font-bold text-navy-900">
            Curated Vintage Paintings
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-800/75">
            Our fine art collection brings classic museum-grade landscapes in
            antique gold frames to homes, studios, and executive spaces.
          </p>
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-xs">
          <ShieldCheck className="h-7 w-7 text-gold-600" />
          <h2 className="font-display mt-3 text-xl font-bold text-navy-900">
            Trusted Payments
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-800/75">
            Shop effortlessly with <strong>Bank Transfer</strong>,{" "}
            <strong>Easypaisa</strong>, <strong>JazzCash</strong>, and{" "}
            <strong>Cash on Delivery</strong> across Pakistan.
          </p>
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-xs">
          <Globe2 className="h-7 w-7 text-gold-600" />
          <h2 className="font-display mt-3 text-xl font-bold text-navy-900">
            Pakistan &amp; Worldwide Delivery
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-800/75">
            Fast doorstep Cash on Delivery across Pakistan and secure
            international shipping via Bank Transfer.
          </p>
        </div>
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/shop"
          className="inline-block rounded-xl bg-navy-900 px-8 py-3.5 text-sm font-semibold text-gold-300 shadow-lg transition hover:bg-navy-800"
        >
          Explore Our Collection
        </Link>
      </div>
    </div>
  );
}
