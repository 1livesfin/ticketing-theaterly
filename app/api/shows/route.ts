import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const organizerId = searchParams.get("organizerId") || undefined;
    const shows = await dbStore.getShows(organizerId);
    return NextResponse.json(shows);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch shows" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title,
      slug,
      description,
      poster,
      location,
      city,
      genre,
      venueId,
      venueName,
      address,
      date,
      startTime,
      endTime,
      regularPrice,
      vipPrice,
      rows,
      seatsPerRow,
      vipSeats,
      status,
      organizerId,
      organizerName,
      schedules,
    } = body;

    if (!title || !slug || !description || !poster || !location || !date || !startTime || !endTime) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const show = await dbStore.createShow({
      title,
      slug,
      description,
      poster,
      location,
      city,
      genre: genre || "Tragedi",
      venueId,
      venueName,
      address,
      date,
      startTime,
      endTime,
      regularPrice: Number(regularPrice) || 50000,
      vipPrice: Number(vipPrice) || 100000,
      rows: Number(rows) || 5,
      seatsPerRow: Number(seatsPerRow) || 6,
      vipSeats: Number(vipSeats) || 5,
      status: status || "PUBLISHED",
      organizerId: organizerId || undefined,
      organizerName: organizerName || undefined,
      schedules: schedules || undefined,
    });

    return NextResponse.json(show, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create show";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
