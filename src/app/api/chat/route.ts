import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500),
});

const chatRequestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(20),
});

// In-memory cache (5 minutes) so store context loads in 0ms on subsequent chats
let cachedContext: { text: string; expiresAt: number } | null = null;

async function getStoreContext(): Promise<string> {
  if (cachedContext && Date.now() < cachedContext.expiresAt) {
    return cachedContext.text;
  }

  let productsText = "Unable to load live products right now.";
  let categoriesText = "Oils, Herbs & Vitamins, Vintage Art";
  let paymentsText =
    "Easypaisa, JazzCash, and Bank Transfer (Cash on Delivery is NOT available).";

  try {
    const [categories, products, payments] = await Promise.all([
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: { name: true, slug: true, description: true },
      }),
      prisma.product.findMany({
        where: { active: true },
        orderBy: { createdAt: "asc" },
        select: {
          name: true,
          slug: true,
          price: true,
          compareAtPrice: true,
          stock: true,
          shortDescription: true,
          description: true,
          highlights: true,
          gallery: true,
          category: { select: { name: true } },
        },
      }),
      prisma.paymentConfig.findMany({
        where: { enabled: true },
        select: {
          method: true,
          label: true,
          bankName: true,
          accountTitle: true,
          accountNumber: true,
          iban: true,
          instructions: true,
        },
      }),
    ]);

    if (categories.length > 0) {
      categoriesText = categories
        .map(
          (c) =>
            `- ${c.name} (/shop?category=${c.slug})${c.description ? `: ${c.description}` : ""}`
        )
        .join("\n");
    }

    if (products.length > 0) {
      productsText = products
        .map((p) => {
          const designsCount = p.gallery?.length > 1 ? ` | ${p.gallery.length} selectable designs` : "";
          const oldPrice = p.compareAtPrice ? ` (Was PKR ${p.compareAtPrice})` : "";
          const stockStatus = p.stock > 0 ? `In Stock (${p.stock})` : "Out of Stock";
          const highlights = p.highlights?.length ? `\n  Highlights: ${p.highlights.join("; ")}` : "";
          return `- **${p.name}** (${p.category?.name ?? "General"})${designsCount}
  Price: PKR ${p.price}${oldPrice} | ${stockStatus}
  Link: /products/${p.slug}
  Summary: ${p.shortDescription}${highlights}`;
        })
        .join("\n\n");
    }

    if (payments.length > 0) {
      paymentsText = payments
        .map((pm) => {
          const details = [
            pm.bankName ? `Bank/Provider: ${pm.bankName}` : "",
            pm.accountTitle ? `Title: ${pm.accountTitle}` : "",
            pm.accountNumber ? `Account/Number: ${pm.accountNumber}` : "",
            pm.iban ? `IBAN: ${pm.iban}` : "",
          ]
            .filter(Boolean)
            .join(" | ");
          return `- **${pm.label}** (${pm.method})${details ? `\n  ${details}` : ""}\n  Instructions: ${pm.instructions}`;
        })
        .join("\n\n");
    }
  } catch (err) {
    console.error("Chatbot DB context load error:", err);
  }

  const text = `You are the official AI Shopping Assistant for **Phoenix by Saz Enterprises**.
Answer customer questions politely, concisely, and accurately ONLY using the store information below.
Match the customer's language automatically (Urdu script, Roman Urdu, or English).
Never invent prices, discounts, or products not listed below. If asked something unrelated to the store, politely steer back to Phoenix by Saz Enterprises products and support.

### STORE INFORMATION
- Brand: Phoenix by Saz Enterprises
- Headquarters: Gujranwala, Punjab, Pakistan
- Official Email: info@sazenterprises.com
- WhatsApp: +92 332 5148507 (https://wa.me/923325148507)
- Shipping:
  - Pakistan: PKR 250 standard delivery (FREE on orders above PKR 5,000). Delivery in 2–4 business days.
  - Worldwide: PKR 3,500 flat shipping via Bank Transfer.
- Payment Policy: ONLY Easypaisa, JazzCash, and Bank Transfer are accepted. Cash on Delivery (COD) is NOT available.
- Returns: Report damaged/incorrect parcels within 48 hours on WhatsApp (+92 332 5148507) with photos.
- Note for Bank Transfer / Easypaisa / JazzCash: During checkout, customers must enter their Transaction ID (TID) / Reference Number AND upload a screenshot of the payment receipt.

### CATEGORIES
${categoriesText}

### LIVE PRODUCTS
${productsText}

### PAYMENT METHODS
${paymentsText}

### HELPFUL LINKS
- All Products: /shop
- Checkout: /checkout
- Track Orders / Account: /account
- Contact Us: /contact
- Shipping & Returns: /shipping-returns`;

  cachedContext = {
    text,
    expiresAt: Date.now() + 5 * 60_000,
  };

  return text;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid chat message format." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const systemPrompt = await getStoreContext();

    if (!apiKey) {
      return NextResponse.json({
        reply:
          "Assalam-o-Alaikum! Our AI assistant is almost ready — please add your free Google Gemini API key as `GEMINI_API_KEY` in the project `.env` file and restart the server. Meanwhile, feel free to contact us on WhatsApp (+92 332 5148507) or email info@sazenterprises.com!",
        missingKey: true,
      });
    }

    const contents = parsed.data.messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const primaryModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
    const modelsToTry = Array.from(
      new Set([
        primaryModel,
        "gemini-flash-lite-latest",
        "gemini-3.5-flash",
      ])
    );

    let lastError: unknown = null;
    for (const model of modelsToTry) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const generationConfig: Record<string, unknown> = {
          temperature: 0.4,
          maxOutputTokens: 300,
        };

        const geminiRes = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemPrompt }],
            },
            contents,
            generationConfig,
          }),
        });

        const data = await geminiRes.json();

        if (geminiRes.ok) {
          const reply =
            data?.candidates?.[0]?.content?.parts
              ?.map((part: { text?: string }) => part.text ?? "")
              .join("")
              .trim() ||
            "Sorry, I couldn't generate a response. Please reach us on WhatsApp at +92 332 5148507.";
          return NextResponse.json({ reply, model });
        }

        lastError = data;
        console.error(`Gemini API error (${model}):`, data);

        // Only fall back to next model on transient overload / rate limit / unavailable
        if (![404, 429, 500, 503, 504].includes(geminiRes.status)) {
          break;
        }
      } catch (fetchErr) {
        lastError = fetchErr;
        console.error(`Gemini request failed/timed out (${model}):`, fetchErr);
      } finally {
        clearTimeout(timeoutId);
      }
    }

    return NextResponse.json({
      reply:
        "Hamara AI assistant is waqt high traffic ki wajah se thora busy hai. Baraye meherbani kuch seconds baad dobara koshish karein, ya seedha WhatsApp (+92 332 5148507) ya email (info@sazenterprises.com) par rabta karein!",
      temporaryUnavailable: true,
      details:
        lastError && typeof lastError === "object" && "error" in lastError
          ? (lastError as { error?: { message?: string } }).error?.message
          : undefined,
    });
  } catch (err) {
    console.error("POST /api/chat error:", err);
    return NextResponse.json(
      { error: "Unable to process chat request right now." },
      { status: 500 }
    );
  }
}
