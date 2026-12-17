"use client";

import React, { useEffect, useState, use, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShowData, SeatData } from "@/lib/db-store";
import { useAuth } from "@/components/auth-provider";
import { SeatMap } from "@/components/seat-map";
import { Drama, ChevronLeft } from "lucide-react";
import Link from "next/link";

function SelectSeatContent({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tierParam = searchParams.get("tier");
  const initialCategory: "REGULAR" | "VIP" = tierParam === "VIP" ? "VIP" : "REGULAR";

  const { user, isLoading: authLoading } = useAuth();
  const [show, setShow] = useState<ShowData | null>(null);
  const [seats, setSeats] = useState<SeatData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      // Redirect if not logged in
      router.push(`/shows/${slug}`);
      return;
    }

    fetch(`/api/shows/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setShow(data);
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
  }, [slug, user, authLoading, router]);

  if (isLoading || authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        Memuat layout denah kursi...
      </div>
    );
  }

  if (!show) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        Pertunjukan tidak ditemukan.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <Link
            href={`/shows/${slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-600 transition-colors mb-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Kembali ke Detail Pertunjukan
          </Link>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Pilih Kursi {initialCategory === "VIP" ? "VIP" : "Reguler"} - {show.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
            <span>📍 {show.venueName || show.location}</span>
            <span>•</span>
            {(() => {
              const schedId = searchParams.get("scheduleId");
              const activeSched = show.schedules?.find((s) => s.id === schedId) || show.schedules?.[0];
              return activeSched ? (
                <span className="font-semibold text-red-600 dark:text-red-400">
                  {activeSched.sessionName} • {activeSched.startTime} - {activeSched.endTime} WIB
                </span>
              ) : (
                <span>{show.startTime} WIB</span>
              );
            })()}
          </p>
        </div>

        <div
          className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs font-black ${
            initialCategory === "VIP"
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
              : "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30"
          }`}
        >
          {initialCategory === "VIP" ? (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Kategori Kursi VIP (Premium)
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              Kategori Kursi Reguler
            </span>
          )}
        </div>
      </div>

      {/* SEAT MAP COMPONENT DEDICATED TO THIS TIER */}
      <SeatMap show={show} seats={seats} tier={initialCategory} slug={slug} />
    </div>
  );
}

export default function SelectSeatPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
          Memuat halaman pemilihan kursi...
        </div>
      }
    >
      <SelectSeatContent slug={slug} />
    </Suspense>
  );
}
