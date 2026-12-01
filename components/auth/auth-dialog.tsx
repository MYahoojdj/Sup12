"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Identifies the current view; changing it while open re-focuses the first field. */
  contentKey?: string;
}

/**
 * Responsive auth modal shell — hand-rolled to match the existing `BottomSheet`
 * (no extra dependency). Centered dialog on desktop (`sm:` and up), slide-up
 * bottom sheet on mobile. Handles Escape, backdrop click, body scroll-lock,
 * focus-in / focus-restore, and enter/exit transitions.
 *
 * The form's own <Card> provides the visual chrome; this only positions it,
 * dims the background, and floats a close button above the card.
 */
export function AuthDialog({ open, onClose, children, contentKey }: AuthDialogProps) {
  const [render, setRender] = useState(open);
  const [show, setShow] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);

  // Keep the latest content while open so the exit animation can still show it
  // for a frame after the parent clears the active view.
  const cached = useRef<React.ReactNode>(children);
  if (open) cached.current = children;

  // Mount/unmount with a transition window so both enter and exit animate.
  useEffect(() => {
    if (open) {
      setRender(true);
      const id = requestAnimationFrame(() => setShow(true));
      return () => cancelAnimationFrame(id);
    }
    setShow(false);
    const t = setTimeout(() => setRender(false), 300);
    return () => clearTimeout(t);
  }, [open]);

  // Escape to close + body scroll-lock while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  // Focus the first field whenever the modal opens or switches view; restore
  // focus to the original trigger only when it closes.
  useEffect(() => {
    if (open) {
      if (!wasOpen.current) {
        lastFocused.current = document.activeElement as HTMLElement | null;
        wasOpen.current = true;
      }
      const id = requestAnimationFrame(() => {
        const panel = panelRef.current;
        const field =
          panel?.querySelector<HTMLElement>("input, textarea, select") ??
          panel?.querySelector<HTMLElement>("button");
        field?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      lastFocused.current?.focus?.();
    }
  }, [open, contentKey]);

  if (!render) return null;

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true">
      <div
        className={cn(
          "fixed inset-0 bg-bp-bg/80 backdrop-blur-[6px] transition-opacity duration-300 motion-reduce:transition-none",
          show ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
      />

      {/* Scroll container so tall forms (sign-up) never clip on short screens:
          centers when it fits, scrolls when it doesn't. */}
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <div className="flex w-full items-center justify-center">
          <div
            ref={panelRef}
            className={cn(
              "relative max-h-[calc(100dvh-32px)] w-full max-w-[420px] overflow-y-auto overscroll-contain rounded-[22px] transition-all duration-300 ease-out motion-reduce:transition-none",
              show
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-3 scale-95 opacity-0 motion-reduce:translate-y-0",
            )}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full border border-bp-magenta/40 bg-[#150c2b] text-white transition-colors hover:border-bp-magenta hover:bg-[rgba(255,46,136,.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-magenta"
            >
              <X className="h-5 w-5" />
            </button>

            {cached.current}
          </div>
        </div>
      </div>
    </div>
  );
}
