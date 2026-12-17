"use client";

import React from "react";
import { TicketScanner } from "@/components/ticket-scanner";
import { Scan, ShieldCheck } from "lucide-react";

export default function AdminScannerPage() {
  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-wider mb-2">
            <Scan className="w-3.5 h-3.5" />
            <span>Gatekeeper Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Scanner Petugas di Lokasi (On-site Ticket Scan)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Validasi tiket digital penonton secara langsung di pintu gerbang teater. Mencegah penggunaan ganda (double-entry) dan memverifikasi kategori kursi.
          </p>
        </div>

        <a
          href="/scanner"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-700 dark:text-slate-200 hover:text-red-600 text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 shadow-sm shrink-0"
        >
          <ShieldCheck className="w-4 h-4 text-red-500" />
          <span>Buka Mode Fullscreen (Tablet/HP)</span>
        </a>
      </div>

      {/* SCANNER COMPONENT */}
      <TicketScanner />
    </div>
  );
}
