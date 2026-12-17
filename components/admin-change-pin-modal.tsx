"use client";

import React, { useState } from "react";
import { useAdminPin } from "./admin-pin-context";
import {
  X,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Lock,
} from "lucide-react";

interface AdminChangePinModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminChangePinModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { changePin, resetPinToDefault, hasCustomPin } = useAdminPin();
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (currentPin.length !== 6) {
      setError("PIN saat ini harus 6 digit angka.");
      return;
    }

    if (!/^\d{6}$/.test(newPin)) {
      setError("PIN baru harus terdiri dari 6 digit angka numerik (0-9).");
      return;
    }

    if (newPin !== confirmPin) {
      setError("Konfirmasi PIN baru tidak cocok!");
      return;
    }

    if (currentPin === newPin) {
      setError("PIN baru tidak boleh sama dengan PIN saat ini.");
      return;
    }

    const res = changePin(currentPin, newPin);
    if (!res.success) {
      setError(res.error || "Gagal mengganti PIN.");
    } else {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setCurrentPin("");
        setNewPin("");
        setConfirmPin("");
        onClose();
      }, 1200);
    }
  };

  const handleResetDefault = () => {
    if (confirm("Apakah Anda yakin ingin me-reset PIN kembali ke PIN default '123456'?")) {
      resetPinToDefault();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-[#151522] rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HEADER */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Ganti Kode PIN Admin
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Perbarui PIN 6-digit untuk mengamankan akses dashboard.
            </p>
          </div>
        </div>

        {/* SUCCESS ALERT */}
        {success ? (
          <div className="py-8 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-base font-black text-slate-900 dark:text-white">
              PIN Berhasil Diperbarui!
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gunakan PIN baru ini saat masuk ke dashboard admin selanjutnya.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* CURRENT PIN */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                PIN Saat Ini
              </label>
              <input
                type="password"
                maxLength={6}
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
                placeholder="6 digit PIN lama (misal 123456)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm font-mono tracking-widest focus:outline-none focus:border-amber-500 transition-colors"
                required
              />
            </div>

            {/* NEW PIN */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                PIN Baru (6 Angka)
              </label>
              <input
                type="password"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                placeholder="Masukkan 6 angka baru"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm font-mono tracking-widest focus:outline-none focus:border-amber-500 transition-colors"
                required
              />
            </div>

            {/* CONFIRM NEW PIN */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Konfirmasi PIN Baru
              </label>
              <input
                type="password"
                maxLength={6}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                placeholder="Ketik ulang 6 angka baru"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm font-mono tracking-widest focus:outline-none focus:border-amber-500 transition-colors"
                required
              />
            </div>

            {/* ACTIONS */}
            <div className="pt-2 flex items-center justify-between gap-3">
              {hasCustomPin ? (
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-amber-500 transition-colors font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset ke Bawaan</span>
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">Default: 123456</span>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-lg shadow-amber-500/30 transition-all"
                >
                  Simpan PIN Baru
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
