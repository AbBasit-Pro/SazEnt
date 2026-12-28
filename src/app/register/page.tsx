"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Phone, User } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function RegisterPage() {
  const { refreshUser, showToast } = useStore();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to register");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      await refreshUser();
      showToast("Account created! Welcome to Saz Enterprises.");
      router.push("/account");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-cream-200 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#091834] p-2.5 shadow-sm">
            <img
              src="/images/logo.jpg"
              alt="Phoenix by Saz Enterprises"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="font-display text-2xl font-bold text-navy-900">
            Create Your Account
          </h1>
          <p className="mt-1 text-xs text-navy-800/70">
            Join Saz Enterprises by Phoenix for faster checkout &amp; order tracking.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
              Full Name *
            </label>
            <div className="relative mt-1.5">
              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-800/40" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-cream-200 bg-cream-50 py-2.5 pl-10 pr-4 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.name[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
              Email Address *
            </label>
            <div className="relative mt-1.5">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-800/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-cream-200 bg-cream-50 py-2.5 pl-10 pr-4 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.email[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
              Phone / WhatsApp
            </label>
            <div className="relative mt-1.5">
              <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-800/40" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 3XX XXXXXXX"
                className="w-full rounded-xl border border-cream-200 bg-cream-50 py-2.5 pl-10 pr-4 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
              Password * (min 8 chars, letters + numbers)
            </label>
            <div className="relative mt-1.5">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-800/40" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-cream-200 bg-cream-50 py-2.5 pl-10 pr-4 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.password[0]}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-navy-900 py-3 text-sm font-bold text-gold-300 shadow-md transition hover:bg-navy-800 disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-navy-800/75">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-gold-600 hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
