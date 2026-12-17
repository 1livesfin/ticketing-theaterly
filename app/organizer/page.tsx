"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { THEATER_GENRES, INITIAL_VENUES, ShowData } from "@/lib/db-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Drama,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Armchair,
  DollarSign,
  Users,
  Search,
  CheckCircle2,
  ExternalLink,
  Edit3,
  Trash2,
  ScanLine,
  ArrowRight,
  Sparkles,
  Building2,
  ChevronRight,
  TrendingUp,
  Image as ImageIcon,
  Check,
  AlertCircle,
  RefreshCw,
  Eye,
  Sliders,
  X,
  FileText,
  UserCheck,
} from "lucide-react";

// Preset curated theater posters for quick selection
const PRESET_POSTERS = [
  {
    name: "Pentas Musikal Akbar",
    url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Drama Tragedi Klasik",
    url: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Lakon Panggung Sastra",
    url: "https://images.unsplash.com/photo-1503095396549-807759245b35?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Komedi Satir Rakyat",
    url: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Teater Tari Kontemporer",
    url: "https://images.unsplash.com/photo-1469488865564-c2de10f69f96?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Sendratari Kolosal Nusantara",
    url: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?q=80&w=1200&auto=format&fit=crop",
  },
];

interface OrganizerStats {
  totalShows: number;
  totalTicketsSold: number;
  totalRevenue: number;
  occupancyRate: number;
  checkedInTickets: number;
  shows: (ShowData & {
    ticketsSold: number;
    capacity: number;
    revenue: number;
    attendeesCount: number;
  })[];
  orders: any[];
  tickets: any[];
}

