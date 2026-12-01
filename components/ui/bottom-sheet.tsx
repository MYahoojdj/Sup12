"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-[120] bg-bp-bg/80 backdrop-blur-[6px] transition-opacity duration-300 motion-reduce:transition-none",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      <div
        className={cn(
          "fixed bottom-0 left-1/2 z-[130] max-h-[92dvh] w-full max-w-[480px] -translate-x-1/2 overflow-hidden",
          "rounded-t-[24px] border-l-2 border-r-2 border-t-2 border-bp-magenta bg-[linear-gradient(180deg,rgb(var(--color-panel-raised)),rgb(var(--color-panel)))]",
          // "[box-shadow:0_-8px_28px_rgb(var(--color-accent-magenta)/0.24)]",
          "transition-transform duration-300 ease-out motion-reduce:transition-none",
          open ? "translate-y-0" : "translate-y-full"
        )}
      >
        {/* Drag handle */}
        <div className="flex justify-center pb-1 pt-3">
          <div className="h-1 w-10 rounded-full bg-bp-text/25" />
        </div>
        {/* Header */}
        <div className="flex min-h-14 items-center justify-between border-b border-bp-magenta/25 px-4 py-2">
          <h2 className="font-display text-[18px] uppercase leading-none text-bp-text">{title}</h2>
          <button
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-bp-magenta/40 bg-bp-raised text-bp-text transition-colors hover:border-bp-magenta hover:text-bp-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-magenta"
          >
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[calc(92dvh-76px)] overflow-y-auto overscroll-contain pb-[calc(env(safe-area-inset-bottom)+16px)]">
          {children}
        </div>
      </div>
    </>
  );
}
