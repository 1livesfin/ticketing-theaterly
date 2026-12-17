import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const organizerId = searchParams.get("organizerId");

    if (!organizerId) {
      return NextResponse.json(
        { error: "Query parameter organizerId wajib disertakan." },
        { status: 400 }
      );
    }

    const stats = await dbStore.getOrganizerDashboardStats(organizerId);
    return NextResponse.json(stats);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal memuat data statistik organizer.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
