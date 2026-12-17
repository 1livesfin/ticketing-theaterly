"use client";

import React from "react";
import Link from "next/link";
import { TicketScanner } from "@/components/ticket-scanner";
import { Drama, ChevronLeft, ShieldCheck } from "lucide-react";

export default function StandaloneScannerPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0b12] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* TOP BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-lg shadow-red-600/30">
                <Drama className="w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-wider text-slate-900 dark:text-white">
                THEATER<span className="text-red-600">LY</span>
              </span>
            </Link>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="text-xs font-black uppercase tracking-widest text-red-600 dark:text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full">
              Petugas Scanner Gerbang
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Mode Petugas Aktif
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-red-600 transition-all border border-slate-200 dark:border-slate-700/80"
              title="Dashboard Admin dilindungi PIN Keamanan"
            >
              <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Admin Portal (Perlu PIN)</span>
            </Link>
          </div>
        </div>

        {/* SCANNER COMPONENT */}
        <TicketScanner />
      </div>
    </div>
  );
}
