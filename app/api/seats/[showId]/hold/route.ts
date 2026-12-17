import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ showId: string }> }
) {
  try {
    const { showId } = await params;
    const body = await req.json();
    const { action, seatId, userId, userName } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "User identity or session ID is required" },
        { status: 400 }
      );
    }

    if (action === "hold") {
      if (!seatId) {
        return NextResponse.json(
          { error: "seatId is required for hold" },
          { status: 400 }
        );
      }

      const res = await dbStore.holdSeat(
        showId,
        seatId,
        userId,
        userName || "Penonton",
        300000 // 5 minutes
      );

      if (!res.success) {
        return NextResponse.json(
          { error: res.error, code: "SEAT_UNAVAILABLE" },
          { status: 409 }
        );
      }

      return NextResponse.json({ success: true, seat: res.seat });
    }

    if (action === "release") {
      if (!seatId) {
        return NextResponse.json(
          { error: "seatId is required for release" },
          { status: 400 }
        );
      }

      const res = await dbStore.releaseSeat(showId, seatId, userId);
      return NextResponse.json({ success: true, seat: res.seat });
    }

    if (action === "release_all") {
      await dbStore.releaseAllUserSeats(showId, userId);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Seat hold action error:", error);
    return NextResponse.json(
      { error: "Failed to process seat hold" },
      { status: 500 }
    );
  }
}
