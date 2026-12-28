"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DDDDDD] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4.5 w-4.5 text-[#1C1C1C]" strokeWidth={1.5} />
            <h2 className="font-display text-sm text-[#1C1C1C]">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-1 text-[#1C1C1C]/70 transition hover:text-[#1C1C1C]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-[#DDDDDD] bg-[#F7F7F7] px-6 py-3">
          <p className="text-[11px] tracking-[0.08em] text-[#1C1C1C]">
            {remainingForFree === 0
              ? "YOU UNLOCKED FREE SHIPPING IN PAKISTAN"
              : `ADD ${formatPKR(remainingForFree)} MORE FOR FREE SHIPPING`}
          </p>
          <div className="mt-2 h-[2px] w-full bg-[#CFCFCF]">
            <div
              className="h-full bg-[#1C1C1C] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag
                className="mb-4 h-10 w-10 text-[#1C1C1C]/30"
                strokeWidth={1.25}
              />
              <p className="font-display text-sm text-[#1C1C1C]">
                Your Bag Is Empty
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-6 bg-[#1C1C1C] px-8 py-3 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition hover:bg-[#333333]"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#DDDDDD]">
              {cart.map((item) => (
                <div key={item.productId} className="flex gap-4 py-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-20 shrink-0 bg-[#F7F7F7] object-contain p-1"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-xs font-medium uppercase tracking-[0.08em] text-[#1C1C1C] hover:text-[#C09E5A] line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="text-[#1C1C1C]/40 transition hover:text-[#E32C2B]"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-[#DDDDDD]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="p-1.5 text-[#1C1C1C] hover:bg-[#F7F7F7]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-xs font-semibold text-[#1C1C1C]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          className="p-1.5 text-[#1C1C1C] hover:bg-[#F7F7F7]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-[#1C1C1C]">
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
          <div className="border-t border-[#DDDDDD] bg-white px-6 py-5">
            <div className="flex items-center justify-between text-xs tracking-[0.14em] uppercase">
              <span>Subtotal</span>
              <span className="text-base font-semibold text-[#1C1C1C]">
                {formatPKR(cartSubtotal)}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-[#1C1C1C]/60">
              Bank Transfer, Easypaisa, JazzCash &amp; Cash on Delivery.
            </p>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="mt-4 block w-full bg-[#1C1C1C] px-6 py-3.5 text-center text-[11px] font-medium tracking-[0.2em] text-white uppercase transition hover:bg-[#333333]"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
