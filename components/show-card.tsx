import React from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, Ticket } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ShowData, THEATER_GENRES } from "@/lib/db-store";

export function ShowCard({ show }: { show: ShowData }) {
  const scheduleCount = show.schedules?.length || 1;

  return (
    <div className="group relative rounded-3xl overflow-hidden bg-white dark:bg-[#151520] border border-slate-200 dark:border-slate-800 hover:border-red-500/50 dark:hover:border-red-500/50 shadow-lg hover:shadow-2xl hover:shadow-red-600/10 transition-all duration-300 flex flex-col h-full">
      {/* POSTER IMAGE */}
      <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-900">
        <img
          src={show.poster}
          alt={show.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80" />

        {/* STATUS & CITY BADGES */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <span className="px-3 py-1 rounded-full text-xs font-black bg-red-600 text-white shadow-md shadow-red-600/40 uppercase tracking-wider">
            {show.status}
          </span>
          {show.city && (
            <span className="px-3 py-1 rounded-full text-xs font-black bg-black/60 backdrop-blur-md text-amber-400 border border-amber-500/30 flex items-center gap-1 shadow-lg">
              <MapPin className="w-3 h-3 text-amber-400" />
              <span>{show.city}</span>
            </span>
          )}
        </div>

        {/* PRICE TAG & SCHEDULES OVERLAY */}
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div>
            <span className="text-xs text-slate-300 font-medium block">Harga Mulai</span>
            <span className="text-xl font-extrabold text-white">
              {formatCurrency(show.regularPrice)}
            </span>
          </div>

          <span className="px-2.5 py-1 rounded-xl bg-white/20 backdrop-blur-md text-white text-[11px] font-bold">
            {scheduleCount} Sesi Tampil
          </span>
        </div>
      </div>

      {/* CONTENT DETAILS */}
      <div className="p-6 flex flex-col flex-1 justify-between gap-4">
        <div>
          {/* GENRE BADGE */}
          {show.genre && (() => {
            const genreDef = THEATER_GENRES.find(
              (g) => g.id.toLowerCase() === show.genre!.toLowerCase()
            );
            return (
              <div className="mb-2.5">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-red-500/10 dark:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20 inline-flex items-center gap-1.5 shadow-sm">
                  <span>{genreDef?.icon ?? "🎭"}</span>
                  <span>{show.genre}</span>
                </span>
              </div>
            );
          })()}

          <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors line-clamp-1">
            {show.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
            {show.description}
          </p>

          <div className="mt-4 space-y-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-red-500 shrink-0" />
              <span>{formatDate(show.date)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-500 shrink-0" />
              <span>
                {show.startTime} - {show.endTime} WIB
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-500 shrink-0" />
              <span className="line-clamp-1">{show.venueName || show.location}</span>
            </div>
          </div>
        </div>

        {/* VIEW SHOW BUTTON */}
        <Link
          href={`/shows/${show.slug}`}
          className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-600/25 transition-all group-hover:shadow-red-600/40 active:scale-[0.98]"
        >
          <Ticket className="w-4 h-4" />
          <span>Lihat Jadwal & Tiket</span>
        </Link>
      </div>
    </div>
  );
}
