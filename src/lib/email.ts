import { formatPKR, PAYMENT_METHOD_LABELS } from "./format";

export interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  country: string;
  notes?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string | null;
  status: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  items: {
    productName: string;
    price: number;
    quantity: number;
  }[];
}

function getAppUrl(): string {
  const envUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.VERCEL_URL ||
    "http://localhost:3000";
  return envUrl.startsWith("http") ? envUrl.replace(/\/$/, "") : `https://${envUrl}`;
}

function getAdminNotifyEmail(): string {
  return process.env.ORDER_NOTIFY_EMAIL?.trim() || "info@sazenterprises.com";
}

function getFromEmail(): string {
  return (
    process.env.EMAIL_FROM?.trim() ||
    "Phoenix by Saz Enterprises <onboarding@resend.dev>"
  );
}

async function sendEmail({
  to,
  subject,
  html,
  replyTo,
}: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();

  if (!resendKey) {
    console.info(
      `[Email skipped — RESEND_API_KEY not set] To: ${Array.isArray(to) ? to.join(", ") : to} | Subject: ${subject}`
    );
    return { sent: false, reason: "RESEND_API_KEY_NOT_CONFIGURED" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: getFromEmail(),
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error("[Resend email error]:", res.status, errBody);
      return { sent: false, reason: errBody };
    }

    return { sent: true };
  } catch (err) {
    console.error("[Email send exception]:", err);
    return { sent: false, reason: String(err) };
  }
}

