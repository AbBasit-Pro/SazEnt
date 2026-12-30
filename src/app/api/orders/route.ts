import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAuth } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations";
import { sendNewOrderEmails } from "@/lib/email";

export async function GET() {
  try {
    const session = await requireAuth();

    const orders = await prisma.order.findMany({
      where: session.role === "ADMIN" ? {} : { userId: session.userId },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ orders });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your checkout details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Verify payment method is enabled in PaymentConfig
    const paymentConfig = await prisma.paymentConfig.findUnique({
      where: { method: data.paymentMethod },
    });
    if (paymentConfig && !paymentConfig.enabled) {
      return NextResponse.json(
        { error: "Selected payment method is currently disabled." },
        { status: 400 }
      );
    }

    const productIds = data.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;

    const orderItemsData: {
      productId: string;
      productName: string;
      productImage: string;
      price: number;
      quantity: number;
    }[] = [];

    for (const item of data.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new Error(`PRODUCT_UNAVAILABLE:${item.productId}`);
      }
      if (product.stock < item.quantity) {
        throw new Error(
          `INSUFFICIENT_STOCK:${product.name} (only ${product.stock} left)`
        );
      }

      subtotal += product.price * item.quantity;
      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const isPakistan = data.country.trim().toLowerCase() === "pakistan";
    const shippingFee = isPakistan ? (subtotal >= 5000 ? 0 : 250) : 3500;
    const total = subtotal + shippingFee;

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `SAZ-${new Date().getFullYear()}-${Date.now()
      .toString()
      .slice(-4)}${randomSuffix}`;

    const createdOrder = await prisma.order.create({
      data: {
        orderNumber,
        userId: session?.userId ?? null,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        shippingAddress: data.shippingAddress,
        city: data.city,
        country: data.country,
        notes: data.notes || null,
        paymentMethod: data.paymentMethod,
        paymentStatus: "PENDING",
        transactionId: data.transactionId || null,
        paymentScreenshot: data.paymentScreenshot || null,
        status: "PENDING",
        subtotal,
        shippingFee,
        total,
      },
    });

    const items = [];
    for (const item of orderItemsData) {
      const createdItem = await prisma.orderItem.create({
        data: {
          ...item,
          orderId: createdOrder.id,
        },
      });
      items.push(createdItem);
    }

    const order = { ...createdOrder, items };

    for (const item of data.items) {
      const product = productMap.get(item.productId);
      if (!product) continue;
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: Math.max(0, product.stock - item.quantity) },
      });
    }

    // Send order confirmation & tracking emails to info@sazenterprises.com + customer
    await sendNewOrderEmails({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      shippingAddress: order.shippingAddress,
      city: order.city,
      country: order.country,
      notes: order.notes,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      transactionId: order.transactionId,
      status: order.status,
      subtotal: order.subtotal,
      shippingFee: order.shippingFee,
      total: order.total,
      items: order.items,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: `Insufficient stock for ${err.message.split(":")[1]}` },
        { status: 400 }
      );
    }
    if (err instanceof Error && err.message.startsWith("PRODUCT_UNAVAILABLE:")) {
      return NextResponse.json(
        { error: "One or more products in your cart are no longer available." },
        { status: 400 }
      );
    }
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Unable to place order. Please try again." },
      { status: 500 }
    );
  }
}
