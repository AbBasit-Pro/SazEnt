"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  ImagePlus,
  Lock,
  Smartphone,
  Trash2,
  Truck,
  Wallet,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPKR } from "@/lib/format";

interface PaymentConfig {
  id: string;
  method: "BANK_TRANSFER" | "EASYPAISA" | "JAZZCASH" | "COD";
  label: string;
  enabled: boolean;
  accountTitle?: string | null;
  accountNumber?: string | null;
  bankName?: string | null;
  iban?: string | null;
  instructions: string;
}

const DEFAULT_PAYMENTS: PaymentConfig[] = [
  {
    id: "bank",
    method: "BANK_TRANSFER",
    label: "Bank Transfer (Pakistan & Worldwide)",
    enabled: true,
    bankName: "Meezan Bank Limited",
    accountTitle: "Saz Enterprises by Phoenix",
    accountNumber: "0104-0105892341",
    iban: "PK42MEZN0001040105892341",
    instructions:
      "Transfer the total amount and enter your Transaction Reference below.",
  },
  {
    id: "easypaisa",
    method: "EASYPAISA",
    label: "Easypaisa Mobile Wallet",
    enabled: true,
    accountTitle: "Saz Enterprises",
    accountNumber: "0332-5148507",
    instructions:
      "Send via Easypaisa to 0332-5148507 and enter your TID below.",
  },
  {
    id: "jazzcash",
    method: "JAZZCASH",
    label: "JazzCash Mobile Wallet",
    enabled: true,
    accountTitle: "Saz Enterprises",
    accountNumber: "0332-5148507",
    instructions:
      "Send via JazzCash to 0332-5148507 and enter your TID below.",
  },
  {
    id: "cod",
    method: "COD",
    label: "Cash on Delivery (Pakistan Only)",
    enabled: true,
    instructions: "Pay cash at your doorstep when your order arrives.",
  },
];

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, user, showToast } = useStore();
  const router = useRouter();

  const [paymentConfigs, setPaymentConfigs] =
    useState<PaymentConfig[]>(DEFAULT_PAYMENTS);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Pakistan");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "BANK_TRANSFER" | "EASYPAISA" | "JAZZCASH" | "COD"
  >("COD");
  const [transactionId, setTransactionId] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState("");
  const [screenshotName, setScreenshotName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Screenshot image must be under 5 MB.");
      return;
    }
    setError(null);
    setScreenshotName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPaymentScreenshot(canvas.toDataURL("image/jpeg", 0.82));
        } else {
          setPaymentScreenshot(String(reader.result || ""));
        }
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerPhone((prev) => prev || user.phone || "");
      setShippingAddress((prev) => prev || user.address || "");
      setCity((prev) => prev || user.city || "");
    }
  }, [user]);

  useEffect(() => {
    fetch("/api/settings/payments")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.configs) && data.configs.length > 0) {
          setPaymentConfigs(data.configs);
        }
      })
      .catch(() => {});
  }, []);

  const isPakistan = country.trim().toLowerCase() === "pakistan";
  const shippingFee = isPakistan ? (cartSubtotal >= 5000 ? 0 : 250) : 3500;
  const total = cartSubtotal + shippingFee;

  const activeConfig = paymentConfigs.find((c) => c.method === paymentMethod);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          city,
          country,
          notes,
          paymentMethod,
          transactionId: paymentMethod === "COD" ? "" : transactionId,
          paymentScreenshot: paymentMethod === "COD" ? "" : paymentScreenshot,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your details.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      clearCart();
      showToast("Order placed successfully!");
      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-navy-900">
          Your Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-navy-800/75">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-xl bg-navy-900 px-6 py-3 text-sm font-semibold text-gold-300"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-cream-200 pb-5">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Secure Checkout
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold text-navy-900">
          Complete Your Order
        </h1>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-12">
        {/* Left: Shipping + Payment */}
        <div className="space-y-8 lg:col-span-7">
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-xl font-bold text-navy-900">
              1. Shipping &amp; Contact Information
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
                {fieldErrors.customerName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.customerName[0]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
                {fieldErrors.customerEmail && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.customerEmail[0]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+92 3XX XXXXXXX"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
                {fieldErrors.customerPhone && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.customerPhone[0]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Country *
                </label>
                <select
                  value={country}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setCountry(nextCountry);
                    if (nextCountry !== "Pakistan" && paymentMethod === "COD") {
                      setPaymentMethod("BANK_TRANSFER");
                    }
                  }}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                >
                  <option value="Pakistan">Pakistan</option>
                  <option value="United Arab Emirates">
                    United Arab Emirates
                  </option>
                  <option value="Saudi Arabia">Saudi Arabia</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="Other">Other (Worldwide)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  City *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Gujranwala, Lahore, Karachi"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.city[0]}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Complete Shipping Address *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="House / Flat #, Street, Sector / Town, Landmark"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
                {fieldErrors.shippingAddress && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.shippingAddress[0]}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                  Order Notes (optional)
                </label>
                <input
                  type="text"
                  placeholder="Delivery timing preference or gift note"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-xl font-bold text-navy-900">
              2. Payment Method
            </h2>
            <p className="mt-1 text-xs text-navy-800/70">
              Choose Bank Transfer, Easypaisa, JazzCash, or Cash on Delivery.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {paymentConfigs
                .filter((c) => c.enabled)
                .map((cfg) => {
                  const disabledCod =
                    cfg.method === "COD" && !isPakistan;
                  const selected = paymentMethod === cfg.method;
                  return (
                    <button
                      type="button"
                      key={cfg.method}
                      disabled={disabledCod}
                      onClick={() => setPaymentMethod(cfg.method)}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-gold-500 bg-navy-900 text-white shadow-md"
                          : "border-cream-200 bg-cream-50 text-navy-900 hover:border-gold-400"
                      } ${disabledCod ? "cursor-not-allowed opacity-45" : ""}`}
                    >
                      <div className="mt-0.5 text-gold-400">
                        {cfg.method === "BANK_TRANSFER" && (
                          <Building2 className="h-5 w-5" />
                        )}
                        {cfg.method === "EASYPAISA" && (
                          <Smartphone className="h-5 w-5" />
                        )}
                        {cfg.method === "JAZZCASH" && (
                          <Wallet className="h-5 w-5" />
                        )}
                        {cfg.method === "COD" && <Truck className="h-5 w-5" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold">{cfg.label}</p>
                        {disabledCod && (
                          <p className="mt-0.5 text-[11px] text-rose-500">
                            Pakistan orders only
                          </p>
                        )}
                      </div>
                      {selected && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-400" />
                      )}
                    </button>
                  );
                })}
            </div>

            {activeConfig && (
              <div className="mt-5 rounded-xl border border-gold-400/50 bg-cream-100/70 p-4 text-sm text-navy-900">
                <p className="font-bold text-navy-900">
                  {activeConfig.label} Instructions
                </p>
                <p className="mt-1 text-xs leading-relaxed text-navy-800/80">
                  {activeConfig.instructions}
                </p>

                {paymentMethod !== "COD" && (
                  <div className="mt-3 space-y-1.5 rounded-lg bg-white p-3 text-xs">
                    {activeConfig.bankName && (
                      <p>
                        <strong>Bank / Wallet:</strong> {activeConfig.bankName}
                      </p>
                    )}
                    {activeConfig.accountTitle && (
                      <p>
                        <strong>Account Title:</strong>{" "}
                        {activeConfig.accountTitle}
                      </p>
                    )}
                    {activeConfig.accountNumber && (
                      <p>
                        <strong>Account / Mobile #:</strong>{" "}
                        <span className="font-mono font-bold text-navy-900">
                          {activeConfig.accountNumber}
                        </span>
                      </p>
                    )}
                    {activeConfig.iban && (
                      <p>
                        <strong>IBAN:</strong>{" "}
                        <span className="font-mono font-bold text-navy-900">
                          {activeConfig.iban}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                {paymentMethod !== "COD" && (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                        Transaction ID (TID) / Reference Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Enter your Bank Reference or Easypaisa/JazzCash TID"
                        className="mt-1.5 w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                      />
                      {fieldErrors.transactionId && (
                        <p className="mt-1 text-xs text-rose-600">
                          {fieldErrors.transactionId[0]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                        Upload Payment Screenshot (Receipt Photo) *
                      </label>
                      {!paymentScreenshot ? (
                        <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold-400/70 bg-white px-4 py-6 text-center transition hover:border-gold-600 hover:bg-cream-50">
                          <ImagePlus className="h-7 w-7 text-gold-600" />
                          <span className="mt-2 text-xs font-semibold text-navy-900">
                            Click to upload Easypaisa / JazzCash / Bank receipt screenshot
                          </span>
                          <span className="mt-1 text-[11px] text-navy-700/65">
                            PNG, JPG, or WEBP (Max 5MB)
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleScreenshotChange}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <div className="mt-2 flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={paymentScreenshot}
                              alt="Payment Receipt Preview"
                              className="h-16 w-16 rounded-xl border border-cream-200 object-cover"
                            />
                            <div>
                              <p className="text-xs font-bold text-emerald-800">
                                Screenshot Attached
                              </p>
                              <p className="text-[11px] text-navy-700/70 line-clamp-1">
                                {screenshotName || "receipt.jpg"}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentScreenshot("");
                              setScreenshotName("");
                            }}
                            className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                            title="Remove screenshot"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                      {fieldErrors.paymentScreenshot && (
                        <p className="mt-1 text-xs text-rose-600">
                          {fieldErrors.paymentScreenshot[0]}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-navy-900">
              Order Summary
            </h2>

            <div className="mt-5 divide-y divide-cream-200">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-lg object-cover bg-cream-100"
                    />
                    <div>
                      <p className="text-sm font-semibold text-navy-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-navy-800/65">
                        Qty: {item.quantity} × {formatPKR(item.price)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-navy-900">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-cream-200 pt-4 text-sm">
              <div className="flex justify-between text-navy-800/80">
                <span>Subtotal</span>
                <span>{formatPKR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-navy-800/80">
                <span>Shipping ({isPakistan ? "Pakistan" : "Worldwide"})</span>
                <span>
                  {shippingFee === 0 ? "FREE" : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-3 text-lg font-bold text-navy-900">
                <span>Total</span>
                <span>{formatPKR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-4 text-sm font-bold text-gold-300 shadow-lg transition hover:bg-navy-800 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              <span>
                {submitting
                  ? "Placing Order..."
                  : `Place Order • ${formatPKR(total)}`}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
