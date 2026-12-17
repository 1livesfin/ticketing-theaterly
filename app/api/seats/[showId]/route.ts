import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: Request, { params }: { params: Promise<{ showId: string }> }) {
  try {
    const { showId } = await params;
    const seats = await dbStore.getSeatsByShowId(showId);
    return NextResponse.json(seats);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch seats" }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ showId: string }> }) {
  try {
    const { showId } = await params;
    const body = await req.json();
    const { rows, seatsPerRow, vipSeats, regularPrice, vipPrice } = body;

    const seats = await dbStore.updateSeatConfig(
      showId,
      Number(rows) || 5,
      Number(seatsPerRow) || 6,
      Number(vipSeats) || 5,
      Number(regularPrice) || 50000,
      Number(vipPrice) || 100000
    );

    return NextResponse.json(seats);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update seat configuration" }, { status: 500 });
  }
}
