"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./auth-provider";
import { ThemeToggle } from "./theme-toggle";
import {
  Ticket,
  User,
  LogOut,
  Shield,
  Menu,
  X,
  Drama,
  Scan,
  Lock,
  LogIn,
  Mail,
  UserPlus,
  Loader2,
  AlertCircle,
  Building2,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const {
    user,
    loginWithGoogle,
    loginWithCredentials,
    loginAsDemoUser,
    loginAsDemoAdmin,
    loginAsDemoOrganizer,
    logout,
  } = useAuth();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Quick modal login form states
  const [modalEmail, setModalEmail] = useState("");
  const [modalPassword, setModalPassword] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const handleModalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setModalLoading(true);
    const res = await loginWithCredentials(modalEmail, modalPassword);
    setModalLoading(false);

    if (!res.success) {
      setModalError(res.error || "Gagal masuk");
    } else {
      setShowLoginModal(false);
      setModalEmail("");
      setModalPassword("");
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shows", href: "/shows" },
    { name: "Lokasi Teater", href: "/venues" },
    { name: "My Tickets", href: "/tickets" },
    { name: "Daftar Organizer", href: "/organizer/register" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#09090b]/90 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* LOGO */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
              <Drama className="w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-wider text-slate-900 dark:text-white">
              THEATER<span className="text-red-600">LY</span>
            </span>
          </Link>

          {/* DESKTOP NAV LINKS */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-red-600 ${
                    isActive
                      ? "text-red-600 dark:text-red-500 font-semibold"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* ACTIONS & AUTH */}
          <div className="hidden md:flex items-center gap-4">
            {(user?.role === "ORGANIZER" || user?.role === "ADMIN") && (
              <Link
                href="/organizer"
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold border border-red-500/30 transition-all"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Dashboard Organizer</span>
              </Link>
            )}

            <ThemeToggle />

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-3 p-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-red-500 transition-all cursor-pointer"
                >
                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                    {user.image ? (
                      <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 pr-2">
                    {user.name}
                  </span>
                </button>

                {/* DROPDOWN MENU */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#181822] border border-slate-200 dark:border-slate-700/80 shadow-2xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                      </p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 uppercase">
                        Role: {user.role}
                      </span>
                    </div>

                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 transition-colors font-medium"
                    >
                      <User className="w-4 h-4 text-red-500" />
                      Profil Saya
                    </Link>

                    <Link
                      href="/tickets"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 transition-colors"
                    >
                      <Ticket className="w-4 h-4 text-red-500" />
                      My Tickets
                    </Link>

                    {(user.role === "ORGANIZER" || user.role === "ADMIN") && (
                      <Link
                        href="/organizer"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm text-red-600 dark:text-red-400 font-bold hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Building2 className="w-4 h-4 text-red-500" />
                          <span>Dashboard Organizer</span>
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold uppercase">
                          Karya
                        </span>
                      </Link>
                    )}

                    {(user.role === "ORGANIZER" || user.role === "ADMIN") && (
                      <Link
                        href="/scanner"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm text-red-600 dark:text-red-400 font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Scan className="w-4 h-4 text-red-500" />
                          <span>Petugas Scanner</span>
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-bold uppercase">
                          Gate
                        </span>
                      </Link>
                    )}

                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm text-amber-600 dark:text-amber-400 font-semibold hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Shield className="w-4 h-4 text-amber-500" />
                          <span>Admin Dashboard</span>
                        </div>
                        <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-bold">
                          <Lock className="w-3 h-3" />
                          PIN
                        </span>
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors font-medium border-t border-slate-100 dark:border-slate-800 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-lg shadow-red-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk / Daftar</span>
                </button>
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <div className="flex md:hidden items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU DROPDOWN */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#09090b] px-4 pt-2 pb-6 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-red-600"
              >
                {link.name}
              </Link>
            ))}

            {user ? (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>

                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
                >
                  Profil Saya
                </Link>

                <Link
                  href="/tickets"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
                >
                  My Tickets
                </Link>

                {(user.role === "ORGANIZER" || user.role === "ADMIN") && (
                  <Link
                    href="/organizer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 font-bold border border-red-500/30"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Dashboard Organizer</span>
                  </Link>
                )}

                {(user.role === "ORGANIZER" || user.role === "ADMIN") && (
                  <Link
                    href="/scanner"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-red-500/10 text-red-500 font-semibold border border-red-500/30"
                  >
                    <Scan className="w-4 h-4" />
                    <span>Petugas Scanner Gerbang</span>
                  </Link>
                )}

                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-amber-500/10 text-amber-500 font-semibold border border-amber-500/30"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 font-bold flex items-center gap-0.5">
                      <Lock className="w-2.5 h-2.5" /> PIN
                    </span>
                  </Link>
                )}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full py-2.5 rounded-xl bg-red-600/10 text-red-600 font-semibold border border-red-600/30 cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="pt-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowLoginModal(true);
                  }}
                  className="w-full py-3 rounded-xl bg-red-600 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk / Daftar Akun</span>
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* LOGIN MODAL (Email & Password, Google, Quick Test) */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-[#181822] rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-700/80 shadow-2xl">
            <button
              onClick={() => {
                setShowLoginModal(false);
                setModalError(null);
              }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-red-600/30">
                <Drama className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Masuk ke <span className="text-red-600">THEATERLY</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pesan tiket dan kelola e-tiket pertunjukan Anda.
              </p>
            </div>

            {/* ERROR IN MODAL */}
            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* EMAIL / PASSWORD FORM */}
            <form onSubmit={handleModalLogin} className="space-y-3 mb-4">
              <div>
                <input
                  type="email"
                  value={modalEmail}
                  onChange={(e) => setModalEmail(e.target.value)}
                  placeholder="Email (contoh: user@theaterly.com)"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div>
                <input
                  type="password"
                  value={modalPassword}
                  onChange={(e) => setModalPassword(e.target.value)}
                  placeholder="Kata Sandi (contoh: password123)"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={modalLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/20 transition-transform active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {modalLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Masuk...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Masuk dengan Email</span>
                  </>
                )}
              </button>
            </form>

            <div className="text-center mb-4">
              <Link
                href="/login"
                onClick={() => setShowLoginModal(false)}
                className="text-xs font-bold text-red-600 hover:underline"
              >
                Belum punya akun? Daftar Akun Baru di sini
              </Link>
            </div>

            {/* DIVIDER */}
            <div className="relative mb-4 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-700/80" />
              </div>
              <span className="relative px-2 bg-white dark:bg-[#181822] text-[10px] font-bold text-slate-400 uppercase">
                atau
              </span>
            </div>

            {/* GOOGLE LOGIN BUTTON */}
            <button
              onClick={() => {
                setShowLoginModal(false);
                loginWithGoogle();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-sm mb-4 cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.24 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.99 0 12s.46 3.83 1.26 5.42l4.02-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.94 1.19 15.23 0 12 0 7.31 0 3.24 2.7 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Lanjut dengan Google</span>
            </button>

            {/* DEMO ACCOUNTS FOR EASY TESTING */}
            <div className="relative border-t border-slate-100 dark:border-slate-800 pt-3">
              <span className="block text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                1-Klik Uji Coba Demo
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    loginAsDemoUser();
                  }}
                  className="py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-red-500 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <User className="w-3 h-3 text-red-500" />
                  <span>Customer</span>
                </button>
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    loginAsDemoAdmin();
                  }}
                  className="py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-amber-500 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Shield className="w-3 h-3 text-amber-500" />
                  <span>Admin</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
