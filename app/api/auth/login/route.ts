import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await dbStore.authenticateUser(cleanEmail, password);

    if (!user) {
      return NextResponse.json(
        { error: "Email atau kata sandi yang Anda masukkan salah." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Berhasil masuk!",
      user,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Terjadi kesalahan saat masuk.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
