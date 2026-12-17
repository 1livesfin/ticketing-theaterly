"use client";

import React, { useEffect, useState } from "react";
import { TicketData } from "@/lib/db-store";
import { useAuth } from "@/components/auth-provider";
import { TicketCard } from "@/components/ticket-card";
import { Ticket as TicketIcon, Calendar, CheckCircle2, Drama } from "lucide-react";
import Link from "next/link";

export default function MyTicketsPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [activeTab, setActiveTab] = useState<"ALL" | "VALID" | "USED">("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      setTickets([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const params = new URLSearchParams();
    if (user.id) params.set("userId", user.id);
    if (user.email) params.set("email", user.email);

    fetch(`/api/tickets?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setTickets(data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, [user, isAuthLoading]);

  const filteredTickets = tickets.filter((t) => {
    if (activeTab === "VALID") return t.status === "VALID";
    if (activeTab === "USED") return t.status === "USED";
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-wider mb-2">
            <TicketIcon className="w-4 h-4" />
            <span>Digital Ticket Wallet</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            My Digital Tickets
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Daftar tiket pertunjukan drama & teater yang telah kamu beli. Tunjukkan QR Code pada petugas di lokasi acara.
          </p>
        </div>

        {/* TAB CONTROLS */}
        <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab("ALL")}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === "ALL"
                ? "bg-red-600 text-white shadow-md"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Semua Tiket
          </button>
          <button
            onClick={() => setActiveTab("VALID")}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === "VALID"
                ? "bg-red-600 text-white shadow-md"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Upcoming (Valid)
          </button>
          <button
            onClick={() => setActiveTab("USED")}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === "USED"
                ? "bg-red-600 text-white shadow-md"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Riwayat (Used)
          </button>
        </div>
      </div>

      {/* TICKETS LIST */}
      {isLoading || isAuthLoading ? (
        <div className="py-20 text-center text-slate-400">Memuat tiket digital kamu...</div>
      ) : !user ? (
        <div className="py-20 text-center bg-white dark:bg-[#12121c] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <TicketIcon className="w-12 h-12 mx-auto stroke-1 text-slate-400" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Silakan Masuk Terlebih Dahulu
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Masuk ke akun Theaterly kamu untuk melihat tiket digital yang telah kamu beli.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-red-600 text-white font-bold text-sm shadow-lg shadow-red-600/30"
          >
            Masuk ke Akun
          </Link>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-[#12121c] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
          <TicketIcon className="w-12 h-12 mx-auto stroke-1 text-slate-400" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Belum Ada Tiket Dimiliki
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Kamu belum membeli tiket pertunjukan teater. Cari pertunjukan seru dan amankan kursimu sekarang!
          </p>
          <Link
            href="/shows"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-red-600 text-white font-bold text-sm shadow-lg shadow-red-600/30"
          >
            Jelajahi Pertunjukan
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      )}
    </div>
  );
}
