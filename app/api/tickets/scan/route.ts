import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { ticketCode, action = "checkin", staffName = "Petugas Scanner", showId } = body;

    if (!ticketCode || typeof ticketCode !== "string") {
      return NextResponse.json(
        { error: "Kode tiket wajib diisi" },
        { status: 400 }
      );
    }

    let cleanCode = ticketCode.trim().toUpperCase();
    if (cleanCode.includes("#")) {
      cleanCode = cleanCode.split("#")[0].trim();
    } else if (cleanCode.includes("?")) {
      cleanCode = cleanCode.split("?")[0].trim();
    }

    // 1. Action: Reset (Useful for testing & demo)
    if (action === "reset") {
      const reset = await dbStore.resetTicketStatus(cleanCode);
      if (!reset) {
        return NextResponse.json(
          { error: "Tiket tidak ditemukan untuk di-reset" },
          { status: 404 }
        );
      }
      const ticket = await dbStore.getTicketByCode(cleanCode);
      const stats = await dbStore.getTicketStats(showId);
      return NextResponse.json({
        success: true,
        message: "Status tiket berhasil di-reset menjadi VALID.",
        ticket,
        stats,
      });
    }

    // 2. Action: Validate only (Peek without marking as used)
    if (action === "validate") {
      const ticket = await dbStore.getTicketByCode(cleanCode);
      if (!ticket) {
        return NextResponse.json({
          success: false,
          reason: "NOT_FOUND",
          message: "Tiket tidak terdaftar di sistem.",
          ticket: null,
        });
      }

      const isWrongShow = showId ? ticket.showId !== showId : false;
      return NextResponse.json({
        success: ticket.status === "VALID",
        reason: ticket.status,
        message:
          ticket.status === "VALID"
            ? "Tiket siap di-check in."
            : `Tiket berstatus ${ticket.status}.`,
        ticket,
        isWrongShow,
      });
    }

    // 3. Action: Settle On-Site Payment & Check-in
    if (action === "settle_and_checkin") {
      const result = await dbStore.settleAndScanTicket(cleanCode, staffName, showId);
      const stats = await dbStore.getTicketStats(showId);
      return NextResponse.json({
        ...result,
        stats,
      });
    }

    // 4. Action: Check-in / Scan (Mark as USED)
    const result = await dbStore.validateAndScanTicket(cleanCode, staffName, showId);
    const stats = await dbStore.getTicketStats(showId);

    return NextResponse.json({
      ...result,
      stats,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Terjadi kesalahan pada server scanner";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const showId = searchParams.get("showId") || undefined;

    const stats = await dbStore.getTicketStats(showId);
    const allTickets = await dbStore.getAllTickets();
    const filtered = showId
      ? allTickets.filter((t) => t.showId === showId)
      : allTickets;

    // Return most recent 15 tickets
    const recentTickets = filtered.slice(0, 15);

    return NextResponse.json({
      stats,
      recentTickets,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal memuat data scanner";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
