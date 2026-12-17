import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";
import { verifyMidtransSignature } from "@/lib/midtrans";

export async function POST(req: Request) {
  try {
    const notification = await req.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
    } = notification;

    // Verify signature key in production
    const isValid = verifyMidtransSignature(order_id, status_code, gross_amount, signature_key);
    if (!isValid && process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Invalid signature key" }, { status: 400 });
    }

    // Find order by orderNumber or ID
    const orders = await dbStore.getOrders();
    const order = orders.find((o) => o.orderNumber === order_id || o.id === order_id);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (transaction_status === "capture" || transaction_status === "settlement") {
      if (fraud_status === "challenge") {
        await dbStore.updateOrderStatus(order.id, "PENDING");
      } else {
        await dbStore.updateOrderStatus(order.id, "PAID");
      }
    } else if (
      transaction_status === "cancel" ||
      transaction_status === "deny" ||
      transaction_status === "expire"
    ) {
      await dbStore.updateOrderStatus(order.id, "EXPIRED");
    } else if (transaction_status === "pending") {
      await dbStore.updateOrderStatus(order.id, "PENDING");
    }

    return NextResponse.json({ status: "OK" });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Webhook handler failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
