"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Building2,
  Calendar,
  Clock,
  Ticket,
  ExternalLink,
  Users,
  Sparkles,
  Search,
  CheckCircle2,
  Phone,
  Drama,
  ChevronRight,
  Filter,
} from "lucide-react";
import { VenueData, ShowData } from "@/lib/db-store";

interface VenueWithShows extends VenueData {
  showsCount: number;
  shows: ShowData[];
}

const CITIES = [
  { id: "ALL", label: "Semua Kota" },
  { id: "Cianjur", label: "Cianjur" },
  { id: "Jakarta", label: "Jakarta" },
  { id: "Bandung", label: "Bandung" },
  { id: "Yogyakarta", label: "Yogyakarta" },
  { id: "Surabaya", label: "Surabaya" },
];

export default function VenuesPage() {
  const [venues, setVenues] = useState<VenueWithShows[]>([]);
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/venues")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setVenues(data);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const filteredVenues = venues.filter((v) => {
    const matchesCity = selectedCity === "ALL" || v.city.toLowerCase() === selectedCity.toLowerCase();
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCity && matchesSearch;
  });

  // Highlight Dewan Kesenian Cianjur
  const cianjurVenue = venues.find((v) => v.id === "venue_dkc");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* HEADER SECTION */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-widest">
          <Building2 className="w-4 h-4" />
          <span>Direktori Lokasi Panggung Teater</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Gedung Kesenian & Lokasi Teater
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Jelajahi panggung pertunjukan drama teater ikonik di berbagai kota di Indonesia — mulai dari kehangatan seni di{" "}
          <strong className="text-red-600 dark:text-red-400">Dewan Kesenian Cianjur</strong>, hingga gedung megah di Jakarta, Bandung, Yogyakarta, dan Surabaya.
        </p>
      </div>

      {/* SPECIAL SPOTLIGHT: DEWAN KESENIAN CIANJUR (DKC) */}
      {cianjurVenue && (
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-[#151522] to-slate-900 border border-amber-500/30 shadow-2xl p-6 sm:p-10 text-white">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* LEFT: IMAGE */}
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden shadow-2xl h-64 sm:h-80 bg-slate-950">
              <img
                src={cianjurVenue.image}
                alt={cianjurVenue.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg">
                  📍 Sorotan Lokasi Panggung
                </span>
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-bold text-xs">
                  {cianjurVenue.capacity} Kursi Penonton
                </span>
              </div>
            </div>

            {/* RIGHT: INFO & DRAMA ON STAGE */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Kota Cianjur, Jawa Barat</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {cianjurVenue.name}
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {cianjurVenue.description}
              </p>

              <div className="flex items-start gap-2 text-xs text-slate-300">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{cianjurVenue.address}</span>
              </div>

              {/* FACILITIES TAGS */}
              <div className="flex flex-wrap gap-2 pt-1">
                {cianjurVenue.facilities.map((fac, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/10 text-slate-200 border border-white/10"
                  >
                    ✓ {fac}
                  </span>
                ))}
              </div>

              {/* ACTION & DRAMA LINK */}
              <div className="pt-3 flex flex-wrap items-center gap-3">
                <a
                  href={cianjurVenue.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 transition-all flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Buka di Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <Link
                  href="/shows?city=Cianjur"
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all flex items-center gap-1.5"
                >
                  <Drama className="w-3.5 h-3.5" />
                  <span>Lihat Jadwal Drama di Cianjur ({cianjurVenue.showsCount} Pertunjukan)</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILTER & SEARCH BAR */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* CITY PILLS */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1">
            {CITIES.map((city) => (
              <button
                key={city.id}
                onClick={() => setSelectedCity(city.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCity === city.id
                    ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                    : "bg-white dark:bg-[#151522] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
                }`}
              >
                {city.label}
              </button>
            ))}
          </div>

          {/* SEARCH INPUT */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari gedung atau kota..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-[#151522] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500 transition-colors shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* VENUES GRID */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400">Memuat daftar gedung teater...</div>
      ) : filteredVenues.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-[#12121c] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <Filter className="w-10 h-10 mx-auto text-slate-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Tidak ada lokasi teater yang cocok
          </h3>
          <p className="text-xs text-slate-400">Coba pilih kota lain atau ubah kata kunci pencarian Anda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVenues.map((venue) => (
            <div
              key={venue.id}
              className="rounded-3xl bg-white dark:bg-[#151522] border border-slate-200 dark:border-slate-800/80 shadow-lg hover:shadow-2xl hover:border-red-500/40 transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div>
                {/* VENUE IMAGE */}
                <div className="relative h-52 w-full overflow-hidden bg-slate-900">
                  <img
                    src={venue.image}
                    alt={venue.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-md">
                      {venue.city}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white font-semibold">
                    <span className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      {venue.capacity} Kursi
                    </span>
                    <span className="bg-red-600/90 backdrop-blur-md px-2.5 py-1 rounded-lg font-bold">
                      {venue.showsCount} Pertunjukan
                    </span>
                  </div>
                </div>

                {/* VENUE BODY */}
                <div className="p-6 space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest block">
                      {venue.province}
                    </span>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-red-600 transition-colors line-clamp-1">
                      {venue.name}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {venue.description}
                  </p>

                  <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
                    <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{venue.address}</span>
                  </div>

                  {/* FACILITIES */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">
                      Fasilitas Panggung:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {venue.facilities.slice(0, 3).map((f, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          {f}
                        </span>
                      ))}
                      {venue.facilities.length > 3 && (
                        <span className="text-[10px] font-bold text-slate-400 px-1 py-0.5">
                          +{venue.facilities.length - 3} lainnya
                        </span>
                      )}
                    </div>
                  </div>

                  {/* UPCOMING SHOWS PREVIEW */}
                  {venue.shows && venue.shows.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
                      <span className="text-[10px] font-black text-red-600 uppercase tracking-wider block">
                        Jadwal Drama Terdekat:
                      </span>
                      {venue.shows.slice(0, 2).map((s) => (
                        <Link
                          key={s.id}
                          href={`/shows/${s.slug}`}
                          className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
                        >
                          <span className="truncate max-w-[180px]">{s.title}</span>
                          <span className="text-[10px] text-red-600 dark:text-red-400 shrink-0 font-semibold">
                            {s.startTime} WIB &rarr;
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* CARD FOOTER */}
              <div className="p-6 pt-0 flex items-center gap-2">
                <a
                  href={venue.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>Peta Lokasi</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>

                <Link
                  href={`/shows?city=${encodeURIComponent(venue.city)}`}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold text-center shadow-md shadow-red-600/20 transition-all flex items-center justify-center gap-1"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>Pesan Tiket</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
