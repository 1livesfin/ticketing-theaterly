"use client";

import React, { useState, useEffect, useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { SeatData, ShowData } from "@/lib/db-store";
import { Seat } from "./seat";
import { formatCurrency } from "@/lib/utils";
import { Ticket, Star, ArrowRight, Info, Check, ChevronLeft, Lock, Radio, Clock, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";

interface SeatMapProps {
  show: ShowData;
  seats: SeatData[];
  tier?: "REGULAR" | "VIP";
  initialCategory?: "REGULAR" | "VIP";
  slug?: string;
}

export function SeatMap({ show, seats: initialSeats, tier, initialCategory = "REGULAR", slug }: SeatMapProps) {
  const currentTier: "REGULAR" | "VIP" = tier || initialCategory || "REGULAR";
  const router = useRouter();
  const { user } = useAuth();
  const reactId = useId();

  // Distinct session ID per tab/window to support testing two users simultaneously
  const [tabSessionId, setTabSessionId] = useState<string>("");
  const [liveSeats, setLiveSeats] = useState<SeatData[]>(initialSeats);
  const [selectedSeats, setSelectedSeats] = useState<SeatData[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLiveConnected, setIsLiveConnected] = useState(true);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState<number | null>(null);

  const selectedSeatsRef = useRef<SeatData[]>([]);
  selectedSeatsRef.current = selectedSeats;

  // Initialize unique session identifier per browser tab
  useEffect(() => {
    let sid = sessionStorage.getItem("theaterly_client_session");
    if (!sid) {
      sid = "tab_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now().toString(36);
      sessionStorage.setItem("theaterly_client_session", sid);
    }
    setTabSessionId(sid);
  }, []);

  const effectiveUserId = tabSessionId
    ? `${user?.id || "guest"}_${tabSessionId}`
    : "client_" + reactId;

  // Update liveSeats when initialSeats prop changes
  useEffect(() => {
    setLiveSeats(initialSeats);
  }, [initialSeats]);

  // Connect to Server-Sent Events (SSE) stream for real-time seat locks
  useEffect(() => {
    let es: EventSource | null = null;
    let isMounted = true;

    try {
      es = new EventSource(`/api/seats/${show.id}/stream`);

      es.onopen = () => {
        if (isMounted) setIsLiveConnected(true);
      };

      es.onmessage = (event) => {
        if (!isMounted || !event.data) return;
        try {
          const payload = JSON.parse(event.data);
          if (payload.seats && Array.isArray(payload.seats)) {
            setLiveSeats(payload.seats);
            setIsLiveConnected(true);

            // If any of our selected seats were claimed by someone else or cancelled, prune them
            setSelectedSeats((prev) =>
              prev.filter((mySeat) => {
                const updated = payload.seats.find((s: SeatData) => s.id === mySeat.id);
                if (!updated) return false;
                if (updated.status === "SOLD") return false;
                if (updated.status === "HELD" && updated.heldBy && updated.heldBy !== effectiveUserId) {
                  return false;
                }
                return true;
              })
            );
          }
        } catch {
          // ignore parse errors on keepalive ping
        }
      };

      es.onerror = () => {
        if (isMounted) setIsLiveConnected(false);
      };
    } catch (err) {
      console.error("SSE connection error:", err);
      if (isMounted) setIsLiveConnected(false);
    }

    // Polling fallback every 3 seconds
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/seats/${show.id}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && isMounted) {
            setLiveSeats(data);
          }
        }
      } catch {}
    }, 3000);

    return () => {
      isMounted = false;
      if (es) es.close();
      clearInterval(interval);
    };
  }, [show.id, effectiveUserId]);

  // Hold countdown timer (5 minutes = 300 seconds)
  useEffect(() => {
    if (selectedSeats.length === 0) {
      setHoldSecondsLeft(null);
      return;
    }

    if (holdSecondsLeft === null) {
      setHoldSecondsLeft(300);
    }

    const timer = setInterval(() => {
      setHoldSecondsLeft((prev) => {
        if (prev === null || prev <= 1) {
          // Time expired: auto-release
          if (selectedSeatsRef.current.length > 0) {
            fetch(`/api/seats/${show.id}/hold`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "release_all",
                userId: effectiveUserId,
              }),
            }).catch(() => {});
            setSelectedSeats([]);
            setErrorMessage("Waktu penahanan kursi telah berakhir (5 menit). Silakan pilih kursi kembali.");
          }
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedSeats.length, show.id, effectiveUserId, holdSecondsLeft]);

  // Release seats if user closes or leaves tab
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (selectedSeatsRef.current.length > 0 && effectiveUserId) {
        const payload = JSON.stringify({
          action: "release_all",
          userId: effectiveUserId,
        });
        navigator.sendBeacon(
          `/api/seats/${show.id}/hold`,
          new Blob([payload], { type: "application/json" })
        );
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [effectiveUserId, show.id]);

  const regularSeats = liveSeats.filter((s) => s.type === "REGULAR");
  const availableRegularCount = regularSeats.filter((s) => s.status === "AVAILABLE").length;

  const vipSeats = liveSeats.filter((s) => s.type === "VIP");
  const availableVipSeats = vipSeats.filter((s) => s.status === "AVAILABLE");
  const availableVipCount = availableVipSeats.length;

  // Group regular seats by rowLabel
  const rowsMap: Record<string, SeatData[]> = {};
  regularSeats.forEach((seat) => {
    if (!rowsMap[seat.rowLabel]) {
      rowsMap[seat.rowLabel] = [];
    }
    rowsMap[seat.rowLabel].push(seat);
  });

  const handleToggleSeat = async (seat: SeatData) => {
    if (seat.type !== currentTier) return;
    setErrorMessage("");

    const isAlreadySelected = selectedSeats.some((s) => s.id === seat.id);

    if (isAlreadySelected) {
      // User is DESELECTING the seat: immediately release lock
      setSelectedSeats((prev) => prev.filter((s) => s.id !== seat.id));

      try {
        await fetch(`/api/seats/${show.id}/hold`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "release",
            seatId: seat.id,
            userId: effectiveUserId,
          }),
        });
      } catch (err) {
        console.error("Failed to release seat:", err);
      }
    } else {
      // User is SELECTING the seat: send immediate hold lock to server
      const currentHolder = seat.heldByName || "Penonton Lain";
      if (seat.status === "HELD" && seat.heldBy !== effectiveUserId) {
        setErrorMessage(`Kursi ${seat.seatNumber} sedang dipilih oleh ${currentHolder} (Terkunci).`);
        return;
      }
      if (seat.status === "SOLD") {
        setErrorMessage(`Kursi ${seat.seatNumber} sudah terjual.`);
        return;
      }

      // Optimistic selection
      setSelectedSeats((prev) => [...prev, seat]);

      try {
        const res = await fetch(`/api/seats/${show.id}/hold`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "hold",
            seatId: seat.id,
            userId: effectiveUserId,
            userName: user?.name || "Penonton",
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          // Revert optimistic selection if server rejects (race condition / already held)
          setSelectedSeats((prev) => prev.filter((s) => s.id !== seat.id));
          setErrorMessage(data.error || `Kursi ${seat.seatNumber} baru saja diambil oleh penonton lain.`);
        }
      } catch (err) {
        console.error("Failed to hold seat:", err);
        setSelectedSeats((prev) => prev.filter((s) => s.id !== seat.id));
        setErrorMessage("Gagal mengunci kursi. Periksa koneksi internet Anda.");
      }
    }
  };

  const currentTierSelectedSeats = selectedSeats.filter((s) => s.type === currentTier);
  const totalPrice = currentTierSelectedSeats.reduce((sum, s) => sum + s.price, 0);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleProceedToCheckout = async () => {
    if (currentTierSelectedSeats.length === 0) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showId: show.id,
          seatIds: currentTierSelectedSeats.map((s) => s.id),
          userId: user?.id || effectiveUserId,
          holderId: effectiveUserId,
          userName: user?.name || undefined,
          userEmail: user?.email || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses pesanan kursi");
      }

      // Redirect to checkout page with order id
      router.push(`/checkout/${data.orderId}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* SEAT MAP DISPLAY (LEFT / TOP) */}
      <div className="lg:col-span-8 bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative">
        
        {/* LIVE SYNC STATUS & TIER BANNER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                isLiveConnected
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}
              />
              {isLiveConnected ? "🟢 Live Real-Time Terhubung" : "🟡 Menghubungkan ulang..."}
            </span>
          </div>

          {holdSecondsLeft !== null && holdSecondsLeft > 0 && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-600 dark:text-red-400 animate-pulse">
              <Clock className="w-3.5 h-3.5" />
              <span>
                Kursi terkunci aman: <strong>{formatCountdown(holdSecondsLeft)}</strong>
              </span>
            </div>
          )}
        </div>

        {/* ACTIVE CATEGORY HEADER BANNER */}
        {currentTier === "REGULAR" && (
          <div className="p-5 rounded-3xl bg-red-500/10 border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-600/30">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    Kategori Kursi Reguler
                  </h2>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-red-600 text-white uppercase tracking-wider">
                    Reguler
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Harga tiket: <strong className="text-red-600 dark:text-red-400 font-bold">{formatCurrency(show.regularPrice)}</strong> / kursi • Sinkronisasi real-time aktif
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-sm">
                {availableRegularCount} Kursi Tersedia
              </span>
              <Link
                href={`/shows/${slug || show.slug}`}
                className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors inline-flex items-center gap-1"
                title="Kembali ke halaman pertunjukan untuk memilih kategori lain"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Ganti Kategori
              </Link>
            </div>
          </div>
        )}

        {currentTier === "VIP" && (
          <div className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/30">
                <Star className="w-6 h-6 fill-current" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    Kategori Kursi VIP
                  </h2>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 uppercase tracking-wider">
                    Premium
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Harga tiket: <strong className="text-amber-600 dark:text-amber-400 font-bold">{formatCurrency(show.vipPrice)}</strong> / kursi • Sinkronisasi real-time aktif
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-sm">
                {availableVipCount} Kursi Tersedia
              </span>
              <Link
                href={`/shows/${slug || show.slug}`}
                className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors inline-flex items-center gap-1"
                title="Kembali ke halaman pertunjukan untuk memilih kategori lain"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Ganti Kategori
              </Link>
            </div>
          </div>
        )}

        {/* STAGE HEADER */}
        <div className="mb-10 text-center">
          <div className="stage-curve mx-auto max-w-lg mb-3 flex items-center justify-center">
            <span className="text-xs font-black tracking-widest text-red-100 uppercase drop-shadow-md">
              STAGE / PANGGUNG
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Layar & Area Pertunjukan Utama</p>
        </div>

        {/* LEGEND BAR - 4 DISTINCT REAL-TIME STATES */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mb-10 py-3 px-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs font-semibold">
          {currentTier === "REGULAR" ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700" />
              <span className="text-slate-600 dark:text-slate-300">Tersedia</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-lg bg-amber-500/10 border-2 border-amber-500 flex items-center justify-center">
                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
              </div>
              <span className="text-slate-600 dark:text-slate-300">Tersedia (VIP)</span>
            </div>
          )}

          {/* Selected by Current User */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-red-600 border border-red-400 shadow-sm flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span className="text-slate-600 dark:text-slate-300">Dipilih Anda</span>
          </div>

          {/* Live Locked / Held by other user */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-amber-500/20 border-2 border-amber-500/80 flex items-center justify-center">
              <Lock className="w-3 h-3 text-amber-500" />
            </div>
            <span className="text-amber-600 dark:text-amber-400 font-bold">Dipilih Penonton Lain (Terkunci)</span>
          </div>

          {/* Sold out */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-lg bg-slate-300 dark:bg-slate-800 opacity-60 flex items-center justify-center text-[10px] text-slate-500">
              ✕
            </div>
            <span className="text-slate-600 dark:text-slate-300">Terjual</span>
          </div>
        </div>

        {/* REGULAR SEATS GRID */}
        {currentTier === "REGULAR" && (
          <div className="space-y-4 mb-8 overflow-x-auto pb-4">
            <div className="text-center mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-1.5 rounded-full inline-flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5" />
                Denah Kursi Reguler
              </span>
            </div>
            {Object.entries(rowsMap).map(([rowLabel, rowSeats]) => (
              <div key={rowLabel} className="flex items-center justify-center gap-3 min-w-max">
                <span className="w-6 text-center text-xs font-black text-slate-400">
                  {rowLabel}
                </span>
                <div className="flex items-center gap-2 sm:gap-3">
                  {rowSeats.map((seat) => (
                    <Seat
                      key={seat.id}
                      seat={seat}
                      isSelected={selectedSeats.some((s) => s.id === seat.id)}
                      currentUserId={effectiveUserId}
                      onToggle={handleToggleSeat}
                    />
                  ))}
                </div>
                <span className="w-6 text-center text-xs font-black text-slate-400">
                  {rowLabel}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* VIP SEATS AREA */}
        {currentTier === "VIP" && (
          <div className="py-6 space-y-6">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="text-xs font-extrabold text-amber-500 uppercase tracking-widest bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full inline-flex items-center gap-1.5">
                Denah Kursi VIP (Barisan Depan / Premium)
              </span>
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>

            {vipSeats.length === 0 ? (
              <div className="text-center py-10 px-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl space-y-2">
                <Star className="w-8 h-8 mx-auto text-amber-500/40" />
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Tidak Ada Kursi VIP Pada Pertunjukan Ini
                </p>
                <Link
                  href={`/shows/${slug || show.slug}`}
                  className="inline-block mt-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all"
                >
                  Kembali ke Detail Pertunjukan
                </Link>
              </div>
            ) : availableVipCount === 0 ? (
              <div className="text-center py-10 px-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl space-y-2">
                <Star className="w-8 h-8 mx-auto text-amber-500/40" />
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Semua Kursi VIP Telah Habis / Terjual
                </p>
                <p className="text-xs text-slate-400">
                  Silakan kembali ke detail pertunjukan untuk memesan kategori Reguler.
                </p>
                <Link
                  href={`/shows/${slug || show.slug}`}
                  className="inline-block mt-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all"
                >
                  Kembali ke Detail Pertunjukan
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 max-w-xl mx-auto py-2">
                {vipSeats.map((seat) => (
                  <Seat
                    key={seat.id}
                    seat={seat}
                    isSelected={selectedSeats.some((s) => s.id === seat.id)}
                    currentUserId={effectiveUserId}
                    onToggle={handleToggleSeat}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* SUMMARY SIDEBAR (RIGHT) */}
      <div className="lg:col-span-4 sticky top-24 space-y-6">
        <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            {currentTier === "VIP" ? (
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
            ) : (
              <Ticket className="w-5 h-5 text-red-600" />
            )}
            <span>Ringkasan Kursi {currentTier === "VIP" ? "VIP" : "Reguler"}</span>
          </h3>

          {errorMessage && (
            <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {currentTierSelectedSeats.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Ticket className="w-10 h-10 mx-auto stroke-1 text-slate-400" />
              <p className="text-sm font-semibold">Belum Ada Kursi Dipilih</p>
              <p className="text-xs">
                Klik pada denah kursi {currentTier === "VIP" ? "VIP" : "Reguler"} untuk memilih tempat dudukmu.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {currentTierSelectedSeats.map((seat) => (
                  <div
                    key={seat.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          Kursi {seat.seatNumber}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            seat.type === "VIP"
                              ? "bg-amber-500/20 text-amber-500 border border-amber-500/40"
                              : "bg-red-500/10 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {seat.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                          Terkunci untuk Anda
                        </span>
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatCurrency(seat.price)}
                    </span>
                  </div>
                ))}
              </div>

              {/* TOTAL BREAKDOWN */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span>Jumlah Kursi ({currentTier})</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {currentTierSelectedSeats.length} Tiket
                  </span>
                </div>
                <div className="flex justify-between items-end pt-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Total Harga</span>
                  <span className={`text-2xl font-black ${currentTier === "VIP" ? "text-amber-500" : "text-red-600"}`}>
                    {formatCurrency(totalPrice)}
                  </span>
                </div>
              </div>

              {/* CONTINUE TO CHECKOUT BUTTON */}
              <button
                disabled={isSubmitting}
                onClick={handleProceedToCheckout}
                className={`w-full py-3.5 rounded-2xl disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  currentTier === "VIP"
                    ? "bg-amber-500 hover:bg-amber-600 text-slate-950 font-black shadow-amber-500/30"
                    : "bg-red-600 hover:bg-red-700 shadow-red-600/30"
                }`}
              >
                {isSubmitting ? (
                  <span>Memproses Checkout...</span>
                ) : (
                  <>
                    <span>Lanjut ke Pembayaran</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
