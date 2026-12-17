import Link from "next/link";
import { Drama } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#07070a] text-slate-600 dark:text-slate-400 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* LOGO & BRAND */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white font-bold shadow-md shadow-red-600/30">
                <Drama className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-wider">
                THEATER<span className="text-red-600">LY</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              Nikmati keindahan seni pertunjukan teater dan drama terbaik. Pesan kursi favoritmu dengan mudah dan aman di Theaterly.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-red-600 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shows" className="hover:text-red-600 transition-colors">
                  Pertunjukan (Shows)
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-red-600 transition-colors">
                  Tentang Theaterly
                </Link>
              </li>
              <li>
                <Link href="/tickets" className="hover:text-red-600 transition-colors">
                  Tiket Saya (My Tickets)
                </Link>
              </li>
            </ul>
          </div>

          {/* CONTACT & INFO */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Informasi
            </h4>
            <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li>Pusat Bantuan</li>
              <li>Syarat & Ketentuan</li>
              <li>Kebijakan Privasi</li>
              <li>Mitra Teater</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© 2026 THEATERLY. All rights reserved.</p>
          <p className="mt-2 sm:mt-0 font-medium">
            Designed for <span className="text-red-500">Arts & Drama Theater</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