function buildItemsTable(items: OrderEmailData["items"]): string {
  const rows = items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;font-size:13px;color:#111;">${item.productName}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;font-size:13px;color:#111;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e5e5;font-size:13px;color:#111;text-align:right;font-weight:600;">${formatPKR(item.price * item.quantity)}</td>
      </tr>`
    )
    .join("");

  return `
    <table style="width:100%;border-collapse:collapse;margin-top:16px;">
      <thead>
        <tr style="background:#f5f5f5;">
          <th style="padding:10px 12px;text-align:left;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#333;">Product</th>
          <th style="padding:10px 12px;text-align:center;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#333;">Qty</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#333;">Amount</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

export async function sendNewOrderEmails(order: OrderEmailData) {
  const appUrl = getAppUrl();
  const trackUrl = `${appUrl}/orders/${encodeURIComponent(order.orderNumber)}`;
  const adminUrl = `${appUrl}/admin`;
  const paymentLabel =
    PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod;
  const adminEmail = getAdminNotifyEmail();

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e5e5;background:#ffffff;">
      <div style="background:#000000;color:#ffffff;padding:24px;text-align:center;">
        <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d4af37;">Phoenix by Saz Enterprises</p>
        <h1 style="margin:8px 0 0;font-size:20px;letter-spacing:0.08em;text-transform:uppercase;">New Order Received</h1>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 12px;font-size:14px;color:#111;">
          Order <strong>${order.orderNumber}</strong> has been placed by <strong>${order.customerName}</strong>.
        </p>
        <div style="background:#f7f7f7;border:1px solid #e5e5e5;padding:14px;font-size:13px;line-height:1.7;color:#222;">
          <div><strong>Order #:</strong> ${order.orderNumber}</div>
          <div><strong>Customer:</strong> ${order.customerName}</div>
          <div><strong>Phone / WhatsApp:</strong> ${order.customerPhone}</div>
          <div><strong>Email:</strong> ${order.customerEmail}</div>
          <div><strong>Address:</strong> ${order.shippingAddress}, ${order.city}, ${order.country}</div>
          <div><strong>Payment Method:</strong> ${paymentLabel}</div>
          ${order.transactionId ? `<div><strong>Transaction ID (TID):</strong> ${order.transactionId}</div>` : ""}
          <div><strong>Status:</strong> ${order.status} / Payment: ${order.paymentStatus}</div>
          ${order.notes ? `<div><strong>Customer Notes:</strong> ${order.notes}</div>` : ""}
        </div>

        ${buildItemsTable(order.items)}

        <div style="margin-top:16px;text-align:right;font-size:13px;color:#333;line-height:1.8;">
          <div>Subtotal: <strong>${formatPKR(order.subtotal)}</strong></div>
          <div>Shipping: <strong>${order.shippingFee === 0 ? "FREE" : formatPKR(order.shippingFee)}</strong></div>
          <div style="font-size:16px;color:#000;margin-top:4px;">Total: <strong>${formatPKR(order.total)}</strong></div>
        </div>

        <div style="margin-top:24px;text-align:center;">
          <a href="${adminUrl}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:12px 24px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;margin:4px;">Manage in Admin App</a>
          <a href="${trackUrl}" style="display:inline-block;border:1px solid #000;color:#000;text-decoration:none;padding:11px 22px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;margin:4px;">View Tracking Page</a>
        </div>
      </div>
    </div>`;

  const customerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e5e5;background:#ffffff;">
      <div style="background:#000000;color:#ffffff;padding:24px;text-align:center;">
        <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d4af37;">Phoenix by Saz Enterprises</p>
        <h1 style="margin:8px 0 0;font-size:20px;letter-spacing:0.08em;text-transform:uppercase;">Order Confirmed</h1>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 12px;font-size:14px;color:#111;">
          Assalam-o-Alaikum <strong>${order.customerName}</strong>, thank you for your order!
        </p>
        <p style="margin:0 0 16px;font-size:13px;color:#444;line-height:1.6;">
          Your order <strong>${order.orderNumber}</strong> has been received and our team will verify your <strong>${paymentLabel}</strong> payment shortly.
        </p>

        ${buildItemsTable(order.items)}

        <div style="margin-top:16px;text-align:right;font-size:14px;color:#000;">
          Total: <strong>${formatPKR(order.total)}</strong>
        </div>

        <div style="margin-top:24px;text-align:center;">
          <a href="${trackUrl}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:12px 26px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;">Track Your Order</a>
        </div>
        <p style="margin-top:20px;font-size:12px;color:#666;text-align:center;">
          Need help? Email <a href="mailto:${adminEmail}" style="color:#000;">${adminEmail}</a> or WhatsApp <strong>+92 332 5148507</strong>.
        </p>
      </div>
    </div>`;

  await Promise.allSettled([
    sendEmail({
      to: adminEmail,
      subject: `New Order ${order.orderNumber} — ${formatPKR(order.total)} (${order.customerName})`,
      html: adminHtml,
      replyTo: order.customerEmail,
    }),
    sendEmail({
      to: order.customerEmail,
      subject: `Order Confirmed: ${order.orderNumber} — Phoenix by Saz Enterprises`,
      html: customerHtml,
      replyTo: adminEmail,
    }),
  ]);
}

export async function sendOrderStatusUpdateEmail(order: {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: string;
  paymentStatus: string;
  total: number;
}) {
  const appUrl = getAppUrl();
  const trackUrl = `${appUrl}/orders/${encodeURIComponent(order.orderNumber)}`;
  const adminEmail = getAdminNotifyEmail();

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e5e5;background:#ffffff;">
      <div style="background:#000000;color:#ffffff;padding:22px;text-align:center;">
        <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d4af37;">Order Status Update</p>
        <h1 style="margin:8px 0 0;font-size:18px;">${order.orderNumber}</h1>
      </div>
      <div style="padding:24px;font-size:13px;line-height:1.7;color:#222;">
        <p>Dear <strong>${order.customerName}</strong>,</p>
        <p>Your order status has been updated:</p>
        <div style="background:#f7f7f7;border:1px solid #e5e5e5;padding:14px;">
          <div><strong>Order Status:</strong> ${order.status}</div>
          <div><strong>Payment Status:</strong> ${order.paymentStatus}</div>
          <div><strong>Total:</strong> ${formatPKR(order.total)}</div>
        </div>
        <div style="margin-top:22px;text-align:center;">
          <a href="${trackUrl}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:12px 24px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;">Track Order</a>
        </div>
      </div>
    </div>`;

  await Promise.allSettled([
    sendEmail({
      to: order.customerEmail,
      subject: `Order ${order.orderNumber} Update: ${order.status}`,
      html,
      replyTo: adminEmail,
    }),
    sendEmail({
      to: adminEmail,
      subject: `[Admin] Order ${order.orderNumber} updated → ${order.status} (${order.paymentStatus})`,
      html,
    }),
  ]);
}

export async function sendContactNotificationEmail(msg: {
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}) {
  const adminEmail = getAdminNotifyEmail();
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e5e5;background:#ffffff;">
      <div style="background:#000000;color:#ffffff;padding:20px;text-align:center;">
        <h2 style="margin:0;font-size:16px;letter-spacing:0.14em;text-transform:uppercase;">New Contact Message</h2>
      </div>
      <div style="padding:24px;font-size:13px;line-height:1.7;color:#222;">
        <div><strong>Name:</strong> ${msg.name}</div>
        <div><strong>Email:</strong> ${msg.email}</div>
        ${msg.phone ? `<div><strong>Phone / WhatsApp:</strong> ${msg.phone}</div>` : ""}
        <div><strong>Subject:</strong> ${msg.subject}</div>
        <hr style="border:none;border-top:1px solid #e5e5e5;margin:16px 0;" />
        <p style="white-space:pre-wrap;margin:0;">${msg.message}</p>
      </div>
    </div>`;

  return sendEmail({
    to: adminEmail,
    subject: `Contact Form: ${msg.subject} (${msg.name})`,
    html,
    replyTo: msg.email,
  });
}
