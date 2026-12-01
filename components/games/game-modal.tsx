"use client";

import { X } from "lucide-react";
import React from "react";

interface GameModalProps {
  open: boolean;
  onClose: () => void;
  /** reminder = BetPulse brand colours · info = 999r-style dark table shell */
  variant: "reminder" | "info";
  title?: string;
  children: React.ReactNode;
}

/**
 * Renders as `absolute inset-0` so it must be placed inside a positioned
 * ancestor (the scaled <main> on mobile, or a relative <main> on desktop).
 * Both layouts in GamesWrapper satisfy this requirement.
 */
export function GameModal({ open, onClose, variant, title, children }: GameModalProps) {
  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(10,6,24,0.82)", backdropFilter: "blur(6px)" }}
    >
      {variant === "reminder" ? (
        /* ── BetPulse brand reminder card ── */
        <div className="relative w-full max-w-[400px] overflow-hidden rounded-[22px] border-2 border-bp-magenta p-5 pb-4 text-center shadow-[var(--glow-magenta-md)]"
          style={{ background: "linear-gradient(180deg, #1d1040 0%, #0a0618 100%)", maxHeight: "calc(100dvh - 32px)" }}>
          <div className="absolute inset-x-0 top-0 h-3"
            style={{ background: "radial-gradient(circle, rgb(var(--color-accent-amber)) 0 3px, transparent 3.5px)", backgroundSize: "16px 12px", filter: "drop-shadow(0 0 3px rgba(255,200,61,0.9))" }} />
          <div className="overflow-y-auto" style={{ maxHeight: "calc(100dvh - 32px)" }}>
            {title && (
              <h3 className="mb-4 font-display text-[24px] leading-none text-bp-text">
                {title}
              </h3>
            )}
            {children}
          </div>
        </div>
      ) : (
        /* ── BetPulse-themed info card ── */
        <div className="w-full max-w-[660px] overflow-hidden rounded-2xl border border-white/[0.08] bg-bp-mid shadow-[0_24px_64px_rgba(0,0,0,0.88)]">
          {title && (
            <div
              className="px-4 py-3.5"
              style={{ background: "linear-gradient(180deg, #f2a83e 0%, #c97e08 100%)" }}
            >
              <h3 className="text-center text-[15px] font-black tracking-wide text-[#1b1305]">{title}</h3>
            </div>
          )}

          <div className="overflow-y-auto" style={{ maxHeight: "80vh" }}>
            {children}
          </div>

          <div className="flex justify-center border-t border-white/[0.06] bg-bp-mid py-3">
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-bp-accent/30 text-bp-accent transition-colors hover:border-bp-accent hover:bg-bp-accent/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
