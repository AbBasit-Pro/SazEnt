import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { paymentConfigSchema } from "@/lib/validations";
import { PaymentMethod } from "@prisma/client";

export async function GET() {
  try {
    const configs = await prisma.paymentConfig.findMany({
      orderBy: { method: "asc" },
    });
    return NextResponse.json({ configs });
  } catch (err) {
    console.error("GET /api/settings/payments error:", err);
    return NextResponse.json(
      { error: "Failed to load payment settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const method = body?.method as PaymentMethod;

    if (!["BANK_TRANSFER", "EASYPAISA", "JAZZCASH", "COD"].includes(method)) {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400 }
      );
    }

    const parsed = paymentConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const config = await prisma.paymentConfig.upsert({
      where: { method },
      update: {
        label: parsed.data.label,
        enabled: parsed.data.enabled,
        accountTitle: parsed.data.accountTitle || "",
        accountNumber: parsed.data.accountNumber || "",
        bankName: parsed.data.bankName || "",
        iban: parsed.data.iban || "",
        instructions: parsed.data.instructions,
      },
      create: {
        method,
        label: parsed.data.label,
        enabled: parsed.data.enabled,
        accountTitle: parsed.data.accountTitle || "",
        accountNumber: parsed.data.accountNumber || "",
        bankName: parsed.data.bankName || "",
        iban: parsed.data.iban || "",
        instructions: parsed.data.instructions,
      },
    });

    return NextResponse.json({ config });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    console.error("PATCH /api/settings/payments error:", err);
    return NextResponse.json(
      { error: "Failed to update payment configuration." },
      { status: 500 }
    );
  }
}
