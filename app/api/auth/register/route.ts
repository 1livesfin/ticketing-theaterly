import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password, phone, role, organizationName } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json(
        { error: "Nama lengkap wajib diisi (minimal 2 karakter)." },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal harus 6 karakter." },
        { status: 400 }
      );
    }

    const newUser = await dbStore.registerUser({
      name,
      email,
      password,
      phone: phone || "",
      role: role || "USER",
      organizationName: organizationName || undefined,
    });

    return NextResponse.json({
      success: true,
      message: "Akun berhasil didaftarkan!",
      user: newUser,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal mendaftarkan akun.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
