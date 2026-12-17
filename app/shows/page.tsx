"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShowData, THEATER_GENRES } from "@/lib/db-store";
import { ShowCard } from "@/components/show-card";
import { Search, Calendar, Filter, Drama, MapPin, Building2, Sparkles, X } from "lucide-react";

const CITIES = [
  { id: "ALL", label: "Semua Kota" },
  { id: "Cianjur", label: "📍 Cianjur" },
  { id: "Jakarta", label: "Jakarta" },
  { id: "Bandung", label: "Bandung" },
  { id: "Yogyakarta", label: "Yogyakarta" },
  { id: "Surabaya", label: "Surabaya" },
];

function ShowsContent() {
  const searchParams = useSearchParams();
  const cityParam = searchParams.get("city") || "ALL";
  const genreParam = searchParams.get("genre") || "ALL";

  const [shows, setShows] = useState<ShowData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState(cityParam);
  const [selectedGenre, setSelectedGenre] = useState(genreParam);
  const [selectedDate, setSelectedDate] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (cityParam) {
      setSelectedCity(cityParam);
    }
  }, [cityParam]);

  useEffect(() => {
    if (genreParam) {
      setSelectedGenre(genreParam);
    }
  }, [genreParam]);

  useEffect(() => {
    fetch("/api/shows")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setShows(data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredShows = shows.filter((show) => {
    const matchesSearch =
      show.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      show.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (show.city && show.city.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (show.venueName && show.venueName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (show.genre && show.genre.toLowerCase().includes(searchQuery.toLowerCase())) ||
      show.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCity =
      selectedCity === "ALL" ||
      (show.city && show.city.toLowerCase() === selectedCity.toLowerCase()) ||
      show.location.toLowerCase().includes(selectedCity.toLowerCase());

    const matchesGenre =
      selectedGenre === "ALL" ||
      (show.genre && show.genre.toLowerCase() === selectedGenre.toLowerCase());

    const matchesDate =
      !selectedDate ||
      show.date.startsWith(selectedDate) ||
      (show.schedules && show.schedules.some((s) => s.date === selectedDate));

    return matchesSearch && matchesCity && matchesGenre && matchesDate && show.status === "PUBLISHED";
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* PAGE HEADER */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 dark:bg-red-500/15 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-widest">
          <Drama className="w-4 h-4" />
          <span>Katalog & Jadwal Panggung Teater</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Explore All Shows
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Temukan jadwal pementasan teater dan drama panggung di kota pilihanmu. Pilih jadwal sesi yang sesuai dan amankan kursimu.
        </p>
      </div>

      {/* SEARCH & FILTERS BAR */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        {/* ROW 1: SEARCH & DATE */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* SEARCH INPUT */}
          <div className="sm:col-span-8 relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari judul drama, nama gedung (misal: Dewan Kesenian Cianjur), atau kota..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>

          {/* DATE FILTER */}
          <div className="sm:col-span-4 relative">
            <Calendar className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>
        </div>

        {/* ROW 2: CITY FILTER PILLS */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider mr-1 hidden sm:inline">
              Kota:
            </span>
            {CITIES.map((city) => (
              <button
                key={city.id}
                onClick={() => setSelectedCity(city.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedCity.toLowerCase() === city.id.toLowerCase()
                    ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {city.label}
              </button>
            ))}
          </div>

          <Link
            href="/venues"
            className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 shrink-0"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Lihat Daftar Gedung Teater &rarr;</span>
          </Link>
        </div>

        {/* ROW 3: GENRE FILTER PILLS */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider mr-1 hidden sm:inline">
              Genre:
            </span>
            {THEATER_GENRES.map((g) => {
              const isSelected = selectedGenre.toLowerCase() === g.id.toLowerCase();
              const count =
                g.id === "ALL"
                  ? shows.filter((s) => s.status === "PUBLISHED").length
                  : shows.filter(
                      (s) =>
                        s.status === "PUBLISHED" &&
                        s.genre?.toLowerCase() === g.id.toLowerCase()
                    ).length;

              return (
                <button
                  key={g.id}
                  onClick={() => setSelectedGenre(g.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-red-600 text-white shadow-md shadow-red-600/30 scale-105"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                  title={g.description}
                >
                  <span>{g.icon}</span>
                  <span>{g.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                      isSelected
                        ? "bg-white/25 text-white"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* NOTICE WHEN GENRE FILTER ACTIVE */}
      {selectedGenre !== "ALL" && (
        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs font-semibold flex items-center justify-between gap-2.5 animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-500 shrink-0" />
            <span className="text-slate-800 dark:text-slate-200">
              Menampilkan teater bergenre:{" "}
              <strong className="text-red-600 dark:text-red-400 font-bold">
                {selectedGenre}
              </strong>{" "}
              ({filteredShows.length} pertunjukan ditemukan)
            </span>
          </div>
          <button
            onClick={() => setSelectedGenre("ALL")}
            className="text-xs font-bold text-slate-500 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Genre</span>
          </button>
        </div>
      )}

      {/* NOTICE WHEN CIANJUR FILTER ACTIVE */}
      {selectedCity.toLowerCase() === "cianjur" && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2.5 animate-fade-in">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            Menampilkan jadwal pementasan teater di <strong>Gedung Dewan Kesenian Cianjur (DKC)</strong>, Pamoyanan, Cianjur.
          </span>
        </div>
      )}

      {/* SHOW CARDS GRID */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400">Memuat katalog pertunjukan teater...</div>
      ) : filteredShows.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-[#12121c] rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <Filter className="w-12 h-12 mx-auto stroke-1 text-slate-400" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Tidak ada pertunjukan ditemukan
          </h3>
          <p className="text-xs text-slate-400">
            Coba ubah kata kunci pencarian, filter kota, atau tanggal filter Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredShows.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShowsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
          Memuat halaman pertunjukan...
        </div>
      }
    >
      <ShowsContent />
    </Suspense>
  );
}
