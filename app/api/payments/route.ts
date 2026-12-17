import { NextResponse } from "next/server";
import { dbStore, PaymentMethodType } from "@/lib/db-store";
import { createMidtransTransaction } from "@/lib/midtrans";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      orderId,
      paymentMethod = "QRIS",
      paymentDetails = {},
      userId,
      userName,
      userEmail,
      simulateSuccess = false,
    } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const order = await dbStore.getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Attach authentic user credentials to order if available
    if (userId) {
      order.userId = userId.split("_tab_")[0];
    } else if (order.userId) {
      order.userId = order.userId.split("_tab_")[0];
    }
    if (userName && (!order.userName || order.userName === "Customer Theaterly")) {
      order.userName = userName;
    }
    if (userEmail && (!order.userEmail || order.userEmail === "user@theaterly.com")) {
      order.userEmail = userEmail;
    }

    const settings = await dbStore.getPaymentSettings();

    // 1. BAYAR DI TEMPAT (ON-SITE CASH)
    // Surcharge increases the ticket price as requested by the user
    if (paymentMethod === "PAY_ON_SITE") {
      if (!settings.payOnSite.enabled) {
        return NextResponse.json(
          { error: "Metode pembayaran di tempat sedang dinonaktifkan oleh penyelenggara." },
          { status: 400 }
        );
      }

      const ticketCount = order.items.length || 1;
      const baseAmount = order.baseAmount || order.totalAmount;
      const onSiteSurcharge =
        settings.payOnSite.surchargeType === "FIXED"
          ? settings.payOnSite.surchargeAmount * ticketCount
          : Math.round(baseAmount * (settings.payOnSite.surchargeAmount / 100));

      const newTotal = baseAmount + onSiteSurcharge;

      const updatedOrder = await dbStore.updateOrderStatus(orderId, "ON_SITE_PENDING", {
        paymentMethod: "PAY_ON_SITE",
        baseAmount,
        onSiteSurcharge,
        totalAmount: newTotal,
        paymentDetails: {
          ...paymentDetails,
          venueCounter: settings.payOnSite.venueCounterName,
          instructions: settings.payOnSite.instructions,
          surchargePerTicket:
            settings.payOnSite.surchargeType === "FIXED"
              ? settings.payOnSite.surchargeAmount
              : Math.round((baseAmount / ticketCount) * (settings.payOnSite.surchargeAmount / 100)),
          confirmedAt: new Date().toISOString(),
        },
      });

      return NextResponse.json({
        success: true,
        method: "PAY_ON_SITE",
        order: updatedOrder,
        message: "Pesanan berhasil dibuat! Silakan lakukan pembayaran di loket venue sebelum pertunjukan.",
      });
    }

    // 2. DIGITAL PAYMENT (QRIS, BANK_TRANSFER, EWALLET)
    if (["QRIS", "BANK_TRANSFER", "EWALLET"].includes(paymentMethod)) {
      const updatedOrder = await dbStore.updateOrderStatus(orderId, "PAID", {
        paymentMethod: paymentMethod as PaymentMethodType,
        baseAmount: order.baseAmount || order.totalAmount,
        onSiteSurcharge: 0,
        totalAmount: order.baseAmount || order.totalAmount,
        paymentDetails: {
          ...paymentDetails,
          paidAt: new Date().toISOString(),
        },
      });

      return NextResponse.json({
        success: true,
        method: paymentMethod,
        order: updatedOrder,
        message: "Pembayaran berhasil diverifikasi! E-Tiket Anda telah terbit.",
      });
    }

    // 3. MIDTRANS FALLBACK OR INSTANT SIMULATION
    if (simulateSuccess) {
      const updatedOrder = await dbStore.updateOrderStatus(orderId, "PAID", {
        paymentMethod: "QRIS",
        paymentDetails: { gateway: "MIDTRANS_SIMULATION", paidAt: new Date().toISOString() },
      });
      return NextResponse.json({
        success: true,
        message: "Pembayaran berhasil diverifikasi",
        order: updatedOrder,
      });
    }

    // Call Midtrans Snap API
    const snapResult = await createMidtransTransaction({
      orderId: order.orderNumber,
      grossAmount: order.totalAmount,
      customerDetails: {
        firstName: order.userName || "Customer",
        email: order.userEmail || "user@theaterly.com",
      },
      itemDetails: order.items.map((item) => ({
        id: item.seatId,
        price: item.price,
        quantity: 1,
        name: `Kursi ${item.seatNumber} (${item.seatType})`,
      })),
    });

    return NextResponse.json({
      success: true,
      token: snapResult.token,
      redirect_url: snapResult.redirect_url,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Payment processing error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
