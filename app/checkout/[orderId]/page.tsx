"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { OrderData, PaymentSettings, PaymentMethodType } from "@/lib/db-store";
import { useAuth } from "@/components/auth-provider";
import { formatCurrency } from "@/lib/utils";
import QRCode from "qrcode";
import {
  CreditCard,
  QrCode,
  Building2,
  Wallet,
  Coins,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Calendar,
  Clock,
  User,
  Mail,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Info,
  ChevronRight,
} from "lucide-react";

export default function CheckoutPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [order, setOrder] = useState<OrderData | null>(null);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>("QRIS");
  const [selectedBank, setSelectedBank] = useState("BCA");
  const [selectedWallet, setSelectedWallet] = useState("GOPAY");

  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");

  // Countdown timer for digital payment (15 minutes)
  const [timeLeft, setTimeLeft] = useState(900);

  useEffect(() => {
    Promise.all([
      fetch(`/api/orders/${orderId}`).then((res) => res.json()),
      fetch("/api/payments/settings").then((res) => res.json()),
    ])
      .then(([orderData, settingsData]) => {
        if (orderData && !orderData.error) {
          setOrder(orderData);
        }
        if (settingsData && !settingsData.error) {
          setSettings(settingsData);
          if (settingsData.qris?.enabled) setSelectedMethod("QRIS");
          else if (settingsData.bankTransfer?.enabled) setSelectedMethod("BANK_TRANSFER");
          else if (settingsData.ewallet?.enabled) setSelectedMethod("EWALLET");
          else if (settingsData.payOnSite?.enabled) setSelectedMethod("PAY_ON_SITE");
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, [orderId]);

  // Timer countdown effect
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Generate QRIS QR code image
  useEffect(() => {
    if (order && selectedMethod === "QRIS") {
      const qrisString = `00020101021226600016ID.CO.THEATERLY0115${order.orderNumber}520458145303360540${order.totalAmount}5802ID5919THEATERLY INDONESIA6007JAKARTA6304`;
      QRCode.toDataURL(qrisString, {
        width: 240,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      })
        .then((url) => setQrCodeDataUrl(url))
        .catch((err) => console.error(err));
    }
  }, [order, selectedMethod]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-400">
        Memuat saluran pembayaran checkout...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-400">
        Pesanan tidak ditemukan.
      </div>
    );
  }

  // Calculate pricing breakdown
  const ticketCount = order.items.length || 1;
  const baseTicketTotal = order.baseAmount || order.totalAmount;

  // On-Site Surcharge rule calculation (if chosen)
  const isPayOnSite = selectedMethod === "PAY_ON_SITE";
  const onSiteSurcharge =
    settings && settings.payOnSite.enabled
      ? settings.payOnSite.surchargeType === "FIXED"
        ? settings.payOnSite.surchargeAmount * ticketCount
        : Math.round(baseTicketTotal * (settings.payOnSite.surchargeAmount / 100))
      : 0;

  const finalPayAmount = isPayOnSite ? baseTicketTotal + onSiteSurcharge : baseTicketTotal;

  // Process payment confirmation
  const handleConfirmPayment = async () => {
    if (!order) return;
    setIsProcessing(true);
    setErrorMessage("");

    try {
      const details: Record<string, unknown> = {
        paidBy: user?.name || order.userName,
        email: user?.email || order.userEmail,
      };

      if (selectedMethod === "BANK_TRANSFER") {
        details.bank = selectedBank;
        details.vaNumber =
          settings?.bankTransfer.banks.find((b) => b.code === selectedBank)?.accountNumber ||
          "82710982341";
      } else if (selectedMethod === "EWALLET") {
        details.ewallet = selectedWallet;
        details.phone =
          settings?.ewallet.wallets.find((w) => w.code === selectedWallet)?.number ||
          "081298765432";
      }

      const payload = {
        orderId: order.id,
        paymentMethod: selectedMethod,
        paymentDetails: details,
        userId: user?.id,
        userName: user?.name || order.userName,
        userEmail: user?.email || order.userEmail,
      };

      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses pembayaran");
      }

      // Success -> Redirect to digital tickets page
      router.push("/tickets");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat memproses pembayaran";
      setErrorMessage(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const activeBankObj = settings?.bankTransfer.banks.find((b) => b.code === selectedBank) || settings?.bankTransfer.banks[0];
  const activeWalletObj = settings?.ewallet.wallets.find((w) => w.code === selectedWallet) || settings?.ewallet.wallets[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* TITLE & HEADER */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-wider">
          <CreditCard className="w-4 h-4" />
          <span>Payment Gateway • Theaterly</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Pilih Metode Pembayaran
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Selesaikan transaksi pemesanan tiket Anda dengan metode pembayaran resmi di bawah ini.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: PAYMENT METHOD CHANNELS & DETAILS (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          {/* PAYMENT METHOD SELECTOR TABS */}
          <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center justify-between">
              <span>Metode Tersedia</span>
              <span className="text-[11px] font-normal text-slate-400">Pilih salah satu</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* QRIS */}
              {settings?.qris.enabled && (
                <button
                  type="button"
                  onClick={() => setSelectedMethod("QRIS")}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    selectedMethod === "QRIS"
                      ? "bg-red-600/10 border-red-600 text-red-600 dark:text-red-400 font-bold shadow-md shadow-red-600/10"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <QrCode className="w-5 h-5" />
                  <span className="text-xs font-bold">QRIS</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-500 font-black">
                    INSTAN
                  </span>
                </button>
              )}

              {/* BANK TRANSFER */}
              {settings?.bankTransfer.enabled && (
                <button
                  type="button"
                  onClick={() => setSelectedMethod("BANK_TRANSFER")}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    selectedMethod === "BANK_TRANSFER"
                      ? "bg-blue-600/10 border-blue-600 text-blue-600 dark:text-blue-400 font-bold shadow-md shadow-blue-600/10"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                  <span className="text-xs font-bold">Bank / VA</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-black">
                    4 BANK
                  </span>
                </button>
              )}

              {/* E-WALLET */}
              {settings?.ewallet.enabled && (
                <button
                  type="button"
                  onClick={() => setSelectedMethod("EWALLET")}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    selectedMethod === "EWALLET"
                      ? "bg-emerald-600/10 border-emerald-600 text-emerald-600 dark:text-emerald-400 font-bold shadow-md shadow-emerald-600/10"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <Wallet className="w-5 h-5" />
                  <span className="text-xs font-bold">E-Wallet</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-black">
                    GOPAY/DANA
                  </span>
                </button>
              )}

              {/* BAYAR DI TEMPAT (ON-SITE CASH) */}
              {settings?.payOnSite.enabled && (
                <button
                  type="button"
                  onClick={() => setSelectedMethod("PAY_ON_SITE")}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 relative ${
                    selectedMethod === "PAY_ON_SITE"
                      ? "bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-400 font-bold shadow-md shadow-amber-500/15 ring-2 ring-amber-500/40"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <Coins className="w-5 h-5 text-amber-500" />
                  <span className="text-xs font-bold">Di Tempat</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-500 font-black">
                    LOKET
                  </span>
                </button>
              )}
            </div>

            {/* CHANNEL DETAILS RENDER */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              {/* 1. QRIS DETAIL */}
              {selectedMethod === "QRIS" && (
                <div className="space-y-6 text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5 text-red-500" />
                    <span>Selesaikan dalam: {formatTimer(timeLeft)}</span>
                  </div>

                  {/* QR CODE CONTAINER */}
                  <div className="p-5 bg-white rounded-3xl inline-block shadow-lg border border-slate-200 max-w-[280px] mx-auto">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black text-slate-900 tracking-wider">
                        QRIS STANDAR
                      </span>
                      <span className="text-[9px] font-bold text-red-600 uppercase">
                        NMID: {settings?.qris.nmid}
                      </span>
                    </div>
                    {qrCodeDataUrl ? (
                      <img
                        src={qrCodeDataUrl}
                        alt="QRIS Payment Code"
                        className="w-full h-auto mx-auto rounded-lg"
                      />
                    ) : (
                      <div className="w-48 h-48 bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                        Membuat QRIS...
                      </div>
                    )}
                    <span className="text-[11px] font-extrabold text-slate-800 block mt-2">
                      {settings?.qris.merchantName}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 text-left space-y-1.5">
                    <span className="font-bold text-slate-900 dark:text-white block">
                      Panduan Pembayaran QRIS:
                    </span>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Buka aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau E-Wallet (GoPay, OVO, Dana, ShopeePay).</li>
                      <li>Pilih menu <strong>Scan / Bayar QR</strong>.</li>
                      <li>Arahkan kamera ke QR code di atas, periksa nominal: <strong>{formatCurrency(finalPayAmount)}</strong>.</li>
                      <li>Masukkan PIN Anda, lalu klik tombol konfirmasi di bawah.</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* 2. BANK TRANSFER DETAIL */}
              {selectedMethod === "BANK_TRANSFER" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                      Pilih Rekening Bank Tujuan
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {settings?.bankTransfer.banks.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBank(b.code)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            selectedBank === b.code
                              ? "bg-blue-600 text-white border-blue-600 font-bold shadow-md shadow-blue-600/20"
                              : "border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <span className="text-xs font-black block">{b.code}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeBankObj && (
                    <div className="p-5 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                            NOMOR VIRTUAL ACCOUNT / REKENING {activeBankObj.code}
                          </span>
                          <span className="text-xl font-black font-mono text-slate-900 dark:text-white tracking-wider">
                            {activeBankObj.accountNumber}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                            A/N: {activeBankObj.accountName}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => copyToClipboard(activeBankObj.accountNumber)}
                          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          {copiedText === activeBankObj.accountNumber ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              <span className="text-emerald-500">Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Nomor</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                        <span className="text-slate-500 dark:text-slate-400">Total Transfer Tepat:</span>
                        <span className="font-black text-blue-600 dark:text-blue-400 text-sm font-mono">
                          {formatCurrency(finalPayAmount)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                    <p>• Masukkan nominal transfer yang sesuai agar verifikasi tiket instan.</p>
                    <p>• Transaksi didukung melalui ATM, Mobile Banking (m-BCA, Livin, BRImo), dan Internet Banking.</p>
                  </div>
                </div>
              )}

              {/* 3. E-WALLET DETAIL */}
              {selectedMethod === "EWALLET" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                      Pilih Aplikasi E-Wallet
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {settings?.ewallet.wallets.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setSelectedWallet(w.code)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            selectedWallet === w.code
                              ? "bg-emerald-600 text-white border-emerald-600 font-bold shadow-md shadow-emerald-600/20"
                              : "border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <span className="text-xs font-black block">{w.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeWalletObj && (
                    <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
                            NOMOR TUJUAN {activeWalletObj.name}
                          </span>
                          <span className="text-xl font-black font-mono text-slate-900 dark:text-white tracking-wider">
                            {activeWalletObj.number}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                            Akun Resmi: {activeWalletObj.accountName}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => copyToClipboard(activeWalletObj.number)}
                          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          {copiedText === activeWalletObj.number ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                              <span className="text-emerald-500">Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Nomor</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                        <span className="text-slate-500 dark:text-slate-400">Total Pembayaran E-Wallet:</span>
                        <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm font-mono">
                          {formatCurrency(finalPayAmount)}
                        </span>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Buka aplikasi {activeWalletObj?.name}, kirim saldo ke nomor di atas, lalu konfirmasi pembayaran Anda.
                  </p>
                </div>
              )}

              {/* 4. BAYAR DI TEMPAT (ON-SITE CASH) DETAIL */}
              {selectedMethod === "PAY_ON_SITE" && (
                <div className="space-y-4">
                  {/* PRICE INCREASE CALLOUT */}
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-transparent border-2 border-amber-500/40 space-y-3">
                    <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
                      <AlertTriangle className="w-5 h-5 shrink-0" />
                      <span>Perhatian: Harga Tiket Bertambah</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      Sesuai ketentuan penyelenggara pertunjukan teater, metode <strong>Bayar di Tempat</strong> dikenakan biaya penanganan loket & reservasi on-site sebesar{" "}
                      <strong className="text-amber-600 dark:text-amber-400">
                        +{formatCurrency(settings?.payOnSite.surchargeAmount || 15000)} per tiket
                      </strong>.
                    </p>

                    <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-amber-500/20 text-xs space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Harga Tiket Kursi ({ticketCount} Tiket):</span>
                        <span className="font-medium text-slate-900 dark:text-white">
                          {formatCurrency(baseTicketTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between font-semibold text-amber-600 dark:text-amber-400">
                        <span>Biaya Kenaikan Bayar di Tempat:</span>
                        <span>+{formatCurrency(onSiteSurcharge)}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-black text-sm text-slate-900 dark:text-white">
                        <span>Total Tagihan di Loket:</span>
                        <span className="text-amber-500">{formatCurrency(finalPayAmount)}</span>
                      </div>
                    </div>
                  </div>

                  {/* VENUE COUNTER INSTRUCTIONS */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
                    <span className="font-bold text-slate-900 dark:text-white block flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-amber-500" />
                      Instruksi Pembayaran di Loket:
                    </span>
                    <ul className="list-disc list-inside space-y-1">
                      <li>
                        Lokasi Pembayaran: <strong>{settings?.payOnSite.venueCounterName}</strong>
                      </li>
                      <li>
                        E-Tiket Anda akan diterbitkan dengan label <strong>&quot;Bayar di Loket&quot;</strong>.
                      </li>
                      <li>
                        Tunjukkan QR E-Tiket ke petugas loket venue teater sebelum pertunjukan dimulai untuk melunasi tagihan tunai/kartu debit.
                      </li>
                      <li>Setelah dilunasi, tiket Anda akan divalidasi langsung untuk memasuki aula pertunjukan.</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ORDER SUMMARY & ACTION BUTTON (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            {/* ORDER NUMBER & USER */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  NOMOR PESANAN
                </span>
                <span className="text-sm font-black text-red-600 font-mono">
                  {order.orderNumber}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-slate-900 dark:text-white block truncate max-w-[140px]">
                  {user?.name || order.userName}
                </span>
                <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">
                  {user?.email || order.userEmail}
                </span>
              </div>
            </div>

            {/* SHOW INFO */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Pertunjukan
              </span>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                {order.showTitle}
              </h4>
              <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-red-500" />
                  <span>20 Sep 2026</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-red-500" />
                  <span>19:00 WIB</span>
                </div>
              </div>
            </div>

            {/* SEATS LIST */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Kursi Terpilih ({order.items.length})
              </span>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto pr-1">
                {order.items.map((item) => (
                  <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-red-600/10 text-red-600 font-black text-[11px] flex items-center justify-center">
                        {item.seatNumber}
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.seatType}
                      </span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatCurrency(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* PRICE SUMMARY BREAKDOWN */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>Subtotal Kursi:</span>
                <span>{formatCurrency(baseTicketTotal)}</span>
              </div>

              {isPayOnSite && (
                <div className="flex justify-between text-xs font-semibold text-amber-600 dark:text-amber-400 animate-fade-in">
                  <span>Kenaikan Bayar di Tempat:</span>
                  <span>+{formatCurrency(onSiteSurcharge)}</span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Total {isPayOnSite ? "Tagihan Loket" : "Pembayaran"}:
                </span>
                <span
                  className={`text-2xl font-black ${
                    isPayOnSite ? "text-amber-500" : "text-red-600"
                  }`}
                >
                  {formatCurrency(finalPayAmount)}
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs font-semibold text-red-600 dark:text-red-400">
                {errorMessage}
              </div>
            )}

            {/* PRIMARY ACTION BUTTON */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConfirmPayment}
              className={`w-full py-4 px-4 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50 ${
                isPayOnSite
                  ? "bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/20"
                  : selectedMethod === "BANK_TRANSFER"
                  ? "bg-blue-600 hover:bg-blue-700 shadow-blue-600/30"
                  : selectedMethod === "EWALLET"
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
                  : "bg-red-600 hover:bg-red-700 shadow-red-600/30"
              }`}
            >
              {isProcessing ? (
                <span>Memproses Pesanan...</span>
              ) : isPayOnSite ? (
                <>
                  <Coins className="w-4 h-4 text-slate-950" />
                  <span>Konfirmasi & Bayar di Loket</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Konfirmasi Pembayaran Selesai</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Transaksi Terenkripsi & Terverifikasi Resmi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
