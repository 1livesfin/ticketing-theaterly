"use client";

import React from "react";
import { SeatData } from "@/lib/db-store";
import { Star, Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface SeatProps {
  seat: SeatData;
  isSelected: boolean;
  currentUserId?: string;
  onToggle: (seat: SeatData) => void;
}

export function Seat({ seat, isSelected, currentUserId, onToggle }: SeatProps) {
  const isSold = seat.status === "SOLD";
  const isHeldByOther = seat.status === "HELD" && !isSelected && (!currentUserId || seat.heldBy !== currentUserId);
  const isHeldByMe = isSelected || (seat.status === "HELD" && !!currentUserId && seat.heldBy === currentUserId);
  const isAvailable = seat.status === "AVAILABLE";
  const isVip = seat.type === "VIP";

  const isClickable = !isSold && !isHeldByOther;

  const handleClick = () => {
    if (isClickable) {
      onToggle(seat);
    }
  };

  let tooltipText = `${seat.seatNumber} - ${seat.type} (Rp ${seat.price.toLocaleString("id-ID")})`;
  if (isSold) {
    tooltipText = `${seat.seatNumber} - Terjual (Sudah Dipesan)`;
  } else if (isHeldByOther) {
    tooltipText = `${seat.seatNumber} - Sedang Dipilih Oleh ${seat.heldByName || "Penonton Lain"} (Terkunci)`;
  } else if (isSelected || isHeldByMe) {
    tooltipText = `${seat.seatNumber} - Terpilih Oleh Anda (Klik untuk membatalkan)`;
  }

  return (
    <button
      type="button"
      disabled={!isClickable}
      onClick={handleClick}
      title={tooltipText}
      aria-label={tooltipText}
      className={cn(
        "relative w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center font-bold text-xs transition-all duration-200 select-none shadow-sm",
        
        // Available regular
        isAvailable && !isSelected && !isVip && "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-red-500 hover:scale-105 active:scale-95",
        
        // Available VIP
        isAvailable && !isSelected && isVip && "bg-amber-500/10 text-amber-500 border-2 border-amber-500/60 hover:bg-amber-500/20 hover:scale-105 active:scale-95 shadow-amber-500/10",
        
        // Selected by current user
        (isSelected || isHeldByMe) && "bg-red-600 text-white border-2 border-red-400 scale-105 shadow-lg shadow-red-600/50 ring-2 ring-red-400/50 z-10",

        // Sold out
        isSold && "bg-slate-200/80 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 border border-slate-300/80 dark:border-slate-800 cursor-not-allowed opacity-60",
        
        // Held / locked by other user (LIVE REAL-TIME LOCK)
        isHeldByOther && "bg-amber-500/15 dark:bg-amber-950/40 border-2 border-amber-500/70 text-amber-600 dark:text-amber-400 cursor-not-allowed opacity-90 shadow-sm ring-1 ring-amber-500/40"
      )}
    >
      {isSelected || isHeldByMe ? (
        <Check className="w-4 h-4 text-white stroke-[3]" />
      ) : isSold ? (
        <span className="text-[10px] text-slate-400 font-bold">✕</span>
      ) : isHeldByOther ? (
        <div className="flex flex-col items-center leading-none">
          <Lock className="w-3 h-3 text-amber-500 animate-pulse mb-0.5" />
          <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400">{seat.seatNumber}</span>
        </div>
      ) : isVip ? (
        <div className="flex flex-col items-center leading-none">
          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500 mb-0.5" />
          <span className="text-[10px]">{seat.seatNumber}</span>
        </div>
      ) : (
        <span className="text-[11px] font-semibold">{seat.seatNumber}</span>
      )}
    </button>
  );
}
