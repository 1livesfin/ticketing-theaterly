"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAdminPin } from "./admin-pin-context";
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Delete,
  RotateCcw,
  Eye,
  EyeOff,
  Scan,
  ChevronLeft,
  AlertCircle,
  Clock,
  Sparkles,
  KeyRound,
} from "lucide-react";

export function AdminPinLockScreen() {
  const { verifyPin, lockoutRemaining, hasCustomPin } = useAdminPin();
  const [pin, setPin] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showDigits, setShowDigits] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Trigger shake animation on error
  const triggerShake = useCallback(() => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  }, []);

  const handleDigit = useCallback(
    (digit: string) => {
      if (lockoutRemaining > 0 || isSubmitting) return;
      if (pin.length < 6) {
        setErrorMessage(null);
        setPin((prev) => prev + digit);
      }
    },
    [pin.length, lockoutRemaining, isSubmitting]
  );

  const handleBackspace = useCallback(() => {
    if (lockoutRemaining > 0 || isSubmitting) return;
    setErrorMessage(null);
    setPin((prev) => prev.slice(0, -1));
  }, [lockoutRemaining, isSubmitting]);

  const handleClear = useCallback(() => {
    if (lockoutRemaining > 0 || isSubmitting) return;
    setErrorMessage(null);
    setPin("");
  }, [lockoutRemaining, isSubmitting]);

  const handleSubmit = useCallback(
    (pinToVerify: string) => {
      if (pinToVerify.length !== 6 || lockoutRemaining > 0 || isSubmitting) return;

      setIsSubmitting(true);
      const res = verifyPin(pinToVerify);

      if (!res.success) {
        setErrorMessage(res.error || "PIN salah. Silakan coba lagi.");
        triggerShake();
        setPin("");
      }
      setIsSubmitting(false);
    },
    [verifyPin, lockoutRemaining, isSubmitting, triggerShake]
  );

  // Auto-submit once 6 digits are reached
  useEffect(() => {
    if (pin.length === 6) {
      const timer = setTimeout(() => {
        handleSubmit(pin);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [pin, handleSubmit]);

  // Physical keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lockoutRemaining > 0) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape" || e.key === "Delete") {
        e.preventDefault();
        handleClear();
      } else if (e.key === "Enter" && pin.length === 6) {
        e.preventDefault();
        handleSubmit(pin);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pin, lockoutRemaining, handleDigit, handleBackspace, handleClear, handleSubmit]);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-slate-100">
      <div className="w-full max-w-md space-y-6">
        {/* MAIN PIN CARD */}
        <div
          className={`relative rounded-3xl bg-white dark:bg-[#12121c] border border-slate-200 dark:border-slate-800/80 shadow-2xl p-6 sm:p-8 text-center transition-all ${
            isShaking ? "animate-shake border-red-500 shadow-red-500/20" : ""
          }`}
        >
          {/* TOP ICON */}
          <div className="relative mx-auto w-16 h-16 sm:w-20 sm:h-20 mb-4 flex items-center justify-center">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-amber-500/20 to-red-600/20 blur-xl"></div>
            <div className="relative w-full h-full rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-white shadow-xl shadow-red-600/30">
              <Lock className="w-8 h-8 sm:w-10 sm:h-10 animate-pulse" />
            </div>
          </div>

          {/* BADGE */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-black uppercase tracking-wider mb-2">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Verifikasi Keamanan Admin</span>
          </div>

          {/* TITLE & DESCRIPTION */}
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Masukkan PIN Admin
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-xs mx-auto">
            Akses dashboard manajemen dilindungi PIN untuk mencegah petugas tiket gerbang atau pihak lain mengakses data pertunjukan dan keuangan.
          </p>

          {/* PIN DOTS INDICATOR */}
          <div className="my-6">
            <div className="flex items-center justify-center gap-3">
              {[0, 1, 2, 3, 4, 5].map((index) => {
                const isFilled = index < pin.length;
                const digit = pin[index];

                return (
                  <div
                    key={index}
                    className={`w-11 h-12 rounded-2xl flex items-center justify-center font-mono text-lg font-black transition-all duration-200 ${
                      isFilled
                        ? "bg-red-600 text-white shadow-md shadow-red-600/30 border-red-600 scale-105"
                        : "bg-slate-100 dark:bg-slate-800/80 text-slate-400 border border-slate-200 dark:border-slate-700/80"
                    }`}
                  >
                    {isFilled ? (showDigits ? digit : "•") : ""}
                  </div>
                );
              })}
            </div>

            {/* TOGGLE VISIBILITY */}
            <button
              type="button"
              onClick={() => setShowDigits(!showDigits)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
            >
              {showDigits ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Sembunyikan Angka</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Tampilkan Angka</span>
                </>
              )}
            </button>
          </div>

          {/* ERROR ALERT / LOCKOUT MESSAGE */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {lockoutRemaining > 0 && (
            <div className="mb-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-center justify-center gap-2 animate-pulse">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Sistem terkunci! Tunggu {lockoutRemaining} detik...</span>
            </div>
          )}

          {/* KEYPAD (0-9, CLEAR, BACKSPACE) */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-xs mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                disabled={lockoutRemaining > 0 || isSubmitting}
                onClick={() => handleDigit(num.toString())}
                className="h-12 sm:h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-lg sm:text-xl font-black text-slate-800 dark:text-slate-100 transition-all shadow-sm border border-slate-200 dark:border-slate-700/60 disabled:opacity-50 disabled:pointer-events-none"
              >
                {num}
              </button>
            ))}

            {/* CLEAR BUTTON */}
            <button
              type="button"
              disabled={lockoutRemaining > 0 || isSubmitting || pin.length === 0}
              onClick={handleClear}
              className="h-12 sm:h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-xs font-bold text-slate-500 dark:text-slate-400 transition-all border border-slate-200 dark:border-slate-700/60 disabled:opacity-30 disabled:pointer-events-none"
            >
              HAPUS
            </button>

            {/* DIGIT 0 */}
            <button
              type="button"
              disabled={lockoutRemaining > 0 || isSubmitting}
              onClick={() => handleDigit("0")}
              className="h-12 sm:h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-lg sm:text-xl font-black text-slate-800 dark:text-slate-100 transition-all shadow-sm border border-slate-200 dark:border-slate-700/60 disabled:opacity-50 disabled:pointer-events-none"
            >
              0
            </button>

            {/* BACKSPACE BUTTON */}
            <button
              type="button"
              disabled={lockoutRemaining > 0 || isSubmitting || pin.length === 0}
              onClick={handleBackspace}
              className="h-12 sm:h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all border border-slate-200 dark:border-slate-700/60 disabled:opacity-30 disabled:pointer-events-none"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          {/* DEFAULT PIN HINT / QUICK FILL */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>
                {hasCustomPin
                  ? "PIN Khusus Telah Disetel oleh Admin"
                  : "PIN Bawaan Sistem: 123456"}
              </span>
            </div>
            {!hasCustomPin && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPin("123456");
                    setErrorMessage(null);
                  }}
                  className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline"
                >
                  Gunakan PIN Default (123456)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* DEDICATED REDIRECTION FOR GATE SCANNER STAFF */}
        <div className="rounded-3xl bg-white/70 dark:bg-[#12121c]/70 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-5 shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-red-600/10 text-red-600 flex items-center justify-center shrink-0">
              <Scan className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                Petugas Tiket Gerbang?
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pindai QR penonton langsung di portal scanner tanpa memerlukan kode PIN.
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <Link
              href="/scanner"
              className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold text-center shadow-md shadow-red-600/20 transition-all flex items-center justify-center gap-2"
            >
              <Scan className="w-4 h-4" />
              <span>Buka Scanner Gerbang (/scanner)</span>
            </Link>
            <Link
              href="/"
              className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold text-center transition-all flex items-center justify-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
