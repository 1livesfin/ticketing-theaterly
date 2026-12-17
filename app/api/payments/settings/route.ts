import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET() {
  try {
    const settings = await dbStore.getPaymentSettings();
    return NextResponse.json(settings);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal mengambil pengaturan pembayaran";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const updated = await dbStore.updatePaymentSettings(body);
    return NextResponse.json({
      success: true,
      message: "Pengaturan metode pembayaran berhasil disimpan",
      settings: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal menyimpan pengaturan pembayaran";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
