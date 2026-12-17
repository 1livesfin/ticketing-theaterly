"use client";

import React, { useEffect, useState, useCallback } from "react";
import { TicketData } from "@/lib/db-store";
import { formatDate } from "@/lib/utils";
import { generateQRCodeDataUrl } from "@/lib/qr";
import {
  Calendar,
  Clock,
  MapPin,
  Ticket as TicketIcon,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

export function TicketCard({ ticket }: { ticket: TicketData }) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedTime, setLastRefreshedTime] = useState<string>("");

  // Only unscanned (VALID) tickets refresh every 1 minute
  const isUnscanned = ticket.status === "VALID";

  const generateDynamicQR = useCallback(
    (timestamp: number) => {
      // Encode dynamic rotation token into QR code
      const dynamicPayload = isUnscanned ? `${ticket.ticketCode}#${timestamp}` : ticket.ticketCode;
      generateQRCodeDataUrl(dynamicPayload).then((url) => {
        setQrCodeUrl(url);
        setLastRefreshedTime(
          new Date(timestamp).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      });
    },
    [ticket.ticketCode, isUnscanned]
  );

  useEffect(() => {
    if (!isUnscanned) {
      // Static QR for used or cancelled tickets (no refresh needed)
      generateQRCodeDataUrl(ticket.ticketCode).then((url) => setQrCodeUrl(url));
      return;
    }

    // Initial QR generation
    const initialTime = Date.now();
    generateDynamicQR(initialTime);
    setCountdown(60);

    // Auto-refresh every 1 minute (60 seconds)
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setIsRefreshing(true);
          const refreshTime = Date.now();
          generateDynamicQR(refreshTime);
          setTimeout(() => setIsRefreshing(false), 600);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isUnscanned, generateDynamicQR, ticket.ticketCode]);

  const handleManualRefresh = () => {
    if (!isUnscanned || isRefreshing) return;
    setIsRefreshing(true);
    const manualTime = Date.now();
    generateDynamicQR(manualTime);
    setCountdown(60);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-[#151522] border border-slate-200 dark:border-slate-800 shadow-xl transition-all hover:shadow-2xl hover:border-red-500/40">
      {/* TICKET HEADER DECORATION */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 p-6 text-white relative overflow-hidden">
        <div className="absolute right-[-20px] top-[-20px] w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-black tracking-widest uppercase bg-black/20 px-2.5 py-1 rounded-full text-white/90">
              THEATERLY DIGITAL TICKET
            </span>
            <h3 className="text-xl sm:text-2xl font-black mt-2 tracking-tight">
              {ticket.showTitle || "Pertunjukan Teater"}
            </h3>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span
              className={`px-3 py-1 rounded-full text-xs font-black uppercase flex items-center gap-1 shadow-sm ${
                ticket.paymentStatus === "ON_SITE_UNPAID"
                  ? "bg-amber-500 text-slate-950"
                  : ticket.status === "VALID"
                  ? "bg-emerald-500 text-white"
                  : ticket.status === "USED"
                  ? "bg-slate-700 text-slate-300"
                  : "bg-red-900 text-red-200"
              }`}
            >
              {ticket.paymentStatus === "ON_SITE_UNPAID" ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Bayar di Loket</span>
                </>
              ) : (
                <>
                  {ticket.status === "VALID" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{ticket.status}</span>
                </>
              )}
            </span>

            {ticket.paymentStatus === "ON_SITE_UNPAID" && ticket.onSiteAmountDue ? (
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-black/40 text-amber-300">
                Tagihan: Rp {ticket.onSiteAmountDue.toLocaleString("id-ID")}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* TICKET BODY CONTENT */}
      <div className="p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
        {/* DETAILS (LEFT) */}
        <div className="sm:col-span-7 space-y-4">
          <div>
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
              Pemegang Tiket
            </span>
            <p className="text-base font-extrabold text-slate-900 dark:text-white">
              {ticket.userName || "Customer"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                <Calendar className="w-3.5 h-3.5 text-red-500" />
                <span>Tanggal</span>
              </div>
              <p className="font-bold text-slate-900 dark:text-white">
                {ticket.showDate ? formatDate(ticket.showDate) : "20 Sep 2026"}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                <Clock className="w-3.5 h-3.5 text-red-500" />
                <span>Jam</span>
              </div>
              <p className="font-bold text-slate-900 dark:text-white">
                {ticket.showTime || "19:00"} WIB
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <MapPin className="w-3.5 h-3.5 text-red-500" />
              <span>Lokasi</span>
            </div>
            <p className="font-bold text-slate-900 dark:text-white line-clamp-1">
              {ticket.showLocation || "Gedung Kesenian Jakarta"}
            </p>
          </div>

          {/* SEAT INFO BADGES */}
          <div className="flex items-center gap-3 pt-2">
            <div className="p-2.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Nomor Kursi</span>
              <span className="text-lg font-black text-red-600 dark:text-red-400">
                {ticket.seatNumber}
              </span>
            </div>

            <div className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Tipe Kursi</span>
              <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                {ticket.seatType}
              </span>
            </div>
          </div>
        </div>

        {/* QR CODE & TICKET CODE (RIGHT) */}
        <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center relative overflow-hidden">
          {/* BADGE: DYNAMIC / USED / CANCELLED */}
          {isUnscanned ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider mb-2.5 shadow-sm border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Dynamic QR • 1 Menit</span>
            </div>
          ) : ticket.status === "USED" ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-500/10 text-slate-500 text-[10px] font-black uppercase tracking-wider mb-2.5 border border-slate-500/20">
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
              <span>QR Tidak Aktif • Sudah Digunakan</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-wider mb-2.5 border border-red-500/20">
              <span>Tiket Dibatalkan</span>
            </div>
          )}

          {/* QR CODE DISPLAY */}
          <div className="relative">
            {qrCodeUrl ? (
              <div
                className={`relative transition-all duration-300 ${
                  isRefreshing ? "scale-95 opacity-50 blur-[0.5px]" : "scale-100 opacity-100"
                }`}
              >
                <img
                  src={qrCodeUrl}
                  alt={ticket.ticketCode}
                  className={`w-36 h-36 rounded-xl border border-slate-200 dark:border-slate-700 p-1.5 bg-white shadow-md ${
                    !isUnscanned ? "grayscale opacity-60" : ""
                  }`}
                />
                {!isUnscanned && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl backdrop-blur-[1px]">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-900/90 text-white font-black text-[11px] uppercase tracking-wider shadow border border-white/20">
                      {ticket.status}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-36 h-36 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs text-slate-400 animate-pulse">
                Membuat QR Dinamis...
              </div>
            )}
          </div>

          {/* DYNAMIC REFRESH TIMER & PROGRESS BAR (HANYA JIKA BELUM TERSCAN) */}
          {isUnscanned && (
            <div className="w-full max-w-[190px] mt-3 space-y-1.5">
              {/* Progress Bar (60s) */}
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 transition-all duration-1000 ease-linear rounded-full"
                  style={{ width: `${(countdown / 60) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-0.5">
                <div className="flex items-center gap-1">
                  <RefreshCw
                    className={`w-3 h-3 ${isRefreshing ? "animate-spin text-red-600" : "text-slate-400"}`}
                  />
                  <span>
                    Refresh: <strong className="text-red-600 dark:text-red-400 font-mono">{countdown}d</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  disabled={isRefreshing}
                  className="font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer disabled:opacity-50"
                  title="Perbarui QR Code sekarang"
                >
                  Segarkan
                </button>
              </div>
            </div>
          )}

          {/* TICKET CODE TEXT */}
          <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 w-full">
            <span className="text-[10px] text-slate-400 uppercase font-extrabold tracking-widest block">
              TICKET CODE
            </span>
            <span className="text-sm font-black text-red-600 dark:text-red-400 tracking-wider font-mono">
              {ticket.ticketCode}
            </span>
            {isUnscanned && lastRefreshedTime && (
              <span className="text-[9px] text-slate-400 block mt-0.5">
                Diperbarui: {lastRefreshedTime}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
