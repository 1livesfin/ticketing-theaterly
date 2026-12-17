"use client";

import React, { useEffect, useState, use } from "react";
import { ShowData, SeatData } from "@/lib/db-store";
import { formatCurrency } from "@/lib/utils";
import { Armchair, Star, Save, Lock, CheckCircle2, ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function AdminSeatsPage({ params }: { params: Promise<{ showId: string }> }) {
  const { showId } = use(params);
  const [show, setShow] = useState<ShowData | null>(null);
  const [seats, setSeats] = useState<SeatData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [config, setConfig] = useState({
    rows: 5,
    seatsPerRow: 6,
    vipSeats: 5,
    regularPrice: 50000,
    vipPrice: 100000,
  });

  const loadData = () => {
    fetch(`/api/shows`)
      .then((r) => r.json())
      .then((showsData) => {
        if (Array.isArray(showsData)) {
          const s = showsData.find((item) => item.id === showId);
          if (s) {
            setShow(s);
            setConfig({
              rows: s.rows,
              seatsPerRow: s.seatsPerRow,
              vipSeats: s.vipSeats,
              regularPrice: s.regularPrice,
              vipPrice: s.vipPrice,
            });
          }
        }
        return fetch(`/api/seats/${showId}`);
      })
      .then((r) => r.json())
      .then((seatData) => {
        if (Array.isArray(seatData)) setSeats(seatData);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [showId]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch(`/api/seats/${showId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        setSaveSuccess(true);
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const availableCount = seats.filter((s) => s.status === "AVAILABLE").length;
  const heldCount = seats.filter((s) => s.status === "HELD").length;
  const soldCount = seats.filter((s) => s.status === "SOLD").length;

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/shows"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-red-500 mb-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Kembali ke Daftar Shows
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Manage Seats Layout - {show?.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Konfigurasi jumlah baris, kursi per baris, jumlah VIP, serta harga tiket per kategori.
          </p>
        </div>
      </div>

      {/* STATS OVERVIEW FOR SEATS */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 text-center">
          <span className="text-xs font-bold text-slate-400 block">Available Seats</span>
          <span className="text-2xl font-black text-emerald-500">{availableCount}</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 text-center">
          <span className="text-xs font-bold text-slate-400 block">Held Seats</span>
          <span className="text-2xl font-black text-amber-500">{heldCount}</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 text-center">
          <span className="text-xs font-bold text-slate-400 block">Sold Seats</span>
          <span className="text-2xl font-black text-red-600">{soldCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* CONFIG FORM */}
        <div className="lg:col-span-4 bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <Armchair className="w-5 h-5 text-red-600" />
            Pengaturan Layout Kursi
          </h3>

          <form onSubmit={handleSaveConfig} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block text-slate-400 mb-1">Jumlah Baris Regular (Rows)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={config.rows}
                onChange={(e) => setConfig({ ...config, rows: Number(e.target.value) })}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Kursi Per Baris (Seats Per Row)</label>
              <input
                type="number"
                min={1}
                max={12}
                value={config.seatsPerRow}
                onChange={(e) => setConfig({ ...config, seatsPerRow: Number(e.target.value) })}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Jumlah VIP Seats</label>
              <input
                type="number"
                min={0}
                max={20}
                value={config.vipSeats}
                onChange={(e) => setConfig({ ...config, vipSeats: Number(e.target.value) })}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div>
                <label className="block text-slate-400 mb-1">Harga Tiket Regular (Rp)</label>
                <input
                  type="number"
                  value={config.regularPrice}
                  onChange={(e) => setConfig({ ...config, regularPrice: Number(e.target.value) })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Harga Tiket VIP (Rp)</label>
                <input
                  type="number"
                  value={config.vipPrice}
                  onChange={(e) => setConfig({ ...config, vipPrice: Number(e.target.value) })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                />
              </div>
            </div>

            {saveSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Layout & harga berhasil diperbarui!</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-600/30"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? "Saving..." : "Update Layout & Price"}</span>
            </button>
          </form>
        </div>

        {/* PREVIEW SEAT LAYOUT */}
        <div className="lg:col-span-8 bg-white dark:bg-[#141420] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <h3 className="text-lg font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-4">
            Live Seat Layout Preview
          </h3>

          {/* STAGE */}
          <div className="stage-curve mx-auto max-w-md mb-6 flex items-center justify-center">
            <span className="text-xs font-black text-red-100 uppercase tracking-widest">STAGE</span>
          </div>

          <div className="space-y-4 overflow-x-auto pb-4">
            {seats.length === 0 ? (
              <div className="py-12 text-center text-slate-400">Loading seat preview...</div>
            ) : (
              <div className="flex flex-col items-center gap-3 min-w-max">
                {/* Render Regular Grid */}
                {Array.from({ length: config.rows }).map((_, r) => {
                  const rowLabel = String.fromCharCode(65 + r);
                  const rowSeats = seats.filter((s) => s.rowLabel === rowLabel);
                  return (
                    <div key={rowLabel} className="flex items-center gap-3">
                      <span className="w-5 text-xs font-black text-slate-400">{rowLabel}</span>
                      <div className="flex items-center gap-2">
                        {rowSeats.map((s) => (
                          <div
                            key={s.id}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold border ${
                              s.status === "SOLD"
                                ? "bg-red-950/40 text-red-400 border-red-800"
                                : s.status === "HELD"
                                ? "bg-amber-950/40 text-amber-400 border-amber-800"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
                            }`}
                          >
                            {s.seatNumber}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {/* Render VIP Section */}
                {config.vipSeats > 0 && (
                  <div className="pt-6 mt-4 border-t border-amber-500/30 w-full text-center">
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest block mb-2">
                      VIP AREA
                    </span>
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      {seats
                        .filter((s) => s.type === "VIP")
                        .map((s) => (
                          <div
                            key={s.id}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold border-2 ${
                              s.status === "SOLD"
                                ? "bg-red-950/40 text-red-400 border-red-800"
                                : "bg-amber-500/10 text-amber-500 border-amber-500/60"
                            }`}
                          >
                            {s.seatNumber}
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
