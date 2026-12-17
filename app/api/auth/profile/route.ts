import { NextResponse } from "next/server";
import { dbStore } from "@/lib/db-store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const email = searchParams.get("email") || undefined;

    if (!userId && !email) {
      return NextResponse.json(
        { error: "Parameter userId atau email wajib disertakan." },
        { status: 400 }
      );
    }

    let user = userId ? await dbStore.getUserById(userId) : null;
    if (!user && email) {
      const fullUser = await dbStore.getUserByEmail(email);
      if (fullUser) {
        const { password, ...safe } = fullUser;
        user = safe;
      }
    }

    if (!user) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    // Retrieve user's orders and tickets
    const { orders, tickets } = await dbStore.getUserOrdersAndTickets(user.id, user.email);

    return NextResponse.json({
      user,
      orders,
      tickets,
      stats: {
        totalOrders: orders.length,
        totalTickets: tickets.length,
        activeTickets: tickets.filter((t) => t.status === "VALID").length,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal memuat profil.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { userId, name, phone, image, password, currentPassword, role, organizationName } = body;

    if (!userId) {
      return NextResponse.json({ error: "User ID wajib disertakan." }, { status: 400 });
    }

    if (password && password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi baru minimal 6 karakter." },
        { status: 400 }
      );
    }

    const updatedUser = await dbStore.updateUserProfile(userId, {
      name,
      phone,
      image,
      password,
      currentPassword,
      role,
      organizationName,
    });

    return NextResponse.json({
      success: true,
      message: "Profil berhasil diperbarui!",
      user: updatedUser,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal memperbarui profil.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
