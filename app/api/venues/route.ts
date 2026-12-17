import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const city = searchParams.get("city");
    const slug = searchParams.get("slug");

    if (slug) {
      const venue = await dbStore.getVenueBySlug(slug);
      if (!venue) {
        return NextResponse.json({ error: "Gedung teater tidak ditemukan." }, { status: 404 });
      }
      const shows = await dbStore.getShowsByVenue(venue.id);
      return NextResponse.json({ venue, shows });
    }

    let venues = await dbStore.getVenues();
    if (city && city !== "ALL") {
      venues = venues.filter((v) => v.city.toLowerCase() === city.toLowerCase());
    }

    // Attach upcoming shows count
    const allShows = await dbStore.getShows();
    const venuesWithShows = venues.map((v) => {
      const venueShows = allShows.filter(
        (s) => s.venueId === v.id || s.location.toLowerCase().includes(v.name.toLowerCase())
      );
      return {
        ...v,
        showsCount: venueShows.length,
        shows: venueShows,
      };
    });

    return NextResponse.json(venuesWithShows);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal memuat data lokasi teater.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
