"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { TicketData, ShowData } from "@/lib/db-store";
import { playSuccessChime, playErrorBuzzer } from "@/lib/audio";
import { formatDate } from "@/lib/utils";
import {
  Scan,
  Camera,
  Keyboard,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Star,
  Calendar,
  Clock,
  MapPin,
  User,
  Ticket,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Film,
  Coins,
} from "lucide-react";

interface ScanStats {
  total: number;
  valid: number;
  used: number;
  regularCount: number;
  vipCount: number;
}

interface ScanResult {
  success: boolean;
  reason: string;
  message: string;
  ticket: TicketData | null;
  isWrongShow?: boolean;
}

interface ScanHistoryItem {
  id: string;
  ticketCode: string;
  status: "VALID" | "USED" | "INVALID";
  seatNumber?: string;
  seatType?: "REGULAR" | "VIP";
  showTitle?: string;
  userName?: string;
  time: string;
  message: string;
}

export function TicketScanner({ initialShowId }: { initialShowId?: string }) {
  // State
  const [activeMode, setActiveMode] = useState<"camera" | "manual">("camera");
  const [shows, setShows] = useState<ShowData[]>([]);
  const [selectedShowId, setSelectedShowId] = useState<string>(initialShowId || "");
  const [ticketInput, setTicketInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [autoCheckIn, setAutoCheckIn] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Camera State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const isScanningCooldown = useRef(false);

  // Result and History
  const [latestResult, setLatestResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [stats, setStats] = useState<ScanStats>({
    total: 0,
    valid: 0,
    used: 0,
    regularCount: 0,
    vipCount: 0,
  });

  // Sample tickets for quick testing
  const [sampleTickets, setSampleTickets] = useState<TicketData[]>([]);

  // Load shows and sample tickets
  useEffect(() => {
    fetch("/api/shows")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setShows(data);
      })
      .catch(() => {});

    fetch("/api/tickets/scan")
      .then((res) => res.json())
      .then((data) => {
        if (data.stats) setStats(data.stats);
        if (Array.isArray(data.recentTickets)) setSampleTickets(data.recentTickets);
      })
      .catch(() => {});
  }, []);

  // Process ticket scan request
  const processScan = useCallback(
    async (
      codeToScan: string,
      action: "checkin" | "validate" | "reset" | "settle_and_checkin" = "checkin"
    ) => {
      if (!codeToScan.trim() || isProcessing) return;

      setIsProcessing(true);
      let cleanCode = codeToScan.trim().toUpperCase();
      if (cleanCode.includes("#")) {
        cleanCode = cleanCode.split("#")[0].trim();
      } else if (cleanCode.includes("?")) {
        cleanCode = cleanCode.split("?")[0].trim();
      }

      try {
        const res = await fetch("/api/tickets/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ticketCode: cleanCode,
            action,
            showId: selectedShowId || undefined,
            staffName: "Petugas Scanner Gate",
          }),
        });

        const data = (await res.json()) as ScanResult & { stats?: ScanStats };

        setLatestResult(data);
        if (data.stats) setStats(data.stats);

        // Sound effect
        if (soundEnabled) {
          if (data.success && data.reason === "VALID") {
            playSuccessChime();
          } else {
            playErrorBuzzer();
          }
        }

        // Add to history
        const historyItem: ScanHistoryItem = {
          id: `hist_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          ticketCode: cleanCode,
          status: data.success ? "VALID" : data.reason === "ALREADY_USED" ? "USED" : "INVALID",
          seatNumber: data.ticket?.seatNumber,
          seatType: data.ticket?.seatType,
          showTitle: data.ticket?.showTitle,
          userName: data.ticket?.userName,
          time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
          message: data.message,
        };

        setHistory((prev) => [historyItem, ...prev.slice(0, 24)]);

        // Refresh sample list status
        fetch("/api/tickets/scan")
          .then((r) => r.json())
          .then((d) => {
            if (Array.isArray(d.recentTickets)) setSampleTickets(d.recentTickets);
          })
          .catch(() => {});
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Gagal memproses tiket";
        setLatestResult({
          success: false,
          reason: "ERROR",
          message: msg,
          ticket: null,
        });
        if (soundEnabled) playErrorBuzzer();
      } finally {
        setIsProcessing(false);
      }
    },
    [isProcessing, selectedShowId, soundEnabled]
  );

  // Initialize camera list
  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          const mapped = devices.map((d) => ({ id: d.id, label: d.label || `Kamera ${d.id}` }));
          setCameras(mapped);
          // Prefer back/environment camera
          const backCam = mapped.find(
            (c) =>
              c.label.toLowerCase().includes("back") ||
              c.label.toLowerCase().includes("rear") ||
              c.label.toLowerCase().includes("belakang") ||
              c.label.toLowerCase().includes("environment")
          );
          setSelectedCameraId(backCam ? backCam.id : mapped[0].id);
        }
      })
      .catch(() => {
        // No cameras or permission not granted yet
      });
  }, []);

  // Stop camera function
  const stopCamera = useCallback(async () => {
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        await html5QrCodeRef.current.clear();
      } catch {
        // Ignore stop errors
      }
      html5QrCodeRef.current = null;
    }
    setCameraActive(false);
  }, []);

  // Start camera function
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      await stopCamera();

      const qrScanner = new Html5Qrcode("qr-reader-container");
      html5QrCodeRef.current = qrScanner;

      const cameraConfig = selectedCameraId
        ? { deviceId: { exact: selectedCameraId } }
        : { facingMode: "environment" };

      await qrScanner.start(
        cameraConfig,
        {
          fps: 15,
          qrbox: { width: 320, height: 180 },
          aspectRatio: 1.333333,
        },
        (decodedText) => {
          // Cooldown check to prevent multiple rapid scans
          if (isScanningCooldown.current) return;
          isScanningCooldown.current = true;

          processScan(decodedText, autoCheckIn ? "checkin" : "validate");

          // Reset cooldown after 2 seconds
          setTimeout(() => {
            isScanningCooldown.current = false;
          }, 2000);
        },
        () => {
          // QR parse frame failed / scanning frame
        }
      );

      setCameraActive(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal mengakses kamera. Pastikan izin kamera telah diberikan di browser kamu.";
      setCameraError(msg);
      setCameraActive(false);
    }
  }, [selectedCameraId, autoCheckIn, processScan, stopCamera]);

  // Handle mode switches
  useEffect(() => {
    if (activeMode === "camera") {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [activeMode, startCamera, stopCamera]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    processScan(ticketInput, autoCheckIn ? "checkin" : "validate");
    setTicketInput("");
  };

  const handleResetTicket = async (code: string) => {
    await processScan(code, "reset");
  };

  return (
    <div className="space-y-8">
      {/* TOP CONTROL BAR & STATS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-md">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Total Tiket Terdaftar
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {stats.total}
          </span>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-md">
          <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-wider block mb-1">
            Valid (Belum Scan)
          </span>
          <span className="text-2xl font-black text-emerald-500">{stats.valid}</span>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-md">
          <span className="text-[11px] font-bold text-amber-500 uppercase tracking-wider block mb-1">
            Sudah Check-In (Used)
          </span>
          <span className="text-2xl font-black text-amber-500">{stats.used}</span>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-md">
          <span className="text-[11px] font-bold text-red-500 uppercase tracking-wider block mb-1">
            VIP Masuk
          </span>
          <span className="text-2xl font-black text-red-500">
            {stats.vipCount} Tiket
          </span>
        </div>
      </div>

      {/* FILTER PERTUNJUKAN & SCANNER SETTINGS */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Pertunjukan Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 shrink-0">
            <Film className="w-4 h-4 text-red-500" />
            <span>Pintu Pertunjukan:</span>
          </label>
          <select
            value={selectedShowId}
            onChange={(e) => setSelectedShowId(e.target.value)}
            className="w-full sm:max-w-md px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">Semua Pertunjukan (Validasi Bebas)</option>
            {shows.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.startTime} WIB)
              </option>
            ))}
          </select>
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* Auto Check-in Switch */}
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={autoCheckIn}
              onChange={(e) => setAutoCheckIn(e.target.checked)}
              className="w-4 h-4 text-red-600 rounded focus:ring-red-500 accent-red-600"
            />
            <span>Auto Check-in (Cepat)</span>
          </label>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-2xl border transition-all flex items-center gap-1.5 text-xs font-bold ${
              soundEnabled
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-300 dark:border-slate-700"
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{soundEnabled ? "Audio On" : "Audio Mute"}</span>
          </button>
        </div>
      </div>

      {/* MAIN SCANNER AREA (TWO COLUMNS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: CAMERA / SCANNER INPUT */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
            {/* MODE TABS */}
            <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold">
              <button
                onClick={() => setActiveMode("camera")}
                className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all ${
                  activeMode === "camera"
                    ? "bg-red-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>Live Camera Scanner</span>
              </button>
              <button
                onClick={() => setActiveMode("manual")}
                className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all ${
                  activeMode === "manual"
                    ? "bg-red-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Keyboard className="w-4 h-4" />
                <span>Input Kode / Barcode Gun</span>
              </button>
            </div>

            {/* CAMERA SCANNER VIEWPORT */}
            {activeMode === "camera" && (
              <div className="space-y-4">
                <div className="relative rounded-3xl overflow-hidden bg-slate-950 aspect-[4/3] sm:aspect-[16/10] flex flex-col items-center justify-center border-2 border-slate-800 shadow-inner">
                  {/* Container for html5-qrcode video */}
                  <div id="qr-reader-container" className="w-full h-full [&>video]:w-full [&>video]:h-full [&>video]:object-cover" />

                  {/* Visual laser overlay when scanning (Persegi Panjang / Rectangular) */}
                  {cameraActive && (
                    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-4">
                      {/* Rectangular Viewfinder Box */}
                      <div className="w-[88%] max-w-[340px] h-44 sm:h-48 border-2 border-red-500/80 rounded-2xl relative shadow-[0_0_25px_rgba(239,68,68,0.35)] overflow-hidden">
                        {/* Target corners */}
                        <div className="absolute -top-1 -left-1 w-7 h-7 border-t-4 border-l-4 border-red-500 rounded-tl-xl" />
                        <div className="absolute -top-1 -right-1 w-7 h-7 border-t-4 border-r-4 border-red-500 rounded-tr-xl" />
                        <div className="absolute -bottom-1 -left-1 w-7 h-7 border-b-4 border-l-4 border-red-500 rounded-bl-xl" />
                        <div className="absolute -bottom-1 -right-1 w-7 h-7 border-b-4 border-r-4 border-red-500 rounded-br-xl" />
                        
                        {/* Center Crosshair Subtlety */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 pointer-events-none opacity-30">
                          <div className="absolute top-1/2 left-0 right-0 h-px bg-red-400" />
                          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-red-400" />
                        </div>

                        {/* Scanning Laser Beam (moving up and down across the rectangular area) */}
                        <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_12px_#ef4444] animate-scan-laser" />
                      </div>

                      <p className="text-[11px] font-bold text-white/95 bg-black/75 px-3.5 py-1.5 rounded-full mt-3.5 backdrop-blur-md border border-white/10 flex items-center gap-1.5 shadow-md">
                        <Scan className="w-3.5 h-3.5 text-red-400" />
                        <span>Arahkan QR Code Tiket ke Dalam Area Persegi Panjang</span>
                      </p>
                    </div>
                  )}

                  {/* Fallback error message */}
                  {cameraError && (
                    <div className="absolute inset-0 p-6 flex flex-col items-center justify-center text-center bg-slate-950/90 text-white space-y-4 z-10">
                      <AlertTriangle className="w-12 h-12 text-amber-500" />
                      <p className="text-sm font-bold text-slate-200 max-w-xs">{cameraError}</p>
                      <button
                        onClick={startCamera}
                        className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-bold transition-all"
                      >
                        Coba Sambungkan Ulang
                      </button>
                    </div>
                  )}
                </div>

                {/* Camera selector and restart control */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  {cameras.length > 1 ? (
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <span className="text-slate-400 font-medium">Pilih Kamera:</span>
                      <select
                        value={selectedCameraId}
                        onChange={(e) => {
                          setSelectedCameraId(e.target.value);
                          setTimeout(startCamera, 100);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold"
                      >
                        {cameras.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <span className="text-slate-400 text-[11px]">
                      Kamera Otomatis Siap Mendeteksi QR Tiket
                    </span>
                  )}

                  <button
                    onClick={startCamera}
                    className="flex items-center gap-1.5 text-xs text-red-500 font-bold hover:underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Restart Kamera</span>
                  </button>
                </div>
              </div>
            )}

            {/* MANUAL CODE INPUT VIEWPORT */}
            {activeMode === "manual" && (
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
                    Ketik Kode Tiket atau Gunakan Barcode Gun:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ticketInput}
                      onChange={(e) => setTicketInput(e.target.value)}
                      placeholder="Contoh: THR-2026-00001"
                      className="flex-1 px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-red-600 text-base uppercase"
                      autoFocus
                    />
                    <button
                      type="submit"
                      disabled={isProcessing || !ticketInput.trim()}
                      className="px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-black text-sm flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all hover:scale-[1.02]"
                    >
                      <Scan className="w-4 h-4" />
                      <span>{isProcessing ? "Memeriksa..." : "Periksa"}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Tekan tombol <strong>Enter</strong> pada keyboard atau tembak dengan barcode scanner USB untuk verifikasi otomatis.
                  </p>
                </div>
              </form>
            )}

            {/* QUICK TEST SAMPLES (FOR TESTING & DEMO) */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Uji Coba Cepat (Sampel Tiket Tersedia)
                </span>
                <span className="text-[10px] text-slate-400">Klik untuk langsung tes scan</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sampleTickets.map((sample) => (
                  <div
                    key={sample.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:border-red-500/40 transition-all"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-red-600 dark:text-red-400 truncate">
                          {sample.ticketCode}
                        </span>
                        <span
                          className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                            sample.status === "VALID"
                              ? "bg-emerald-500/20 text-emerald-500"
                              : "bg-slate-500/20 text-slate-400"
                          }`}
                        >
                          {sample.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold truncate mt-0.5">
                        {sample.userName} • Kursi {sample.seatNumber} ({sample.seatType})
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => processScan(sample.ticketCode, autoCheckIn ? "checkin" : "validate")}
                        disabled={isProcessing}
                        className="px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] shadow-sm transition-all"
                      >
                        Scan
                      </button>
                      {sample.status === "USED" && (
                        <button
                          onClick={() => handleResetTicket(sample.ticketCode)}
                          title="Reset status tiket ke VALID"
                          className="p-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-red-600 text-[10px] transition-all"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SCAN RESULT & STATUS DISPLAY */}
        <div className="lg:col-span-5 space-y-6">
          {/* RESULT CARD */}
          <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <ShieldCheck className="w-5 h-5 text-red-600" />
              Hasil Pemindaian Petugas
            </h3>

            {latestResult ? (
              <div className="mt-4 space-y-5 animate-in fade-in zoom-in-95 duration-200">
                {/* STATUS BADGE & BANNER */}
                <div
                  className={`p-5 rounded-3xl border-2 flex items-start gap-4 ${
                    latestResult.success && latestResult.reason === "VALID"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100"
                      : latestResult.reason === "ON_SITE_UNPAID"
                      ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-100"
                      : latestResult.reason === "ALREADY_USED"
                      ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-100"
                      : "bg-red-50 dark:bg-red-950/40 border-red-500 text-red-900 dark:text-red-100"
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {latestResult.success && latestResult.reason === "VALID" ? (
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                    ) : latestResult.reason === "ON_SITE_UNPAID" ? (
                      <Coins className="w-8 h-8 text-amber-500" />
                    ) : latestResult.reason === "ALREADY_USED" ? (
                      <AlertTriangle className="w-8 h-8 text-amber-500" />
                    ) : (
                      <XCircle className="w-8 h-8 text-red-500" />
                    )}
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <span className="text-[11px] font-black uppercase tracking-widest block opacity-75">
                      STATUS VALIDASI
                    </span>
                    <h4 className="text-lg sm:text-xl font-black tracking-tight">
                      {latestResult.success && latestResult.reason === "VALID"
                        ? "TIKET VALID - DIPERSILAKAN MASUK"
                        : latestResult.reason === "ON_SITE_UNPAID"
                        ? "BAYAR DI TEMPAT - HARUS LUNAS DI LOKET"
                        : latestResult.reason === "ALREADY_USED"
                        ? "TIKET SUDAH PERNAH DIGUNAKAN!"
                        : "TIKET TIDAK VALID / DITOLAK"}
                    </h4>
                    <p className="text-xs font-semibold mt-1 opacity-90 leading-relaxed">
                      {latestResult.message}
                    </p>
                  </div>
                </div>

                {/* WRONG SHOW WARNING */}
                {latestResult.isWrongShow && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Peringatan: Tiket ini terdaftar untuk jadwal pertunjukan yang berbeda dari pintu gerbang saat ini!
                    </span>
                  </div>
                )}

                {/* TICKET DETAILS CARD */}
                {latestResult.ticket && (
                  <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-4">
                    {/* SHOW TITLE */}
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                        Pertunjukan
                      </span>
                      <p className="text-base font-black text-slate-900 dark:text-white">
                        {latestResult.ticket.showTitle || "Pertunjukan Teater"}
                      </p>
                    </div>

                    {/* ATTENDEE & TICKET CODE */}
                    <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                          Nama Penonton
                        </span>
                        <p className="font-extrabold text-slate-900 dark:text-white truncate">
                          {latestResult.ticket.userName || "Customer"}
                        </p>
                      </div>

                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block">
                          Kode Tiket
                        </span>
                        <p className="font-mono font-bold text-red-600 dark:text-red-400 truncate">
                          {latestResult.ticket.ticketCode}
                        </p>
                      </div>
                    </div>

                    {/* SEAT BADGE (REGULAR OR VIP WITH GOLD ACCENT) */}
                    <div className="pt-2">
                      <div
                        className={`p-4 rounded-2xl border flex items-center justify-between ${
                          latestResult.ticket.seatType === "VIP"
                            ? "bg-amber-500/10 border-amber-500/40 shadow-sm"
                            : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {latestResult.ticket.seatType === "VIP" ? (
                            <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950">
                              <Star className="w-4 h-4 fill-current" />
                            </div>
                          ) : (
                            <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center text-white">
                              <Ticket className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <span className="text-[10px] font-extrabold uppercase text-slate-400 block">
                              Kategori & Nomor Kursi
                            </span>
                            <span className="text-base font-black text-slate-900 dark:text-white">
                              Kursi {latestResult.ticket.seatNumber}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-black px-3 py-1 rounded-full uppercase ${
                            latestResult.ticket.seatType === "VIP"
                              ? "bg-amber-500 text-slate-950 font-black"
                              : "bg-red-600 text-white"
                          }`}
                        >
                          {latestResult.ticket.seatType}
                        </span>
                      </div>
                    </div>

                    {/* SETTLE ON-SITE PAYMENT BUTTON (IF UNPAID ON-SITE TICKET) */}
                    {latestResult.reason === "ON_SITE_UNPAID" && (
                      <div className="p-4 rounded-2xl bg-amber-500/15 border-2 border-amber-500/40 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-amber-600 dark:text-amber-400">
                            Tagihan Loket yang Harus Dilunasi:
                          </span>
                          <span className="text-base font-black text-amber-500 font-mono">
                            Rp {(latestResult.ticket.onSiteAmountDue || 0).toLocaleString("id-ID")}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => processScan(latestResult.ticket!.ticketCode, "settle_and_checkin")}
                          disabled={isProcessing}
                          className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                        >
                          <Coins className="w-4 h-4" />
                          <span>Terima Pembayaran Tunai Loket & Check-In</span>
                        </button>
                      </div>
                    )}

                    {/* MANUAL CONFIRM BUTTON (IF AUTO CHECK-IN IS OFF) */}
                    {!autoCheckIn && latestResult.reason === "VALID" && (
                      <button
                        onClick={() => processScan(latestResult.ticket!.ticketCode, "checkin")}
                        disabled={isProcessing}
                        className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02]"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Konfirmasi Check-In Sekarang</span>
                      </button>
                    )}

                    {/* RESET BUTTON FOR TESTING */}
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => handleResetTicket(latestResult.ticket!.ticketCode)}
                        className="text-[11px] font-bold text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset tiket ke VALID (untuk pengujian)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-16 text-center text-slate-400 space-y-3">
                <Scan className="w-12 h-12 mx-auto stroke-1 text-slate-300 dark:text-slate-700" />
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  Belum Ada Tiket yang Di-scan
                </p>
                <p className="text-xs max-w-xs mx-auto text-slate-400">
                  Gunakan kamera langsung untuk memindai QR code tiket, atau ketik kode tiket pada tab input manual.
                </p>
              </div>
            )}
          </div>

          {/* RECENT SCAN HISTORY */}
          <div className="bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center justify-between">
              <span>Riwayat Scan Sesi Ini</span>
              <span className="text-xs font-bold text-slate-400 font-mono">
                {history.length} Catatan
              </span>
            </h4>

            {history.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Riwayat pemindaian tiket akan muncul di sini secara real-time.
              </p>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                {history.map((item) => (
                  <div key={item.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900 dark:text-white truncate">
                          {item.ticketCode}
                        </span>
                        {item.seatNumber && (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {item.seatNumber} ({item.seatType})
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {item.userName || "Customer"} • {item.time}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase shrink-0 ${
                        item.status === "VALID"
                          ? "bg-emerald-500/20 text-emerald-500"
                          : item.status === "USED"
                          ? "bg-amber-500/20 text-amber-500"
                          : "bg-red-500/20 text-red-500"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
