"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPKR } from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
  } = useStore();

  if (!cartOpen) return null;

  const freeShippingThreshold = 5000;
  const remainingForFree = Math.max(0, freeShippingThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-cream-50 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cream-200 bg-white px-6 py-4 text-navy-950">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-600" />
            <h2 className="font-display text-lg font-bold">Your Shopping Cart</h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="rounded-full p-1.5 text-navy-700 transition hover:bg-cream-100 hover:text-navy-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-cream-200 bg-cream-100 px-6 py-3">
          <p className="text-xs font-medium text-navy-900">
            {remainingForFree === 0
              ? "🎉 You unlocked FREE Cash on Delivery across Pakistan!"
              : `Add ${formatPKR(remainingForFree)} more for FREE shipping in Pakistan`}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-cream-200">
            <div
              className="h-full rounded-full bg-gold-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-cream-200/70 p-5">
                <ShoppingBag className="h-10 w-10 text-navy-800/50" />
              </div>
              <p className="font-display text-lg font-semibold text-navy-900">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-navy-800/70">
                Discover our Super Oil, Organic Vitamin Herbs, and Vintage Paintings.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-6 rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-gold-300 transition hover:bg-navy-800"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-4 rounded-xl border border-cream-200 bg-white p-3 shadow-xs"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-lg object-cover bg-cream-100"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold text-navy-900 hover:text-gold-600 line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-navy-800/40 transition hover:text-rose-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-cream-200 bg-cream-50">
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="p-1.5 text-navy-900 hover:text-gold-600"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-navy-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          className="p-1.5 text-navy-900 hover:text-gold-600"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-navy-900">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-cream-200 bg-white px-6 py-5">
            <div className="flex items-center justify-between text-sm text-navy-800/80">
              <span>Subtotal</span>
              <span className="text-lg font-bold text-navy-900">
                {formatPKR(cartSubtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-navy-800/60">
              Supports Bank Transfer, Easypaisa, JazzCash & Cash on Delivery.
            </p>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3.5 text-sm font-semibold text-gold-300 shadow-lg transition hover:bg-navy-800"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
