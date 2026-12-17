import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const show = await dbStore.getShowBySlug(slug);
    if (!show) {
      return NextResponse.json({ error: "Show not found" }, { status: 404 });
    }
    return NextResponse.json(show);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch show" }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const show = await dbStore.getShowBySlug(slug);
    if (!show) {
      return NextResponse.json({ error: "Show not found" }, { status: 404 });
    }

    const body = await req.json();
    const updated = await dbStore.updateShow(show.id, body);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update show" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const show = await dbStore.getShowBySlug(slug);
    if (!show) {
      return NextResponse.json({ error: "Show not found" }, { status: 404 });
    }

    await dbStore.deleteShow(show.id);
    return NextResponse.json({ message: "Show deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete show" }, { status: 500 });
  }
}
