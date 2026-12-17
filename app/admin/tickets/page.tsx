"use client";

import React, { useEffect, useState } from "react";
import { TicketData } from "@/lib/db-store";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Ticket as TicketIcon, User, Calendar, CheckCircle2, Scan } from "lucide-react";

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<TicketData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/tickets")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTickets(data);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Manage Digital Tickets
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Daftar semua tiket digital yang diterbitkan lengkap dengan kode unik tiket, pemegang, dan status tiket.
          </p>
        </div>

        <Link
          href="/admin/scanner"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-lg shadow-red-600/30 transition-all hover:scale-[1.02] shrink-0"
        >
          <Scan className="w-4 h-4" />
          <span>Buka Scanner Petugas</span>
        </Link>
      </div>

      {/* TICKETS TABLE */}
      <div className="bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-400 uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Ticket Code</th>
                <th className="p-4">Pemegang Tiket</th>
                <th className="p-4">Pertunjukan</th>
                <th className="p-4">Kursi & Tipe</th>
                <th className="p-4">Status</th>
                <th className="p-4">Tanggal Diterbitkan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="p-4 font-mono font-bold text-red-600 tracking-wider">
                    {ticket.ticketCode}
                  </td>
                  <td className="p-4 font-bold text-slate-900 dark:text-white">
                    {ticket.userName || "Customer"}
                  </td>
                  <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                    {ticket.showTitle}
                  </td>
                  <td className="p-4">
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {ticket.seatNumber}
                    </span>{" "}
                    <span className="text-[10px] text-amber-500 font-bold">({ticket.seatType})</span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        ticket.status === "VALID"
                          ? "bg-emerald-500/20 text-emerald-500"
                          : "bg-slate-500/20 text-slate-400"
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">{formatDate(ticket.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
