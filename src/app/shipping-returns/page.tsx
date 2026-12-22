export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-navy-900">
        Shipping &amp; Returns
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-navy-800/80">
        <div>
          <h2 className="font-display text-lg font-bold text-navy-900">
            Pakistan Delivery (Cash on Delivery, Easypaisa, JazzCash, Bank Transfer)
          </h2>
          <p className="mt-1">
            Orders across Pakistan are dispatched within 24 hours from
            Gujranwala and typically arrive in 2–4 business days. Standard
            shipping is PKR 250, and <strong>FREE on orders above PKR 5,000</strong>.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-navy-900">
            Worldwide Orders (Bank Transfer)
          </h2>
          <p className="mt-1">
            International orders are shipped via tracked courier after Bank
            Transfer verification. Flat international shipping is PKR 3,500.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-navy-900">
            Returns &amp; Replacements
          </h2>
          <p className="mt-1">
            If your item arrives damaged or incorrect, contact us on WhatsApp at{" "}
            <strong>+92 332 5148507</strong> within 48 hours of delivery with
            photos for an immediate replacement or refund.
          </p>
        </div>
      </div>
    </div>
  );
}
