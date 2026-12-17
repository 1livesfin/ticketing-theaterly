import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET() {
  try {
    const orders = await dbStore.getOrders();
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { showId, seatIds, userId, userName, userEmail, holderId } = body;

    if (!showId || !seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
      return NextResponse.json({ error: "Show ID and seat IDs are required" }, { status: 400 });
    }

    const order = await dbStore.createOrder({
      showId,
      seatIds,
      userId: userId || "usr_demo",
      holderId,
      userName: userName || "Customer Theaterly",
      userEmail: userEmail || "user@theaterly.com",
    });

    return NextResponse.json({ orderId: order.id, order }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
