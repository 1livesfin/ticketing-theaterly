"use client";

import React, { useEffect, useState } from "react";
import { ShowData, THEATER_GENRES } from "@/lib/db-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  Trash2,
  Settings,
  X,
  Building2,
  Sparkles,
} from "lucide-react";

export default function AdminShowsPage() {
  const [shows, setShows] = useState<ShowData[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [seatConfigModal, setSeatConfigModal] = useState<ShowData | null>(null);

  // FORM DATA FOR CREATE SHOW
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    poster: "",
    genre: "Tragedi",
    city: "Cianjur",
    venueId: "venue_dkc",
    venueName: "Gedung Dewan Kesenian Cianjur (DKC)",
    location: "Dewan Kesenian Cianjur, Pamoyanan",
    address: "Jl. Siliwangi No. 42, Pamoyanan, Kec. Cianjur",
    date: "2026-10-15",
    startTime: "19:00",
    endTime: "21:30",
    regularPrice: 50000,
    vipPrice: 100000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 5,
    status: "PUBLISHED" as const,
  });

  const [seatConfig, setSeatConfig] = useState({
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 5,
    regularPrice: 50000,
    vipPrice: 100000,
  });

  const loadShows = () => {
    fetch("/api/shows")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setShows(data);
      })
      .catch((err) => console.error("Failed to load shows:", err));
  };

  useEffect(() => {
    loadShows();
  }, []);

  const handleCreateShow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        loadShows();
      }
    } catch (err) {
      console.error("Create show error:", err);
    }
  };

  const handleDeleteShow = async (slug: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus pertunjukan teater ini?")) {
      await fetch(`/api/shows/${slug}`, { method: "DELETE" });
      loadShows();
    }
  };

  const handleUpdateSeatConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seatConfigModal) return;
    try {
      const res = await fetch(`/api/seats/${seatConfigModal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seatConfig),
      });
      if (res.ok) {
        setSeatConfigModal(null);
        loadShows();
      }
    } catch (err) {
      console.error("Update seat config error:", err);
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Manage Shows & Genres
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelola jadwal, genre teater, informasi, harga tiket regular/VIP, dan status pertunjukan teater.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pertunjukan</span>
        </button>
      </div>

      {/* SHOWS TABLE */}
      <div className="bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-400 uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Pertunjukan & Genre</th>
                <th className="p-4">Tanggal & Waktu</th>
                <th className="p-4">Lokasi & Gedung</th>
                <th className="p-4">Harga Regular / VIP</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {shows.map((show) => (
                <tr key={show.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={show.poster}
                      alt={show.title}
                      className="w-12 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">{show.title}</h4>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="text-xs text-slate-400 font-mono">/{show.slug}</span>
                        {show.genre && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 inline-flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>{show.genre}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="p-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-red-500" />
                      <span>{formatDate(show.date)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {show.startTime} - {show.endTime} WIB
                      </span>
                    </div>
                  </td>

                  <td className="p-4 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span className="max-w-xs truncate">{show.venueName || show.location}</span>
                    </div>
                    {show.city && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-[10px]">
                        📍 {show.city}
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-xs font-bold">
                    <span className="text-slate-900 dark:text-white block">
                      Reg: {formatCurrency(show.regularPrice)}
                    </span>
                    <span className="text-amber-500 block">
                      VIP: {formatCurrency(show.vipPrice)}
                    </span>
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        show.status === "PUBLISHED"
                          ? "bg-emerald-500/20 text-emerald-500"
                          : show.status === "DRAFT"
                          ? "bg-amber-500/20 text-amber-500"
                          : "bg-red-500/20 text-red-500"
                      }`}
                    >
                      {show.status}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setSeatConfigModal(show);
                          setSeatConfig({
                            rows: show.rows || 4,
                            seatsPerRow: show.seatsPerRow || 6,
                            vipSeats: show.vipSeats || 5,
                            regularPrice: show.regularPrice || 50000,
                            vipPrice: show.vipPrice || 100000,
                          });
                        }}
                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Atur Denah Kursi"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteShow(show.slug)}
                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-colors"
                        title="Hapus Pertunjukan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE SHOW MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Tambah Pertunjukan Teater Baru
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateShow} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Judul Pementasan Drama</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: e.target.value,
                        slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                      })
                    }
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">URL Slug</label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* GENRE SELECTOR */}
              <div>
                <label className="block text-slate-400 mb-1 font-bold">
                  Kategori Genre Teater
                </label>
                <select
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                >
                  {THEATER_GENRES.filter((g) => g.id !== "ALL").map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.icon} {g.name} - {g.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Sinopsis / Deskripsi Cerita</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Poster Image URL</label>
                <input
                  type="text"
                  required
                  value={formData.poster}
                  onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              {/* VENUE & LOCATION SELECTION */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
                <div>
                  <label className="block text-amber-500 font-bold mb-1">
                    Pilih Gedung Teater / Venue:
                  </label>
                  <select
                    value={formData.venueId}
                    onChange={(e) => {
                      const vId = e.target.value;
                      if (vId === "venue_dkc") {
                        setFormData({
                          ...formData,
                          venueId: "venue_dkc",
                          city: "Cianjur",
                          venueName: "Gedung Dewan Kesenian Cianjur (DKC)",
                          location: "Dewan Kesenian Cianjur, Pamoyanan",
                          address: "Jl. Siliwangi No. 42, Pamoyanan, Kec. Cianjur",
                        });
                      } else if (vId === "venue_gkj") {
                        setFormData({
                          ...formData,
                          venueId: "venue_gkj",
                          city: "Jakarta",
                          venueName: "Gedung Kesenian Jakarta (GKJ)",
                          location: "Gedung Kesenian Jakarta, Pasar Baru",
                          address: "Jl. Gedung Kesenian No. 1, Pasar Baru, Jakarta Pusat",
                        });
                      } else if (vId === "venue_tim") {
                        setFormData({
                          ...formData,
                          venueId: "venue_tim",
                          city: "Jakarta",
                          venueName: "Graha Bhakti Budaya (Taman Ismail Marzuki)",
                          location: "Taman Ismail Marzuki, Jakarta Pusat",
                          address: "Jl. Cikini Raya No. 73, Cikini, Menteng, Jakarta Pusat",
                        });
                      } else if (vId === "venue_dago") {
                        setFormData({
                          ...formData,
                          venueId: "venue_dago",
                          city: "Bandung",
                          venueName: "Teater Tertutup Dago Tea House",
                          location: "Teater Tertutup Dago Tea House, Bandung",
                          address: "Jl. Bukit Dago Selatan No. 53B, Dago, Bandung",
                        });
                      } else if (vId === "venue_tby") {
                        setFormData({
                          ...formData,
                          venueId: "venue_tby",
                          city: "Yogyakarta",
                          venueName: "Concert Hall Taman Budaya Yogyakarta (TBY)",
                          location: "Concert Hall Taman Budaya Yogyakarta (TBY)",
                          address: "Jl. Sriwedani No. 1, Ngupasan, Yogyakarta",
                        });
                      } else if (vId === "venue_surabaya") {
                        setFormData({
                          ...formData,
                          venueId: "venue_surabaya",
                          city: "Surabaya",
                          venueName: "Gedung Kesenian Cak Durasim (Balai Pemuda)",
                          location: "Gedung Kesenian Cak Durasim, Surabaya",
                          address: "Jl. Genteng Kali No. 85, Genteng, Kota Surabaya",
                        });
                      }
                    }}
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  >
                    <option value="venue_dkc">📍 Dewan Kesenian Cianjur (DKC) - Cianjur</option>
                    <option value="venue_gkj">📍 Gedung Kesenian Jakarta (GKJ) - Jakarta</option>
                    <option value="venue_tim">📍 Graha Bhakti Budaya (TIM) - Jakarta</option>
                    <option value="venue_dago">📍 Teater Tertutup Dago Tea House - Bandung</option>
                    <option value="venue_tby">📍 Concert Hall Taman Budaya Yogyakarta - Yogyakarta</option>
                    <option value="venue_surabaya">📍 Gedung Kesenian Cak Durasim - Surabaya</option>
                  </select>
                </div>
              </div>

              {/* DATE & TIME */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Jam Mulai</label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Jam Selesai</label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* PRICES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Harga Tiket Regular (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formData.regularPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, regularPrice: Number(e.target.value) })
                    }
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-amber-500 mb-1">Harga Tiket VIP (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formData.vipPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, vipPrice: Number(e.target.value) })
                    }
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-600/30"
                >
                  Simpan Pertunjukan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SEAT CONFIG MODAL */}
      {seatConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Atur Denah Kursi
                </h3>
                <p className="text-xs text-slate-400">{seatConfigModal.title}</p>
              </div>
              <button
                onClick={() => setSeatConfigModal(null)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSeatConfig} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-400 mb-1">Jumlah Baris Kursi (A, B, C...)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={seatConfig.rows}
                  onChange={(e) => setSeatConfig({ ...seatConfig, rows: Number(e.target.value) })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Kursi Per Baris</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={seatConfig.seatsPerRow}
                  onChange={(e) =>
                    setSeatConfig({ ...seatConfig, seatsPerRow: Number(e.target.value) })
                  }
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-amber-500 mb-1">Jumlah Kursi VIP</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={seatConfig.vipSeats}
                  onChange={(e) =>
                    setSeatConfig({ ...seatConfig, vipSeats: Number(e.target.value) })
                  }
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSeatConfigModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-600/30"
                >
                  Simpan Konfigurasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
