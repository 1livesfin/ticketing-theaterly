"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShowData, SeatData, ShowSchedule, THEATER_GENRES } from "@/lib/db-store";
import { useAuth } from "@/components/auth-provider";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Star,
  Shield,
  Drama,
  User,
  LogIn,
  Building2,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";


export default function ShowDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { user, loginWithGoogle } = useAuth();
  const [show, setShow] = useState<ShowData | null>(null);
  const [seats, setSeats] = useState<SeatData[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/shows/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setShow(data);
          if (data.schedules && data.schedules.length > 0) {
            setSelectedScheduleId(data.schedules[0].id);
          }
          return fetch(`/api/seats/${data.id}`);
        }
      })
      .then((res) => res?.json())
      .then((seatData) => {
        if (Array.isArray(seatData)) {
          setSeats(seatData);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, [slug]);

  const availableSeatsCount = seats.filter((s) => s.status === "AVAILABLE").length;

  const handleChooseSeat = (tier: "REGULAR" | "VIP" = "REGULAR") => {
    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/shows/${slug}`)}`);
      return;
    }
    const schedQuery = selectedScheduleId ? `&scheduleId=${encodeURIComponent(selectedScheduleId)}` : "";
    router.push(`/shows/${slug}/seat?tier=${tier}${schedQuery}`);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        Memuat detail pertunjukan teater...
      </div>
    );
  }

  if (!show) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Pertunjukan Tidak Ditemukan</h2>
        <p className="text-sm text-slate-400">Pertunjukan yang kamu cari tidak tersedia.</p>
        <Link href="/shows" className="inline-block px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs">
          Kembali ke Daftar Pertunjukan
        </Link>
      </div>
    );
  }

  const selectedSchedule = show.schedules?.find((s) => s.id === selectedScheduleId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* LEFT: POSTER VISUAL */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <img
              src={show.poster}
              alt={show.title}
              className="w-full h-[480px] sm:h-[520px] object-cover"
            />
            <div className="p-4 bg-slate-900/90 backdrop-blur-md flex items-center justify-between border-t border-slate-800 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {availableSeatsCount} Kursi Tersedia
              </span>
              <div className="flex items-center gap-2">
                {show.city && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-extrabold uppercase text-[10px]">
                    📍 {show.city}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 font-extrabold uppercase text-[10px]">
                  {show.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: SHOW DETAILS */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-extrabold uppercase tracking-wider">
                <Drama className="w-3.5 h-3.5" />
                <span>Pentas Drama Teater</span>
              </div>
              {show.genre && (() => {
                const genreDef = THEATER_GENRES.find(
                  (g) => g.id.toLowerCase() === show.genre!.toLowerCase()
                );
                return (
                  <Link
                    href={`/shows?genre=${encodeURIComponent(show.genre)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/20 text-xs font-bold hover:bg-purple-500/20 transition-colors"
                    title={`Lihat pertunjukan lain bergenre ${show.genre}`}
                  >
                    <span>{genreDef?.icon ?? "🎭"}</span>
                    <span>Genre: {show.genre}</span>
                  </Link>
                );
              })()}
              {show.city && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
                  <MapPin className="w-3 h-3 text-amber-500" />
                  <span>{show.city}</span>
                </div>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              {show.title}
            </h1>
          </div>

          {/* DESCRIPTION */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-lg space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Sinopsis & Gambaran Pementasan
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {show.description}
            </p>
          </div>

          {/* JADWAL PERTUNJUKAN (MULTI-SCHEDULE PICKER) */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-red-600" />
                  <span>Jadwal Tayang Pertunjukan</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pilih tanggal dan sesi jam tayang yang ingin Anda saksikan:
                </p>
              </div>

              {show.schedules && (
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full">
                  {show.schedules.length} Sesi Pementasan
                </span>
              )}
            </div>

            {/* SCHEDULE CARDS */}
            {show.schedules && show.schedules.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {show.schedules.map((sched) => {
                  const isSelected = selectedScheduleId === sched.id;
                  return (
                    <button
                      key={sched.id}
                      type="button"
                      onClick={() => setSelectedScheduleId(sched.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? "bg-red-500/10 dark:bg-red-500/15 border-red-600 dark:border-red-500 shadow-md shadow-red-600/10 scale-[1.01]"
                          : "bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-3 right-3 text-red-600 dark:text-red-400">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      )}

                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 mb-1.5">
                        {sched.sessionName}
                      </span>

                      <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {formatDate(sched.date)}
                      </div>

                      <div className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1 mt-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{sched.startTime} - {sched.endTime} WIB</span>
                      </div>

                      {sched.hallName && (
                        <div className="text-[11px] text-slate-500 mt-1 truncate">
                          {sched.hallName}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Jadwal Tunggal</span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {formatDate(show.date)}
                  </span>
                  <span className="text-xs text-red-500 font-semibold block mt-0.5">
                    {show.startTime} - {show.endTime} WIB
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* LOKASI GEDUNG TEATER CARD */}
          <div className="p-6 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-500" />
                <span>Lokasi & Gedung Kesenian</span>
              </h3>
              <Link
                href="/venues"
                className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
              >
                <span>Daftar Gedung</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    {show.venueName || show.location}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {show.address || show.location}
                  </p>
                </div>

                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(show.venueName || show.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold transition-colors flex items-center gap-1 shrink-0 border border-amber-500/20"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {show.city?.toLowerCase() === "cianjur" && (
                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5 font-medium">
                  <span className="text-amber-500 shrink-0">✨</span>
                  <span>Pertunjukan ini dipentaskan di panggung megah Dewan Kesenian Cianjur (Pamoyanan, Cianjur).</span>
                </div>
              )}
            </div>
          </div>

          {/* PRICE TIERS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* REGULAR PRICE */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  KATEGORI REGULAR
                </span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {formatCurrency(show.regularPrice)}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Akses tempat duduk standar teater dengan jarak pandang panggung yang jernih.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleChooseSeat("REGULAR")}
                className="mt-4 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-red-600 hover:text-white dark:bg-slate-800 dark:hover:bg-red-600 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>Pilih Kursi Reguler</span>
              </button>
            </div>

            {/* VIP PRICE */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 via-slate-900/5 to-slate-900/20 border-2 border-amber-500/40 shadow-lg relative flex flex-col justify-between">
              <span className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] uppercase">
                PREMIUM
              </span>
              <div>
                <span className="text-xs font-bold text-amber-500 uppercase tracking-wider block mb-1 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  KATEGORI VIP
                </span>
                <span className="text-2xl font-black text-amber-500">
                  {formatCurrency(show.vipPrice)}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Tempat duduk barisan terbaik panggung dengan kenyamanan eksklusif dan sudut pandang optimal.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleChooseSeat("VIP")}
                className="mt-4 w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Pilih Kursi VIP</span>
              </button>
            </div>
          </div>

          {/* CHOOSE SEAT CTA */}
          <div className="pt-2 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleChooseSeat("REGULAR")}
                className="w-full py-4 px-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-red-600/30 hover:shadow-red-600/50 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                <Ticket className="w-5 h-5" />
                <span>Pesan Tiket Reguler</span>
              </button>
              <button
                type="button"
                onClick={() => handleChooseSeat("VIP")}
                className="w-full py-4 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                <Star className="w-5 h-5 fill-current" />
                <span>Pesan Tiket VIP</span>
              </button>
            </div>

            {!user && (
              <p className="text-xs text-center text-slate-400 flex items-center justify-center gap-1">
                <LogIn className="w-3.5 h-3.5 text-red-500" />
                <span>Silakan masuk atau daftar akun sebelum melanjutkan ke pemilihan kursi.</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
