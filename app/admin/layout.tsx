"use client";

import React from "react";
import { useAuth } from "@/components/auth-provider";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminPinProvider, useAdminPin } from "@/components/admin-pin-context";
import { AdminPinLockScreen } from "@/components/admin-pin-lock-screen";
import { ShieldAlert, Loader2 } from "lucide-react";
import Link from "next/link";

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { isUnlocked, isLoading: isPinLoading } = useAdminPin();

  if (isAuthLoading || isPinLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-12 text-center text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
        <span className="text-xs font-semibold tracking-wider uppercase">Verifikasi Akses Admin...</span>
      </div>
    );
  }

  // Access control check: Only ADMIN role is allowed
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-md mx-auto my-20 p-8 rounded-3xl bg-white dark:bg-[#151522] border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-600/10 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Akses Ditolak (403)</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Halaman Admin Dashboard hanya dapat diakses oleh pengguna dengan role <span className="font-bold text-amber-500">ADMIN</span>.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 rounded-2xl bg-red-600 text-white font-bold text-xs shadow-lg shadow-red-600/30"
        >
          Kembali ke Halaman Utama
        </Link>
      </div>
    );
  }

  // PIN security check: Require PIN unlock before displaying any admin dashboard controls/pages
  if (!isUnlocked) {
    return <AdminPinLockScreen />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-[#09090b]">
      <AdminSidebar />
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminPinProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminPinProvider>
  );
}

