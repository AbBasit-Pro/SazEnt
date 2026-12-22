"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Package, ShieldCheck, User } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  formatPKR,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";

interface OrderRecord {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; price: number }[];
}

interface WishlistRecord {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image: string;
    stock: number;
  };
}

export default function AccountPage() {
  const { user, authLoading, refreshUser, addToCart, showToast } = useStore();
  const router = useRouter();

  const [tab, setTab] = useState<"orders" | "wishlist" | "profile">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [wishlist, setWishlist] = useState<WishlistRecord[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
      setCity(user.city || "");
      setAddress(user.address || "");

      fetch("/api/orders")
        .then((r) => r.json())
        .then((d) => setOrders(d.orders ?? []))
        .catch(() => {});

      fetch("/api/wishlist")
        .then((r) => r.json())
        .then((d) => setWishlist(d.items ?? []))
        .catch(() => {});
    }
  }, [user, authLoading, router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, city, address }),
      });
      if (res.ok) {
        await refreshUser();
        showToast("Profile updated successfully");
      } else {
        showToast("Unable to update profile", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-navy-800">
        Loading your account...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Customer Portal
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-navy-900">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-navy-800/70">{user.email}</p>
        </div>

        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300 shadow-md hover:bg-navy-800"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Open Admin Dashboard</span>
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-cream-200 pb-3">
        <button
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "orders"
              ? "bg-navy-900 text-gold-300"
              : "bg-white text-navy-800 hover:bg-cream-100"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>My Orders ({orders.length})</span>
        </button>
        <button
          onClick={() => setTab("wishlist")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "wishlist"
              ? "bg-navy-900 text-gold-300"
              : "bg-white text-navy-800 hover:bg-cream-100"
          }`}
        >
          <Heart className="h-4 w-4" />
          <span>Wishlist ({wishlist.length})</span>
        </button>
        <button
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "profile"
              ? "bg-navy-900 text-gold-300"
              : "bg-white text-navy-800 hover:bg-cream-100"
          }`}
        >
          <User className="h-4 w-4" />
          <span>Profile &amp; Address</span>
        </button>
      </div>

      <div className="mt-6">
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-cream-200 bg-white p-10 text-center">
                <p className="font-display text-lg font-bold text-navy-900">
                  No orders yet
                </p>
                <Link
                  href="/shop"
                  className="mt-4 inline-block rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-cream-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-3">
                    <div>
                      <Link
                        href={`/orders/${order.orderNumber}`}
                        className="font-mono text-sm font-bold text-navy-900 hover:text-gold-600"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-navy-800/60">
                        Placed on{" "}
                        {new Date(order.createdAt).toLocaleDateString()} •{" "}
                        {PAYMENT_METHOD_LABELS[order.paymentMethod] ??
                          order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${
                          ORDER_STATUS_STYLES[order.status] ?? ""
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="text-sm font-bold text-navy-900">
                        {formatPKR(order.total)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-navy-800/80">
                    {order.items.map((item) => (
                      <span
                        key={item.id}
                        className="rounded-lg bg-cream-50 px-3 py-1.5"
                      >
                        {item.productName} × {item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "wishlist" && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-cream-200 bg-white p-10 text-center text-sm text-navy-800/70">
                Your wishlist is empty. Click the heart icon on any product to save it here.
              </div>
            ) : (
              wishlist.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center gap-4 rounded-2xl border border-cream-200 bg-white p-4"
                >
                  <img
                    src={w.product.image}
                    alt={w.product.name}
                    className="h-20 w-20 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <Link
                      href={`/products/${w.product.slug}`}
                      className="font-display text-sm font-bold text-navy-900 hover:text-gold-600"
                    >
                      {w.product.name}
                    </Link>
                    <p className="mt-1 text-sm font-bold text-gold-600">
                      {formatPKR(w.product.price)}
                    </p>
                    <button
                      onClick={() =>
                        addToCart({
                          productId: w.product.id,
                          slug: w.product.slug,
                          name: w.product.name,
                          price: w.product.price,
                          image: w.product.image,
                          stock: w.product.stock,
                        })
                      }
                      className="mt-2 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-gold-300"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl space-y-4 rounded-2xl border border-cream-200 bg-white p-6"
          >
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                Default Shipping Address
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-gold-300 transition hover:bg-navy-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
