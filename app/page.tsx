import Link from "next/link";
import { dbStore, THEATER_GENRES } from "@/lib/db-store";
import { ShowCard } from "@/components/show-card";
import { Drama, Sparkles, ArrowRight, ShieldCheck, Ticket, Calendar, Award } from "lucide-react";

export const revalidate = 0;

export default async function HomePage() {
  const shows = await dbStore.getShows();
  const publishedShows = shows.filter((s) => s.status === "PUBLISHED");

  return (
    <div className="space-y-24 pb-20">
      {/* HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 pb-16 overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-red-600/20 dark:bg-red-600/25 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* LEFT CONTENT */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 dark:bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-extrabold uppercase tracking-widest">
                <Sparkles className="w-4 h-4" />
                <span>The Premier Theater Ticketing Platform</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.1]">
                Experience The <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-red-500 to-rose-400">
                  Art of Story
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl font-normal leading-relaxed mx-auto lg:mx-0">
                Discover unforgettable drama performances and book your seats easily with Theaterly. Rasakan atmosfer seni teater terbaik langsung dari tempat duduk pilihanmu.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/shows"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-base flex items-center justify-center gap-3 shadow-xl shadow-red-600/30 hover:shadow-red-600/50 transition-all hover:scale-105 active:scale-95"
                >
                  <Drama className="w-5 h-5" />
                  Explore Shows
                  <ArrowRight className="w-5 h-5" />
                </Link>

                <Link
                  href="#about"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-bold text-base border border-slate-200 dark:border-slate-700 transition-all text-center"
                >
                  Tentang Theaterly
                </Link>
              </div>

              {/* STATS HIGHLIGHT */}
              <div className="pt-8 grid grid-cols-3 gap-6 border-t border-slate-200 dark:border-slate-800/80 max-w-lg mx-auto lg:mx-0">
                <div>
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white block">
                    100+
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Pertunjukan Teater
                  </span>
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-black text-red-600 block">
                    100%
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Tiket Resmi & Aman
                  </span>
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white block">
                    4.9★
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Rating Pelanggan
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT HERO FEATURED POSTER CAROUSEL SHOWCASE */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-red-600 to-amber-500 opacity-30 blur-2xl animate-pulse" />

                <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 shadow-2xl">
                  <img
                    src={publishedShows[0]?.poster || "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=1200&auto=format&fit=crop"}
                    alt="Featured Show"
                    className="w-full h-[460px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent p-6 flex flex-col justify-between">
                    <span className="self-start px-3 py-1 rounded-full text-xs font-black bg-red-600 text-white uppercase tracking-wider shadow-lg">
                      FEATURED SHOW
                    </span>

                    <div className="space-y-2">
                      <h3 className="text-2xl font-black text-white">
                        {publishedShows[0]?.title || "Malam Terakhir"}
                      </h3>
                      <p className="text-xs text-slate-300 line-clamp-2">
                        {publishedShows[0]?.description}
                      </p>
                      <Link
                        href={`/shows/${publishedShows[0]?.slug || "malam-terakhir"}`}
                        className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 font-extrabold text-xs hover:bg-slate-100 transition-colors shadow-lg"
                      >
                        Pesan Kursi Sekarang
                        <ArrowRight className="w-4 h-4 text-red-600" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GENRE CATEGORIES SHOWCASE SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-black text-red-600 dark:text-red-500 uppercase tracking-widest block">
            KATEGORI SENI PERTUNJUKAN
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Pilih Genre Teater Favoritmu
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Temukan sajian drama teater yang paling menyentuh seleramu—dari drama musikal megah, romansa tragedi, komedi satir, hingga folklor nusantara.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {THEATER_GENRES.filter((g) => g.id !== "ALL").map((g) => {
            const count = publishedShows.filter(
              (s) => s.genre?.toLowerCase() === g.id.toLowerCase()
            ).length;

            return (
              <Link
                key={g.id}
                href={`/shows?genre=${encodeURIComponent(g.id)}`}
                className="group p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#141422] border border-slate-200 dark:border-slate-800 hover:border-red-500/50 dark:hover:border-red-500/50 shadow-md hover:shadow-xl hover:shadow-red-600/10 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 group-hover:bg-red-500/10 flex items-center justify-center text-2xl transition-colors mb-4 shadow-sm">
                    {g.icon}
                  </div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                    {g.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {g.description}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 group-hover:text-red-600 dark:group-hover:text-red-400">
                  <span>{count} Pertunjukan</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* UPCOMING SHOWS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-black text-red-600 dark:text-red-500 uppercase tracking-widest block mb-2">
              JADWAL PERTUNJUKAN
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Upcoming Shows
            </h2>
          </div>

          <Link
            href="/shows"
            className="inline-flex items-center gap-2 text-sm font-bold text-red-600 dark:text-red-500 hover:text-red-700 transition-colors"
          >
            Lihat Semua Pertunjukan
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* SHOW CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {publishedShows.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </div>
      </section>

      {/* ABOUT THEATERLY SECTION */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-12 bg-slate-50 dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-black text-red-600 dark:text-red-500 uppercase tracking-widest block">
                TENTANG KAMI
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                About Theaterly
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                THEATERLY adalah platform ticketing khusus untuk pertunjukan seni teater dan drama panggung modern di Indonesia. Kami menghadirkan akses mudah bagi penikmat seni teater untuk menemukan pertunjukan terbaik, memilih kursi VIP maupun reguler secara interaktif, dan menikmati pengalaman menonton yang tak terlupakan.
              </p>
              <div className="pt-4 grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#181824] border border-slate-200 dark:border-slate-800">
                  <ShieldCheck className="w-6 h-6 text-red-600 shrink-0 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Pembayaran Aman</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Terintegrasi langsung dengan Midtrans Payment Gateway.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#181824] border border-slate-200 dark:border-slate-800">
                  <Ticket className="w-6 h-6 text-red-600 shrink-0 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Tiket Digital QR</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tiket instan lengkap dengan QR Code yang mudah divalidasi.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700">
                <img
                  src="https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=1200&auto=format&fit=crop"
                  alt="Theater Stage"
                  className="w-full h-80 sm:h-96 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