export default function OrganizerDashboardPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading, loginAsDemoOrganizer } = useAuth();

  const [activeTab, setActiveTab] = useState<"shows" | "new" | "attendees">("shows");
  const [stats, setStats] = useState<OrganizerStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  // Show Details / Attendee Drawer Modal
  const [selectedShowDetails, setSelectedShowDetails] = useState<any | null>(null);

  // Edit Show Modal
  const [editingShow, setEditingShow] = useState<ShowData | null>(null);

  // Form State for Registering New Event
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    poster: PRESET_POSTERS[0].url,
    genre: "Tragedi",
    venueId: "venue_dkc",
    venueName: "Gedung Dewan Kesenian Cianjur (DKC)",
    location: "Dewan Kesenian Cianjur, Pamoyanan",
    city: "Cianjur",
    address: "Jl. Siliwangi No. 42, Pamoyanan, Kec. Cianjur, Kabupaten Cianjur",
    date: "2026-10-15",
    startTime: "19:30",
    endTime: "22:00",
    sessionName: "Sesi Utama",
    regularPrice: 50000,
    vipPrice: 100000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 6,
    status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
  });

  const [isSubmittingShow, setIsSubmittingShow] = useState(false);
  const [showCreatedMessage, setShowCreatedMessage] = useState<string | null>(null);

  // Fetch Organizer Stats and Shows
  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setIsLoadingStats(true);
    try {
      const res = await fetch(`/api/organizer/stats?organizerId=${encodeURIComponent(user.id)}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to load organizer stats:", err);
    } finally {
      setIsLoadingStats(false);
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthLoading && user) {
      loadDashboardData();
    }
  }, [isAuthLoading, user, loadDashboardData]);

  // Handle Venue Selection Change
  const handleVenueChange = (venueId: string) => {
    const venue = INITIAL_VENUES.find((v) => v.id === venueId);
    if (venue) {
      setFormData((prev) => ({
        ...prev,
        venueId: venue.id,
        venueName: venue.name,
        location: venue.name,
        city: venue.city,
        address: venue.address,
      }));
    }
  };

  // Auto-generate slug from title
  const handleTitleChange = (title: string) => {
    const autoSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    setFormData((prev) => ({
      ...prev,
      title,
      slug: autoSlug,
    }));
  };

  // Submit New Show
  const handleCreateShow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmittingShow(true);
    setShowCreatedMessage(null);

    try {
      const payload = {
        ...formData,
        organizerId: user.id,
        organizerName: user.organizationName || user.name,
        schedules: [
          {
            id: `sch_${Date.now()}_1`,
            date: formData.date,
            startTime: formData.startTime,
            endTime: formData.endTime,
            sessionName: formData.sessionName || "Sesi Utama",
            hallName: formData.venueName,
            status: "AVAILABLE",
          },
        ],
      };

      const res = await fetch("/api/shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowCreatedMessage("Pertunjukan berhasil didaftarkan dan tayang!");
        setFormData({
          title: "",
          slug: "",
          description: "",
          poster: PRESET_POSTERS[0].url,
          genre: "Tragedi",
          venueId: "venue_dkc",
          venueName: "Gedung Dewan Kesenian Cianjur (DKC)",
          location: "Dewan Kesenian Cianjur, Pamoyanan",
          city: "Cianjur",
          address: "Jl. Siliwangi No. 42, Pamoyanan, Kec. Cianjur, Kabupaten Cianjur",
          date: "2026-10-15",
          startTime: "19:30",
          endTime: "22:00",
          sessionName: "Sesi Utama",
          regularPrice: 50000,
          vipPrice: 100000,
          rows: 4,
          seatsPerRow: 6,
          vipSeats: 6,
          status: "PUBLISHED",
        });
        await loadDashboardData();
        setTimeout(() => {
          setActiveTab("shows");
          setShowCreatedMessage(null);
        }, 1200);
      } else {
        const data = await res.json();
        alert(data.error || "Gagal membuat pementasan");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsSubmittingShow(false);
    }
  };

  // Handle Edit Submit
  const handleUpdateShow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShow) return;

    try {
      const res = await fetch(`/api/shows/${editingShow.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingShow),
      });
      if (res.ok) {
        setEditingShow(null);
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
      alert("Gagal memperbarui pertunjukan");
    }
  };

  // Delete Show
  const handleDeleteShow = async (slug: string, title: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus pementasan "${title}"?`)) return;
    try {
      const res = await fetch(`/api/shows/${slug}`, { method: "DELETE" });
      if (res.ok) {
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus pementasan");
    }
  };

  // Guard: Not logged in or Role USER
  if (!isAuthLoading && (!user || (user.role !== "ORGANIZER" && user.role !== "ADMIN"))) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Akses Dashboard Organizer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Halaman ini dikhususkan bagi penyelenggara acara, sanggar seni, atau komunitas teater yang telah terdaftar sebagai <strong>Organizer</strong>.
            </p>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/organizer/register"
              className="w-full block py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all"
            >
              Daftar Sebagai Organizer Baru
            </Link>

            <button
              type="button"
              onClick={loginAsDemoOrganizer}
              className="w-full py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs border border-amber-500/30 transition-all cursor-pointer"
            >
              Coba Masuk Akun Demo Organizer (1-Klik)
            </button>

            <Link
              href="/login"
              className="w-full block py-2.5 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-xs font-semibold"
            >
              Sudah punya akun? Masuk
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Filter shows
  const displayedShows = (stats?.shows || []).filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.genre && s.genre.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === "ALL" || s.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-[#0a0a10] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* TOP ORGANIZER PROFILE BANNER */}
        <div className="rounded-3xl bg-gradient-to-r from-red-600 via-rose-700 to-amber-600 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-2xl font-black border border-white/20 shadow-inner">
                <Drama className="w-9 h-9" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-md">
                    Portal Organizer Teater
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Terverifikasi
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                  {user?.organizationName || user?.name || "Sanggar Teater"}
                </h1>
                <p className="text-xs text-white/80 mt-0.5">
                  PIC: {user?.name} &bull; {user?.email}
                </p>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setActiveTab("new")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-red-700 hover:bg-slate-100 text-xs font-black shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Daftarkan Acara Baru</span>
              </button>

              <Link
                href="/scanner"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/30 hover:bg-black/40 text-white text-xs font-bold backdrop-blur-md border border-white/20 transition-all"
                title="Buka Scanner Tiket Gerbang untuk Petugas"
              >
                <ScanLine className="w-4 h-4" />
                <span>Scanner Gerbang</span>
              </Link>

              <button
                onClick={loadDashboardData}
                disabled={isLoadingStats}
                className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer"
                title="Muat Ulang Data"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingStats ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>
        </div>

        {/* METRICS SUMMARY CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* TOTAL SHOWS */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total Pementasan
              </span>
              <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center">
                <Drama className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {stats?.totalShows ?? 0}
              </span>
              <span className="text-xs text-slate-400 ml-1.5">Acara</span>
            </div>
          </div>

          {/* TOTAL TICKETS SOLD */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Tiket Terjual
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Ticket className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {stats?.totalTicketsSold ?? 0}
              </span>
              <span className="text-xs text-slate-400 ml-1.5">Tiket</span>
            </div>
          </div>

          {/* TOTAL GROSS REVENUE */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total Omzet Penjualan
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {formatCurrency(stats?.totalRevenue ?? 0)}
              </span>
            </div>
          </div>

          {/* SEAT OCCUPANCY / CHECK-IN */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Okupansi & Check-in
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                <Armchair className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {stats?.occupancyRate ?? 0}%
              </span>
              <span className="text-xs text-purple-600 dark:text-purple-400 font-semibold">
                ({stats?.checkedInTickets ?? 0} Masuk)
              </span>
            </div>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 sm:gap-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("shows")}
            className={`pb-3 px-2 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "shows"
                ? "border-red-600 text-red-600 dark:text-red-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Drama className="w-4 h-4" />
            <span>Acara Saya ({stats?.totalShows ?? 0})</span>
          </button>

          <button
            onClick={() => setActiveTab("new")}
            className={`pb-3 px-2 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "new"
                ? "border-red-600 text-red-600 dark:text-red-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Daftarkan Acara Baru</span>
          </button>

          <button
            onClick={() => setActiveTab("attendees")}
            className={`pb-3 px-2 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "attendees"
                ? "border-red-600 text-red-600 dark:text-red-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Penjualan & Penonton ({stats?.orders?.length ?? 0})</span>
          </button>
        </div>

        {/* TAB 1: ACARA SAYA */}
        {activeTab === "shows" && (
          <div className="space-y-6">
            {/* SEARCH & FILTERS */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari judul atau lokasi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12121a] text-xs focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-xs text-slate-400">Status:</span>
                {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      statusFilter === st
                        ? "bg-red-600 text-white shadow-sm"
                        : "bg-white dark:bg-[#12121a] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {st === "ALL" ? "Semua" : st}
                  </button>
                ))}
              </div>
            </div>

            {/* SHOW LIST */}
            {displayedShows.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-600 flex items-center justify-center mx-auto">
                  <Drama className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Belum Ada Acara Ditemukan
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {searchQuery
                    ? "Tidak ada pementasan teater yang sesuai dengan filter pencarian Anda."
                    : "Anda belum mendaftarkan pementasan teater. Klik tombol di bawah untuk mendaftarkan karya pertama Anda!"}
                </p>
                <button
                  onClick={() => setActiveTab("new")}
                  className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs shadow-md shadow-red-600/30 inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Daftarkan Acara Sekarang</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedShows.map((show) => {
                  const percentSold =
                    show.capacity > 0
                      ? Math.min(100, Math.round((show.ticketsSold / show.capacity) * 100))
                      : 0;

                  return (
                    <div
                      key={show.id}
                      className="rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between hover:border-red-500/40 transition-all group"
                    >
                      <div>
                        {/* POSTER & STATUS */}
                        <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                          <img
                            src={show.poster}
                            alt={show.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-md ${
                                show.status === "PUBLISHED"
                                  ? "bg-emerald-500/90 text-white"
                                  : "bg-amber-500/90 text-black"
                              }`}
                            >
                              {show.status}
                            </span>
                            {show.genre && (
                              <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold backdrop-blur-md">
                                {show.genre}
                              </span>
                            )}
                          </div>

                          <div className="absolute bottom-3 left-3 right-3 text-white">
                            <h3 className="text-base font-black truncate">{show.title}</h3>
                            <p className="text-[11px] text-white/80 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-red-400 shrink-0" />
                              <span className="truncate">{show.venueName || show.location}</span>
                            </p>
                          </div>
                        </div>

                        {/* CONTENT DETAILS */}
                        <div className="p-4 space-y-3 text-xs">
                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-red-500" />
                              {formatDate(show.date)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                              {show.startTime} - {show.endTime} WIB
                            </span>
                          </div>

                          {/* SALES PROGRESS BAR */}
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-slate-700 dark:text-slate-300">
                                Tiket Terjual
                              </span>
                              <span className="font-black text-red-600 dark:text-red-400">
                                {show.ticketsSold} / {show.capacity} Kursi ({percentSold}%)
                              </span>
                            </div>

                            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-red-600 to-amber-500 rounded-full transition-all duration-500"
                                style={{ width: `${percentSold}%` }}
                              />
                            </div>

                            <div className="flex items-center justify-between pt-1 text-[11px]">
                              <span className="text-slate-500">Omzet Pementasan:</span>
                              <span className="font-black text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(show.revenue)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* CARD ACTIONS */}
                      <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 mt-2">
                        <Link
                          href={`/shows/${show.slug}`}
                          target="_blank"
                          className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:text-red-600 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center gap-1"
                          title="Lihat halaman publik"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Halaman</span>
                        </Link>

                        <button
                          onClick={() => setSelectedShowDetails(show)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Penonton</span>
                        </button>

                        <button
                          onClick={() => setEditingShow(show)}
                          className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500/10 hover:text-amber-500 text-slate-600 dark:text-slate-300 text-xs cursor-pointer"
                          title="Edit pertunjukan"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteShow(show.slug, show.title)}
                          className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-500/10 hover:text-red-500 text-slate-400 hover:text-red-600 text-xs cursor-pointer"
                          title="Hapus pementasan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DAFTARKAN ACARA BARU */}
        {activeTab === "new" && (
          <div className="rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-10 relative overflow-hidden">
            <div className="max-w-3xl mx-auto space-y-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Form Pendaftaran Acara Teater</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  Daftarkan Pementasan Seni Teater Baru
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Isi rincian lakon panggung, pemilihan poster, denah kursi, dan harga tiket.
                </p>
              </div>

              {showCreatedMessage && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm font-bold flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{showCreatedMessage}</span>
                </div>
              )}

              <form onSubmit={handleCreateShow} className="space-y-6">
                {/* 1. INFORMASI DASAR */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                    1. Informasi Naskah & Lakon
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Judul Pementasan Teater *
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Kidung Asmara di Ujung Senja"
                      value={formData.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-sm focus:outline-none focus:border-red-500 font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        URL Slug Halaman *
                      </label>
                      <input
                        type="text"
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-500 focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Genre Seni Teater *
                      </label>
                      <select
                        value={formData.genre}
                        onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs focus:outline-none focus:border-red-500 font-semibold"
                      >
                        {THEATER_GENRES.filter((g) => g.id !== "ALL").map((g) => (
                          <option key={g.id} value={g.name}>
                            {g.icon} {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Sinopsis & Ringkasan Cerita *
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Ceritakan gambaran cerita pementasan, latar sejarah, atau pesan emosional drama panggung ini..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                {/* 2. PILIHAN POSTER */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                    2. Poster Pementasan
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                      Pilih dari Galeri Teater Teatrikal atau Masukkan URL Kustom:
                    </label>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                      {PRESET_POSTERS.map((poster) => {
                        const isSelected = formData.poster === poster.url;
                        return (
                          <div
                            key={poster.url}
                            onClick={() => setFormData({ ...formData, poster: poster.url })}
                            className={`relative h-24 rounded-xl overflow-hidden cursor-pointer border-2 transition-all group ${
                              isSelected
                                ? "border-red-600 scale-[1.02] shadow-md shadow-red-600/30"
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-400"
                            }`}
                          >
                            <img
                              src={poster.url}
                              alt={poster.name}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                            <span className="absolute bottom-1.5 left-2 right-2 text-[10px] font-bold text-white truncate">
                              {poster.name}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        type="url"
                        placeholder="Atau masukkan URL gambar poster Anda sendiri..."
                        value={formData.poster}
                        onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                        required
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. LOKASI & WAKTU */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                    3. Gedung Pertunjukan & Jadwal
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Pilih Gedung Kesenian / Venue Teater *
                    </label>
                    <select
                      value={formData.venueId}
                      onChange={(e) => handleVenueChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs focus:outline-none focus:border-red-500 font-semibold"
                    >
                      {INITIAL_VENUES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.city})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Tanggal Pentas *
                      </label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs focus:outline-none focus:border-red-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Jam Mulai *
                      </label>
                      <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                        required
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs focus:outline-none focus:border-red-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Jam Selesai *
                      </label>
                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                        required
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs focus:outline-none focus:border-red-500 font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. KONFIGURASI HARGA & DENAH KURSI */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                    4. Harga Tiket & Denah Kursi
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Harga Tiket Reguler (Rp) *
                      </label>
                      <input
                        type="number"
                        min={10000}
                        step={5000}
                        value={formData.regularPrice}
                        onChange={(e) =>
                          setFormData({ ...formData, regularPrice: Number(e.target.value) })
                        }
                        required
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-black text-slate-800 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Harga Tiket VIP (Rp) *
                      </label>
                      <input
                        type="number"
                        min={10000}
                        step={5000}
                        value={formData.vipPrice}
                        onChange={(e) =>
                          setFormData({ ...formData, vipPrice: Number(e.target.value) })
                        }
                        required
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-black text-amber-500"
                      />
                    </div>
                  </div>

                  {/* SEATING GRID CONTROLS */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                      <span>Konfigurasi Jumlah Kursi Teater</span>
                      <span className="text-red-600 font-extrabold">
                        Total: {formData.rows * formData.seatsPerRow} Kursi
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Baris (A-Z)
                        </label>
                        <input
                          type="number"
                          min={2}
                          max={10}
                          value={formData.rows}
                          onChange={(e) =>
                            setFormData({ ...formData, rows: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12121a] text-xs font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Kursi per Baris
                        </label>
                        <input
                          type="number"
                          min={4}
                          max={15}
                          value={formData.seatsPerRow}
                          onChange={(e) =>
                            setFormData({ ...formData, seatsPerRow: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12121a] text-xs font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Jumlah Kursi VIP
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={formData.rows * formData.seatsPerRow}
                          value={formData.vipSeats}
                          onChange={(e) =>
                            setFormData({ ...formData, vipSeats: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12121a] text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5. STATUS PUBLIKASI */}
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Status Publikasi
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Pilih PUBLISHED agar penonton langsung dapat memesan tiket acara ini.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, status: "DRAFT" })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        formData.status === "DRAFT"
                          ? "bg-amber-500 text-black shadow-sm"
                          : "bg-white dark:bg-[#12121a] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      DRAFT
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, status: "PUBLISHED" })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        formData.status === "PUBLISHED"
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-white dark:bg-[#12121a] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      PUBLISHED
                    </button>
                  </div>
                </div>

                {/* SUBMIT BUTTON */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmittingShow}
                    className="w-full py-4 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow-xl shadow-red-600/30 transition-transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingShow ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Mendaftarkan Pementasan...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>Daftarkan & Tayangkan Acara Teater Ini</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: PENJUALAN & PENONTON */}
        {activeTab === "attendees" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Daftar Pesanan & Penonton Acara Anda
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Data pemesanan tiket untuk seluruh pementasan yang Anda selenggarakan.
                </p>
              </div>
            </div>

            {(!stats?.orders || stats.orders.length === 0) ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 space-y-3">
                <Ticket className="w-12 h-12 text-slate-400 mx-auto" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Belum Ada Pesanan Masuk
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Pesanan dan tiket yang dibeli oleh penonton untuk pementasan Anda akan tercatat otomatis di sini.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 border-b border-slate-200 dark:border-slate-800 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4">No. Pesanan</th>
                        <th className="py-3.5 px-4">Penonton</th>
                        <th className="py-3.5 px-4">Pertunjukan</th>
                        <th className="py-3.5 px-4">Kursi</th>
                        <th className="py-3.5 px-4">Total Bayar</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {stats.orders.map((order: any) => (
                        <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                            {order.orderNumber || order.id}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {order.userName || "Customer"}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">{order.userEmail}</p>
                          </td>
                          <td className="py-3.5 px-4 max-w-[200px] truncate font-medium">
                            {order.showTitle || "Pementasan"}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1">
                              {order.items?.map((item: any) => (
                                <span
                                  key={item.id}
                                  className="px-2 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400 font-black text-[10px]"
                                >
                                  {item.seatNumber} ({item.seatType})
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-black text-slate-900 dark:text-white">
                            {formatCurrency(order.totalAmount || 0)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                order.status === "PAID"
                                  ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
                                  : order.status === "ON_SITE_PENDING"
                                  ? "bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
                                  : "bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400"
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                            {new Date(order.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL: DETAIL PENONTON & KURSI PER SHOW */}
      {selectedShowDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-2xl w-full max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Detail Penjualan: {selectedShowDetails.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {formatDate(selectedShowDetails.date)} &bull; {selectedShowDetails.location}
                </p>
              </div>
              <button
                onClick={() => setSelectedShowDetails(null)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* STATS ROW */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400">Tiket Terjual</span>
                  <p className="text-lg font-black text-red-600 dark:text-red-400">
                    {selectedShowDetails.ticketsSold} Kursi
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400">Total Kapasitas</span>
                  <p className="text-lg font-black text-slate-900 dark:text-white">
                    {selectedShowDetails.capacity} Kursi
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400">Total Pendapatan</span>
                  <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(selectedShowDetails.revenue)}
                  </p>
                </div>
              </div>

              {/* TICKETS LIST FOR THIS SHOW */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Daftar Tiket Terbit
                </h4>
                {(() => {
                  const showTickets = (stats?.tickets || []).filter(
                    (t: any) => t.showId === selectedShowDetails.id
                  );

                  if (showTickets.length === 0) {
                    return (
                      <p className="text-xs text-slate-400 py-4 text-center">
                        Belum ada tiket yang terbit untuk pementasan ini.
                      </p>
                    );
                  }

                  return (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {showTickets.map((t: any) => (
                        <div
                          key={t.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-mono font-bold text-red-600 dark:text-red-400">
                              {t.ticketCode}
                            </span>
                            <p className="text-slate-500 font-medium">
                              {t.userName || "Customer"} &bull; Kursi: <strong>{t.seatNumber}</strong> ({t.seatType})
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              t.status === "USED"
                                ? "bg-purple-100 dark:bg-purple-950 text-purple-600"
                                : "bg-emerald-100 dark:bg-emerald-950 text-emerald-600"
                            }`}
                          >
                            {t.status === "USED" ? "CHECKED-IN" : "VALID"}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-end">
              <button
                onClick={() => setSelectedShowDetails(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT PERTUNJUKAN */}
      {editingShow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-xl w-full max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Edit Pertunjukan: {editingShow.title}
              </h3>
              <button
                onClick={() => setEditingShow(null)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateShow} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Judul Acara
                </label>
                <input
                  type="text"
                  value={editingShow.title}
                  onChange={(e) => setEditingShow({ ...editingShow, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Deskripsi / Sinopsis
                </label>
                <textarea
                  rows={3}
                  value={editingShow.description}
                  onChange={(e) =>
                    setEditingShow({ ...editingShow, description: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Harga Reguler (Rp)
                  </label>
                  <input
                    type="number"
                    value={editingShow.regularPrice}
                    onChange={(e) =>
                      setEditingShow({ ...editingShow, regularPrice: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Harga VIP (Rp)
                  </label>
                  <input
                    type="number"
                    value={editingShow.vipPrice}
                    onChange={(e) =>
                      setEditingShow({ ...editingShow, vipPrice: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 font-bold text-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Status Publikasi
                  </label>
                  <select
                    value={editingShow.status}
                    onChange={(e) =>
                      setEditingShow({
                        ...editingShow,
                        status: e.target.value as "PUBLISHED" | "DRAFT",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 font-bold"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    URL Poster
                  </label>
                  <input
                    type="url"
                    value={editingShow.poster}
                    onChange={(e) => setEditingShow({ ...editingShow, poster: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingShow(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/30"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
