"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { playSuccessChime, playErrorBuzzer } from "@/lib/audio";
import { formatDate } from "@/lib/utils";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  Ticket,
  ShoppingBag,
  KeyRound,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Drama,
  ChevronRight,
  LogOut,
  ExternalLink,
  Loader2,
  Camera,
} from "lucide-react";

interface ProfileData {
  user: {
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
    image?: string;
    phone?: string;
    createdAt?: string;
  };
  orders: Array<{
    id: string;
    orderNumber: string;
    showTitle?: string;
    totalAmount: number;
    status: string;
    paymentMethod?: string;
    createdAt: string;
  }>;
  tickets: Array<{
    id: string;
    ticketCode: string;
    showTitle?: string;
    seatNumber: string;
    seatType: string;
    status: string;
    createdAt: string;
  }>;
  stats: {
    totalOrders: number;
    totalTickets: number;
    activeTickets: number;
  };
}

const PRESET_AVATARS = [
  { name: "Teater 1", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" },
  { name: "Teater 2", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aria" },
  { name: "Teater 3", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Leo" },
  { name: "Teater 4", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna" },
  { name: "Teater 5", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver" },
  { name: "Teater 6", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe" },
];

export default function ProfilePage() {
  const { user, isLoading: isAuthLoading, updateProfile, logout } = useAuth();

  // Active Tab: 'info' | 'security' | 'tickets' | 'orders'
  const [activeTab, setActiveTab] = useState<"info" | "security" | "tickets" | "orders">("info");

  // Profile data from backend
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // Edit Info Form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  // Security Form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Feedback states
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch full profile data
  useEffect(() => {
    if (!user) {
      setIsLoadingProfile(false);
      return;
    }

    setName(user.name || "");
    setPhone(user.phone || "");
    setAvatarUrl(user.image || "");

    fetch(`/api/auth/profile?userId=${encodeURIComponent(user.id)}&email=${encodeURIComponent(user.email)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setProfileData(data);
          if (data.user?.phone && !phone) setPhone(data.user.phone);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingProfile(false));
  }, [user]);

  // Handle Save Info
  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!name.trim()) {
      setStatusMessage({ type: "error", text: "Nama lengkap tidak boleh kosong." });
      playErrorBuzzer();
      return;
    }

    setIsSaving(true);
    const res = await updateProfile({
      name,
      phone,
      image: avatarUrl,
    });
    setIsSaving(false);

    if (!res.success) {
      setStatusMessage({ type: "error", text: res.error || "Gagal menyimpan profil." });
      playErrorBuzzer();
    } else {
      setStatusMessage({ type: "success", text: "Profil berhasil diperbarui!" });
      playSuccessChime();
      setTimeout(() => setStatusMessage(null), 3500);
    }
  };

  // Handle Change Password
  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (newPassword.length < 6) {
      setStatusMessage({ type: "error", text: "Kata sandi baru minimal harus 6 karakter." });
      playErrorBuzzer();
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusMessage({ type: "error", text: "Konfirmasi kata sandi tidak cocok." });
      playErrorBuzzer();
      return;
    }

    setIsSaving(true);
    const res = await updateProfile({
      currentPassword,
      password: newPassword,
    });
    setIsSaving(false);

    if (!res.success) {
      setStatusMessage({ type: "error", text: res.error || "Gagal mengubah kata sandi." });
      playErrorBuzzer();
    } else {
      setStatusMessage({ type: "success", text: "Kata sandi berhasil diubah!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      playSuccessChime();
      setTimeout(() => setStatusMessage(null), 3500);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        <span className="text-xs font-semibold uppercase tracking-wider">Memuat Akun...</span>
      </div>
    );
  }

  // Guard: Not logged in
  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-600/10 text-red-600 flex items-center justify-center mx-auto">
            <User className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">Akses Masuk Diperlukan</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Silakan masuk atau daftarkan akun terlebih dahulu untuk melihat dan mengelola profil Anda.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link
              href="/login"
              className="px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all"
            >
              Masuk Sekarang
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-all"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      {/* PROFILE HEADER CARD */}
      <div className="relative rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl overflow-hidden backdrop-blur-xl">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            {/* AVATAR */}
            <div className="relative group">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-amber-500 to-red-600 p-1 shadow-xl shadow-red-600/20">
                <div className="w-full h-full rounded-[22px] bg-slate-900 overflow-hidden flex items-center justify-center text-white font-black text-3xl">
                  {user.image ? (
                    <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </div>
              </div>
              <div
                title="Status Aktif"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-4 border-white dark:border-[#12121a] flex items-center justify-center text-white"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* DETAILS */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  {user.name}
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    user.role === "ADMIN"
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                      : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30"
                  }`}
                >
                  {user.role === "ADMIN" ? "Admin Theaterly" : "Penonton Teater"}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{user.email}</span>
              </p>

              {user.phone && (
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{user.phone}</span>
                </p>
              )}
            </div>
          </div>

          {/* QUICK STATS & ACTIONS */}
          <div className="flex flex-col items-center sm:items-end gap-3 w-full md:w-auto">
            <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-center min-w-24">
                <span className="block text-xl font-black text-slate-900 dark:text-white">
                  {profileData?.stats?.totalTickets ?? 0}
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Tiket</span>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-center min-w-24">
                <span className="block text-xl font-black text-slate-900 dark:text-white">
                  {profileData?.stats?.totalOrders ?? 0}
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Pesanan</span>
              </div>
            </div>

            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab("info")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "info"
                ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Informasi Akun</span>
          </button>

          <button
            onClick={() => setActiveTab("security")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "security"
                ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Kata Sandi & Keamanan</span>
          </button>

          <button
            onClick={() => setActiveTab("tickets")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "tickets"
                ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Tiket Saya ({profileData?.stats?.totalTickets ?? 0})</span>
          </button>

          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "orders"
                ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Riwayat Pesanan ({profileData?.stats?.totalOrders ?? 0})</span>
          </button>
        </div>
      </div>

      {/* FEEDBACK NOTIFICATION */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 animate-fade-in ${
            statusMessage.type === "success"
              ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
              : "bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* TAB 1: EDIT PERSONAL INFO */}
      {activeTab === "info" && (
        <div className="rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-600 flex items-center justify-center">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Edit Informasi Pribadi
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Perbarui nama lengkap, nomor kontak, dan avatar profil Anda.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveInfo} className="space-y-6 max-w-2xl">
            {/* AVATAR SELECTOR */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Pilih Avatar Profil
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av.name}
                    type="button"
                    onClick={() => setAvatarUrl(av.url)}
                    className={`w-12 h-12 rounded-2xl p-0.5 border-2 transition-transform hover:scale-105 ${
                      avatarUrl === av.url
                        ? "border-red-600 scale-105 shadow-md shadow-red-600/30"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <img src={av.url} alt={av.name} className="w-full h-full rounded-xl object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* FULL NAME */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Nama Lengkap *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            {/* EMAIL (READ ONLY) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Alamat Email (Terkunci)
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-100 dark:bg-slate-800/50 text-slate-500 text-sm cursor-not-allowed"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Email digunakan sebagai identifikasi akun dan pengiriman e-tiket.
              </span>
            </div>

            {/* PHONE */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Nomor HP / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-transform active:scale-[0.98] flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan Perubahan</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: SECURITY & PASSWORD */}
      {activeTab === "security" && (
        <div className="rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Ganti Kata Sandi Akun
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pastikan menggunakan kata sandi yang unik dan aman untuk melindungi e-tiket Anda.
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Kata Sandi Saat Ini
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan kata sandi lama Anda"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Kata Sandi Baru (Min. 6 Karakter) *
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Masukkan kata sandi baru"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Konfirmasi Kata Sandi Baru *
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang kata sandi baru"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-lg shadow-amber-500/30 transition-transform active:scale-[0.98] flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Perbarui Kata Sandi</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: TICKETS */}
      {activeTab === "tickets" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Ticket className="w-5 h-5 text-red-600" />
              <span>Daftar Tiket Anda</span>
            </h3>
            <Link
              href="/tickets"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline"
            >
              <span>Lihat Halaman QR Tiket</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          {profileData?.tickets && profileData.tickets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profileData.tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-red-600">
                        {t.ticketCode}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          t.status === "VALID"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : t.status === "USED"
                            ? "bg-slate-200 dark:bg-slate-800 text-slate-500"
                            : "bg-red-500/10 text-red-600"
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.showTitle || "Pertunjukan Teater"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Kursi: <span className="font-bold text-slate-700 dark:text-slate-300">{t.seatNumber}</span> ({t.seatType})
                    </p>
                  </div>

                  <Link
                    href="/tickets"
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-700 dark:text-slate-300 hover:text-red-600 transition-colors shrink-0"
                    title="Buka QR Tiket"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
              <Ticket className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">Belum Ada Tiket</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Anda belum memiliki tiket pertunjukan yang terdaftar. Jelajahi pertunjukan teater terbaru kami.
              </p>
              <Link
                href="/shows"
                className="inline-block px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs shadow-md shadow-red-600/20"
              >
                Jelajahi Pertunjukan
              </Link>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-red-600" />
            <span>Riwayat Transaksi & Pesanan</span>
          </h3>

          {profileData?.orders && profileData.orders.length > 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase">
                    <tr>
                      <th className="p-3.5">No. Pesanan</th>
                      <th className="p-3.5">Pertunjukan</th>
                      <th className="p-3.5">Metode</th>
                      <th className="p-3.5">Total Bayar</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {profileData.orders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="p-3.5 font-mono font-bold text-slate-900 dark:text-white">
                          {o.orderNumber}
                        </td>
                        <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
                          {o.showTitle || "Tiket Teater"}
                        </td>
                        <td className="p-3.5 text-slate-500">{o.paymentMethod || "ONLINE"}</td>
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                          Rp {o.totalAmount.toLocaleString("id-ID")}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              o.status === "PAID"
                                ? "bg-emerald-500/10 text-emerald-600"
                                : o.status === "PENDING" || o.status === "ON_SITE_PENDING"
                                ? "bg-amber-500/10 text-amber-600"
                                : "bg-red-500/10 text-red-600"
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-400">
                          {new Date(o.createdAt).toLocaleDateString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#12121a] border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">Belum Ada Riwayat Pesanan</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Pesanan tiket pertunjukan yang Anda beli akan tercatat di halaman ini.
              </p>
              <Link
                href="/shows"
                className="inline-block px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs shadow-md shadow-red-600/20"
              >
                Pesan Tiket Sekarang
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
