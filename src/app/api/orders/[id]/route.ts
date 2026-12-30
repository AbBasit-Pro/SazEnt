import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAdmin } from "@/lib/auth";
import { orderUpdateSchema } from "@/lib/validations";
import { sendOrderStatusUpdateEmail } from "@/lib/email";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getSession();

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Allow access if admin, order owner, or if looking up by exact orderNumber (for order confirmation)
    const isAdmin = session?.role === "ADMIN";
    const isOwner = session?.userId && order.userId === session.userId;
    const isByOrderNumber = order.orderNumber === id;

    if (!isAdmin && !isOwner && !isByOrderNumber) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("GET /api/orders/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch order." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = orderUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        ...(parsed.data.status !== undefined && { status: parsed.data.status }),
        ...(parsed.data.paymentStatus !== undefined && {
          paymentStatus: parsed.data.paymentStatus,
        }),
      },
    });

    const items = await prisma.orderItem.findMany({
      where: { orderId: updatedOrder.id },
    });

    await sendOrderStatusUpdateEmail({
      orderNumber: updatedOrder.orderNumber,
      customerName: updatedOrder.customerName,
      customerEmail: updatedOrder.customerEmail,
      status: updatedOrder.status,
      paymentStatus: updatedOrder.paymentStatus,
      total: updatedOrder.total,
    });

    return NextResponse.json({ order: { ...updatedOrder, items } });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}
