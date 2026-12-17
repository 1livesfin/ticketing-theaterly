"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import {
  Drama,
  Sparkles,
  Building2,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Ticket,
  Armchair,
  TrendingUp,
  ScanLine,
} from "lucide-react";

export default function OrganizerRegisterPage() {
  const router = useRouter();
  const {
    user,
    isLoading,
    registerOrganizer,
    loginAsDemoOrganizer,
    upgradeToOrganizer,
  } = useAuth();

  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in as organizer, redirect to dashboard
  useEffect(() => {
    if (!isLoading && user && (user.role === "ORGANIZER" || user.role === "ADMIN")) {
      router.push("/organizer");
    }
  }, [user, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!name || !organizationName || !email || !password) {
      setFormError("Semua field bertanda bintang (*) wajib diisi.");
      return;
    }

    if (password.length < 6) {
      setFormError("Kata sandi minimal harus 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setFormError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    const res = await registerOrganizer({
      name,
      organizationName,
      email,
      phone,
      password,
    });
    setIsSubmitting(false);

    if (!res.success) {
      setFormError(res.error || "Gagal mendaftarkan akun organizer.");
    } else {
      setFormSuccess("Pendaftaran berhasil! Mengalihkan ke Dashboard Organizer...");
      setTimeout(() => router.push("/organizer"), 700);
    }
  };

  const handleUpgradeCurrent = async () => {
    if (!user) return;
    const org = prompt("Masukkan Nama Sanggar Seni / Komunitas Teater Anda:", user.name + " Production");
    if (!org) return;

    setIsSubmitting(true);
    const res = await upgradeToOrganizer(org);
    setIsSubmitting(false);

    if (res.success) {
      router.push("/organizer");
    } else {
      alert(res.error || "Gagal mengupgrade akun.");
    }
  };

  const handleDemoClick = () => {
    loginAsDemoOrganizer();
    router.push("/organizer");
  };

  return (
    <div className="min-h-[90vh] py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* NAVIGATION BACK */}
      <div className="flex items-center justify-between mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-500 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>
        <Link
          href="/login"
          className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 transition-colors"
        >
          Sudah punya akun? <span className="text-red-600 underline">Masuk di sini</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* LEFT COLUMN: HERO & PERKS */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kemitraan Penyelenggara Teater</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Panggung Karya Anda, <span className="text-red-600">Tiket Terkelola Sempurna</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Bergabunglah dengan ekosistem panggung teater modern <strong>Theaterly</strong>. Daftarkan sanggar, kelompok teater, atau rumah produksi Anda untuk menjual tiket pementasan drama dan seni pertunjukan dengan sistem denah kursi visual & pembayaran otomatis.
          </p>

          {/* PERKS LIST */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#13131c] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center">
                <Drama className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Publikasi Acara Cepat</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lengkapi naskah, sinopsis, poster panggung, jadwal sesi, dan langsung tayang ke ribuan penonton teater.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#13131c] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Armchair className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Denah Kursi Dinamis</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Atur baris, jumlah kursi, harga kelas Reguler & VIP. Denah kursi interaktif dibuat otomatis.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#13131c] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Statistik Penjualan Realtime</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pantau pesanan masuk, total omzet pendapatan kotor, okupansi kursi, dan daftar identitas penonton.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#13131c] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                <ScanLine className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Scanner Tiket Gerbang</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dapatkan akses pemindai QR Code untuk petugas loket atau usher pintu teater pada hari H.
              </p>
            </div>
          </div>

          {/* QUICK DEMO BANNER */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-red-600/10 via-amber-500/10 to-transparent border border-red-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                Ingin Menguji Dashboard Dahulu?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Masuk instan menggunakan akun demo organizer dengan data pertunjukan lengkap.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDemoClick}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shrink-0 shadow-md shadow-red-600/30 transition-transform active:scale-95 cursor-pointer"
            >
              Coba Akun Demo Organizer
            </button>
          </div>

          {/* IF CURRENT USER IS LOGGED IN AS USER */}
          {user && user.role === "USER" && (
            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs flex items-center justify-between gap-3">
              <div>
                <p className="font-bold">Anda saat ini login sebagai Pengguna ({user.email}).</p>
                <p className="text-[11px] opacity-80">Anda dapat langsung mengupgrade akun Anda menjadi Organizer.</p>
              </div>
              <button
                type="button"
                onClick={handleUpgradeCurrent}
                disabled={isSubmitting}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 shrink-0 cursor-pointer"
              >
                Upgrade Sekarang
              </button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: REGISTRATION CARD */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-9 relative overflow-hidden backdrop-blur-xl">
            {/* Glow decor */}
            <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />

            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg shadow-red-600/30">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Formulir Pendaftaran Organizer
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daftarkan sanggar / komunitas seni teater Anda
                </p>
              </div>
            </div>

            {/* ERROR ALERT */}
            {formError && (
              <div className="mb-5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* SUCCESS ALERT */}
            {formSuccess && (
              <div className="mb-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* NAMA SANGGAR / ORGANISASI */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Nama Sanggar Seni / Komunitas Teater *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Contoh: Sanggar Teater Koma / Teater Garajas"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>

              {/* NAMA PIC */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Nama Penanggung Jawab (PIC) *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Rian Pratama"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Resmi Organizer *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="organizer@namasanggar.com"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>

              {/* NOMOR HP / WA */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Nomor Kontak / WhatsApp *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Kata Sandi *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 Karakter"
                      required
                      className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-red-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Ulangi Kata Sandi *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang sandi"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-xl shadow-red-600/30 transition-transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-4"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mendaftarkan Organizer...</span>
                  </>
                ) : (
                  <>
                    <Building2 className="w-4 h-4" />
                    <span>Daftar Sebagai Organizer & Buka Dashboard</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-slate-400 pt-2">
                Dengan mendaftar, Anda menyetujui Ketentuan Layanan & Kebijakan Privasi Theaterly Organizer.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
