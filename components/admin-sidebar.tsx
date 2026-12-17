"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminPin } from "./admin-pin-context";
import { AdminChangePinModal } from "./admin-change-pin-modal";
import {
  LayoutDashboard,
  Film,
  Armchair,
  ShoppingBag,
  Ticket,
  Users,
  Home,
  Drama,
  ChevronLeft,
  Scan,
  CreditCard,
  Lock,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

export function AdminSidebar() {
  const pathname = usePathname();
  const { lockDashboard, hasCustomPin } = useAdminPin();
  const [isChangePinOpen, setIsChangePinOpen] = useState(false);

  const links = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Petugas Scanner", href: "/admin/scanner", icon: Scan },
    { name: "Manage Shows", href: "/admin/shows", icon: Film },
    { name: "Manage Orders", href: "/admin/orders", icon: ShoppingBag },
    { name: "Manage Tickets", href: "/admin/tickets", icon: Ticket },
    { name: "Metode Pembayaran", href: "/admin/payments", icon: CreditCard },
    { name: "Manage Users", href: "/admin/users", icon: Users },
  ];

  return (
    <>
      <aside className="w-full md:w-64 bg-white dark:bg-[#12121b] border-r border-slate-200 dark:border-slate-800 shrink-0 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between">
        <div className="space-y-6">
          {/* HEADER */}
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white font-bold">
                <Drama className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider block">
                  Admin Portal
                </span>
                <span className="text-[10px] text-amber-500 font-bold">THEATERLY MANAGEMENT</span>
              </div>
            </div>

            <div
              title="Proteksi PIN Admin Aktif"
              className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* NAVIGATION LINKS */}
          <nav className="space-y-1.5">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                    isActive
                      ? "bg-red-600 text-white shadow-lg shadow-red-600/30"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* PIN SECURITY CONTROLS & RETURN */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {/* PIN STATUS & ACTIONS */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                PIN Aktif
              </span>
              <span className="text-[10px] text-slate-400">
                {hasCustomPin ? "PIN Kustom" : "Default (123456)"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setIsChangePinOpen(true)}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-slate-700 dark:text-slate-200 hover:text-amber-600 text-[11px] font-bold transition-colors border border-slate-200 dark:border-slate-700"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                <span>Ganti PIN</span>
              </button>

              <button
                type="button"
                onClick={lockDashboard}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-red-600/10 hover:bg-red-600 hover:text-white text-red-600 text-[11px] font-bold transition-all border border-red-500/20 shadow-sm"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Kunci</span>
              </button>
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Kembali ke Website</span>
          </Link>
        </div>
      </aside>

      {/* CHANGE PIN MODAL */}
      <AdminChangePinModal
        isOpen={isChangePinOpen}
        onClose={() => setIsChangePinOpen(false)}
      />
    </>
  );
}

