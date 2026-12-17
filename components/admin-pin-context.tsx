"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { playSuccessChime, playErrorBuzzer } from "@/lib/audio";

interface AdminPinContextType {
  isUnlocked: boolean;
  isLoading: boolean;
  verifyPin: (enteredPin: string) => { success: boolean; error?: string };
  changePin: (currentPin: string, newPin: string) => { success: boolean; error?: string };
  lockDashboard: () => void;
  resetPinToDefault: () => void;
  failedAttempts: number;
  lockoutRemaining: number;
  hasCustomPin: boolean;
}

const DEFAULT_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "123456";
const PIN_STORAGE_KEY = "theaterly_admin_pin_code";
const UNLOCKED_SESSION_KEY = "theaterly_admin_pin_unlocked";
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_SEC = 30;

const AdminPinContext = createContext<AdminPinContextType>({
  isUnlocked: false,
  isLoading: true,
  verifyPin: () => ({ success: false, error: "Context not initialized" }),
  changePin: () => ({ success: false, error: "Context not initialized" }),
  lockDashboard: () => {},
  resetPinToDefault: () => {},
  failedAttempts: 0,
  lockoutRemaining: 0,
  hasCustomPin: false,
});

export function AdminPinProvider({ children }: { children: React.ReactNode }) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [storedPin, setStoredPin] = useState<string>(DEFAULT_PIN);
  const [hasCustomPin, setHasCustomPin] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  // Initialize from client-side storage
  useEffect(() => {
    try {
      // 1. Check custom saved PIN
      const savedPin = localStorage.getItem(PIN_STORAGE_KEY);
      if (savedPin && savedPin.length === 6) {
        setStoredPin(savedPin);
        setHasCustomPin(true);
      } else {
        setStoredPin(DEFAULT_PIN);
        setHasCustomPin(false);
      }

      // 2. Check session unlock status
      const unlocked = sessionStorage.getItem(UNLOCKED_SESSION_KEY);
      if (unlocked === "true") {
        setIsUnlocked(true);
      }
    } catch {
      // Graceful fallback in environments where storage is blocked
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutRemaining <= 0) return;

    const timer = setInterval(() => {
      setLockoutRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setFailedAttempts(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockoutRemaining]);

  const verifyPin = useCallback(
    (enteredPin: string) => {
      if (lockoutRemaining > 0) {
        playErrorBuzzer();
        return {
          success: false,
          error: `Terlalu banyak percobaan salah. Tunggu ${lockoutRemaining} detik lagi.`,
        };
      }

      const cleanEntered = enteredPin.trim();
      const currentPin = storedPin || DEFAULT_PIN;

      if (cleanEntered === currentPin) {
        setIsUnlocked(true);
        setFailedAttempts(0);
        try {
          sessionStorage.setItem(UNLOCKED_SESSION_KEY, "true");
        } catch {}
        playSuccessChime();
        return { success: true };
      }

      // Mismatch
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);
      playErrorBuzzer();

      if (newAttempts >= MAX_ATTEMPTS) {
        setLockoutRemaining(LOCKOUT_DURATION_SEC);
        return {
          success: false,
          error: `5 kali percobaan salah berturut-turut! Sistem dikunci selama ${LOCKOUT_DURATION_SEC} detik demi keamanan.`,
        };
      }

      const remaining = MAX_ATTEMPTS - newAttempts;
      return {
        success: false,
        error: `PIN salah! Sisa percobaan: ${remaining} kali lagi.`,
      };
    },
    [storedPin, failedAttempts, lockoutRemaining]
  );

  const lockDashboard = useCallback(() => {
    setIsUnlocked(false);
    try {
      sessionStorage.removeItem(UNLOCKED_SESSION_KEY);
    } catch {}
  }, []);

  const changePin = useCallback(
    (currentPin: string, newPin: string) => {
      const activePin = storedPin || DEFAULT_PIN;
      if (currentPin.trim() !== activePin) {
        playErrorBuzzer();
        return { success: false, error: "PIN saat ini salah!" };
      }

      const cleanNew = newPin.trim();
      if (!/^\d{6}$/.test(cleanNew)) {
        playErrorBuzzer();
        return { success: false, error: "PIN baru harus terdiri dari 6 digit angka numerik!" };
      }

      try {
        localStorage.setItem(PIN_STORAGE_KEY, cleanNew);
        setStoredPin(cleanNew);
        setHasCustomPin(true);
        playSuccessChime();
        return { success: true };
      } catch {
        return { success: false, error: "Gagal menyimpan PIN baru ke browser." };
      }
    },
    [storedPin]
  );

  const resetPinToDefault = useCallback(() => {
    try {
      localStorage.removeItem(PIN_STORAGE_KEY);
      setStoredPin(DEFAULT_PIN);
      setHasCustomPin(false);
      setFailedAttempts(0);
      setLockoutRemaining(0);
      playSuccessChime();
    } catch {}
  }, []);

  return (
    <AdminPinContext.Provider
      value={{
        isUnlocked,
        isLoading,
        verifyPin,
        changePin,
        lockDashboard,
        resetPinToDefault,
        failedAttempts,
        lockoutRemaining,
        hasCustomPin,
      }}
    >
      {children}
    </AdminPinContext.Provider>
  );
}

export function useAdminPin() {
  return useContext(AdminPinContext);
}
