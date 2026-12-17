"use client";

import React, { useEffect, useState } from "react";
import { PaymentSettings } from "@/lib/db-store";
import { formatCurrency } from "@/lib/utils";
import {
  CreditCard,
  QrCode,
  Building2,
  Wallet,
  Coins,
  Save,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

export default function AdminPaymentSettingsPage() {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<"payOnSite" | "qris" | "bank" | "ewallet">("payOnSite");

  useEffect(() => {
    fetch("/api/payments/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setSettings(data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!settings) return;

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/payments/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 4000);
      }
    } catch (err) {
      console.error("Failed to save settings", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !settings) {
    return (
      <div className="p-8 text-center text-slate-400">
        Memuat konfigurasi metode pembayaran teater...
      </div>
    );
  }

  // Example preview calculation
  const sampleTicketPrice = 50000;
  const previewSurcharge =
    settings.payOnSite.surchargeType === "FIXED"
      ? settings.payOnSite.surchargeAmount
      : Math.round(sampleTicketPrice * (settings.payOnSite.surchargeAmount / 100));
  const previewTotal = sampleTicketPrice + previewSurcharge;

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider mb-2">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Penyelenggara Teater • Gateway Settings</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Pengaturan Metode Pembayaran
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Atur saluran pembayaran penonton (QRIS, Bank, E-Wallet) dan aturan kenaikan harga tiket bayar di tempat.
          </p>
        </div>

        {/* SAVE BUTTON */}
        <button
          type="button"
          onClick={() => handleSave()}
          disabled={isSaving}
          className="px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all cursor-pointer active:scale-95"
        >
          {isSaving ? (
            <span>Menyimpan...</span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </>
          )}
        </button>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Pengaturan metode pembayaran berhasil diperbarui dan telah aktif secara real-time!</span>
        </div>
      )}

      {/* QUICK STATUS SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* BAYAR DI TEMPAT CARD */}
        <div
          onClick={() => setActiveTab("payOnSite")}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeTab === "payOnSite"
              ? "bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10"
              : "bg-white dark:bg-[#151520] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <span
              className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                settings.payOnSite.enabled
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400"
              }`}
            >
              {settings.payOnSite.enabled ? "Aktif" : "Non-aktif"}
            </span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Bayar di Tempat (Loket)</h4>
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-1">
            Kenaikan: +{formatCurrency(settings.payOnSite.surchargeAmount)} / tiket
          </p>
        </div>

        {/* QRIS CARD */}
        <div
          onClick={() => setActiveTab("qris")}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeTab === "qris"
              ? "bg-red-500/10 border-red-500 shadow-lg shadow-red-500/10"
              : "bg-white dark:bg-[#151520] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-600 dark:text-red-400 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <span
              className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                settings.qris.enabled
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400"
              }`}
            >
              {settings.qris.enabled ? "Aktif" : "Non-aktif"}
            </span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">QRIS Dinamis / Statis</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            {settings.qris.merchantName}
          </p>
        </div>

        {/* BANK CARD */}
        <div
          onClick={() => setActiveTab("bank")}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeTab === "bank"
              ? "bg-blue-500/10 border-blue-500 shadow-lg shadow-blue-500/10"
              : "bg-white dark:bg-[#151520] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-500 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <span
              className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                settings.bankTransfer.enabled
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400"
              }`}
            >
              {settings.bankTransfer.enabled ? "Aktif" : "Non-aktif"}
            </span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Transfer Bank & VA</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {settings.bankTransfer.banks.length} Rekening Bank Tersedia
          </p>
        </div>

        {/* E-WALLET CARD */}
        <div
          onClick={() => setActiveTab("ewallet")}
          className={`p-5 rounded-3xl border transition-all cursor-pointer ${
            activeTab === "ewallet"
              ? "bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/10"
              : "bg-white dark:bg-[#151520] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span
              className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                settings.ewallet.enabled
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400"
              }`}
            >
              {settings.ewallet.enabled ? "Aktif" : "Non-aktif"}
            </span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">E-Wallet Apps</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {settings.ewallet.wallets.map((w) => w.name).join(", ")}
          </p>
        </div>
      </div>

      {/* DETAILED CONFIGURATION PANELS */}
      <div className="bg-white dark:bg-[#14141e] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        {/* TAB 1: BAYAR DI TEMPAT (ON-SITE CASH) */}
        {activeTab === "payOnSite" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <Coins className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Konfigurasi Bayar di Tempat (Loket Venue)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Atur besaran kenaikan harga jika penonton memilih membayar di loket teater.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.payOnSite.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      payOnSite: { ...settings.payOnSite, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                <span className="ml-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                  {settings.payOnSite.enabled ? "Metode Aktif" : "Metode Non-aktif"}
                </span>
              </label>
            </div>

            {/* HIGHLIGHT RULE CALLOUT */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <span className="font-bold text-amber-600 dark:text-amber-400 block">
                  Aturan Kenaikan Harga Tiket Otomatis:
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  Ketika penonton memilih metode <strong>Bayar di Tempat</strong> di halaman checkout,
                  sistem secara otomatis menambahkan biaya kenaikan tiket di bawah ini ke total tagihan.
                  Petugas loket & scanner akan memeriksa pelunasan tagihan sebelum penonton masuk ke aula.
                </p>
              </div>
            </div>

            {/* FORM INPUTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SURCHARGE AMOUNT */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Nominal Kenaikan Harga Tiket (Rp per Tiket)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    Rp
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={settings.payOnSite.surchargeAmount}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        payOnSite: {
                          ...settings.payOnSite,
                          surchargeAmount: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 text-sm"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Misal: Rp 15.000 (jika penonton beli 2 tiket, total harga tiket bertambah Rp 30.000).
                </p>
              </div>

              {/* VENUE COUNTER NAME */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Nama Loket Pembayaran di Venue
                </label>
                <input
                  type="text"
                  value={settings.payOnSite.venueCounterName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      payOnSite: { ...settings.payOnSite, venueCounterName: e.target.value },
                    })
                  }
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 text-sm"
                  placeholder="Loket Utama Gedung Kesenian"
                />
                <p className="text-[11px] text-slate-500">
                  Nama loket yang akan tertera pada E-Tiket dan instruksi penonton.
                </p>
              </div>

              {/* INSTRUCTIONS */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Petunjuk untuk Pembeli
                </label>
                <textarea
                  rows={3}
                  value={settings.payOnSite.instructions}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      payOnSite: { ...settings.payOnSite, instructions: e.target.value },
                    })
                  }
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 text-sm"
                />
              </div>
            </div>

            {/* LIVE PREVIEW SIMULATION */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <span className="text-[11px] font-black text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Simulasi Tampilan Checkout Penonton
              </span>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">
                    Contoh: 1 Kursi Reguler ({formatCurrency(sampleTicketPrice)})
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Kenaikan Bayar di Tempat: +{formatCurrency(previewSurcharge)}
                  </span>
                </div>
                <div className="text-right sm:text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                    Total Yang Harus Dibayar di Loket:
                  </span>
                  <span className="text-lg font-black text-amber-500 font-mono">
                    {formatCurrency(previewTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QRIS */}
        {activeTab === "qris" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Konfigurasi QRIS (Scan Semua E-Wallet & M-Banking)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Terima pembayaran instan dari BCA Mobile, GoPay, OVO, Dana, ShopeePay, Livin&apos;, dll.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.qris.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      qris: { ...settings.qris, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                <span className="ml-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                  {settings.qris.enabled ? "Metode Aktif" : "Metode Non-aktif"}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Nama Merchant Penyelenggara Teater
                </label>
                <input
                  type="text"
                  value={settings.qris.merchantName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      qris: { ...settings.qris, merchantName: e.target.value },
                    })
                  }
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500 text-sm"
                  placeholder="THEATERLY NUSANTARA"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  NMID (National Merchant ID QRIS)
                </label>
                <input
                  type="text"
                  value={settings.qris.nmid}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      qris: { ...settings.qris, nmid: e.target.value },
                    })
                  }
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500 text-sm"
                  placeholder="ID1020304050607"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Petunjuk Pembayaran QRIS
                </label>
                <textarea
                  rows={3}
                  value={settings.qris.instructions}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      qris: { ...settings.qris, instructions: e.target.value },
                    })
                  }
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:outline-none focus:border-red-500 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BANK TRANSFER & VA */}
        {activeTab === "bank" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Konfigurasi Rekening Bank & Virtual Account
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Kelola nomor rekening resmi untuk penonton yang mentransfer manual atau via VA.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.bankTransfer.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bankTransfer: { ...settings.bankTransfer, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                <span className="ml-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                  {settings.bankTransfer.enabled ? "Metode Aktif" : "Metode Non-aktif"}
                </span>
              </label>
            </div>

            {/* LIST OF BANKS */}
            <div className="space-y-4">
              {settings.bankTransfer.banks.map((b, idx) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center"
                >
                  <div>
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest block">
                      {b.code}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {b.name}
                    </span>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                      Nomor Rekening / VA
                    </label>
                    <input
                      type="text"
                      value={b.accountNumber}
                      onChange={(e) => {
                        const newBanks = [...settings.bankTransfer.banks];
                        newBanks[idx] = { ...newBanks[idx], accountNumber: e.target.value };
                        setSettings({
                          ...settings,
                          bankTransfer: { ...settings.bankTransfer, banks: newBanks },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs font-bold text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                      Atas Nama (A/N)
                    </label>
                    <input
                      type="text"
                      value={b.accountName}
                      onChange={(e) => {
                        const newBanks = [...settings.bankTransfer.banks];
                        newBanks[idx] = { ...newBanks[idx], accountName: e.target.value };
                        setSettings({
                          ...settings,
                          bankTransfer: { ...settings.bankTransfer, banks: newBanks },
                        });
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: E-WALLETS */}
        {activeTab === "ewallet" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <Wallet className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Konfigurasi E-Wallet (GoPay, OVO, DANA, ShopeePay)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Atur nomor akun e-wallet resmi penyelenggara pertunjukan teater.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.ewallet.enabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ewallet: { ...settings.ewallet, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                <span className="ml-3 text-xs font-bold text-slate-800 dark:text-slate-200">
                  {settings.ewallet.enabled ? "Metode Aktif" : "Metode Non-aktif"}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {settings.ewallet.wallets.map((w, idx) => (
                <div
                  key={w.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {w.name}
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 uppercase">
                      {w.code}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      Nomor Akun / HP
                    </label>
                    <input
                      type="text"
                      value={w.number}
                      onChange={(e) => {
                        const newWallets = [...settings.ewallet.wallets];
                        newWallets[idx] = { ...newWallets[idx], number: e.target.value };
                        setSettings({
                          ...settings,
                          ewallet: { ...settings.ewallet, wallets: newWallets },
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
