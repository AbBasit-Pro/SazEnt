import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  formatPKR,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_STYLES,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Order Confirmed
          </span>
          <h1 className="font-display mt-1 text-3xl font-bold text-navy-900">
            Thank You, {order.customerName}!
          </h1>
          <p className="mt-2 text-sm text-navy-800/75">
            Order Number:{" "}
            <strong className="font-mono text-navy-900">
              {order.orderNumber}
            </strong>
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                ORDER_STATUS_STYLES[order.status] ?? ""
              }`}
            >
              Order: {order.status}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                PAYMENT_STATUS_STYLES[order.paymentStatus] ?? ""
              }`}
            >
              Payment: {order.paymentStatus}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-2xl border border-cream-200 bg-cream-50 p-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navy-800/60">
              Shipping Address
            </p>
            <p className="mt-1 font-semibold text-navy-900">
              {order.customerName}
            </p>
            <p className="text-navy-800/80">{order.shippingAddress}</p>
            <p className="text-navy-800/80">
              {order.city}, {order.country}
            </p>
            <p className="text-navy-800/80">{order.customerPhone}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navy-800/60">
              Payment Details
            </p>
            <p className="mt-1 font-semibold text-navy-900">
              {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
            </p>
            {order.transactionId && (
              <p className="mt-1 text-xs text-navy-800/80">
                TID / Ref:{" "}
                <span className="font-mono font-bold">
                  {order.transactionId}
                </span>
              </p>
            )}
            <p className="mt-2 text-lg font-bold text-navy-900">
              Total: {formatPKR(order.total)}
            </p>
            {order.paymentScreenshot && (
              <div className="mt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-navy-700/70">
                  Uploaded Payment Receipt
                </p>
                <img
                  src={order.paymentScreenshot}
                  alt="Payment Receipt"
                  className="mt-1.5 h-28 w-auto rounded-xl border border-cream-200 object-cover shadow-xs"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-navy-900">
            <Package className="h-4 w-4 text-gold-600" />
            Items Ordered
          </h3>
          <div className="mt-3 divide-y divide-cream-200 rounded-2xl border border-cream-200">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="h-12 w-12 rounded-lg object-cover bg-cream-100"
                  />
                  <div>
                    <p className="font-semibold text-navy-900">
                      {item.productName}
                    </p>
                    <p className="text-xs text-navy-800/65">
                      Qty: {item.quantity} × {formatPKR(item.price)}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-navy-900">
                  {formatPKR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href={`https://wa.me/923325148507?text=${encodeURIComponent(
              `Assalam-o-Alaikum Saz Enterprises! I just placed order ${order.orderNumber} (${formatPKR(order.total)}).`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Confirm on WhatsApp</span>
          </a>
          <Link
            href="/shop"
            className="rounded-xl bg-navy-900 px-6 py-3 text-sm font-semibold text-gold-300 transition hover:bg-navy-800"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
