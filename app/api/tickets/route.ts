import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const email = searchParams.get("email");

    if (userId || email) {
      const userTickets = await dbStore.getTicketsByUserId(userId || "", email || undefined);
      return NextResponse.json(userTickets);
    }

    const allTickets = await dbStore.getAllTickets();
    return NextResponse.json(allTickets);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}
