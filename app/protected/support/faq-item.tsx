"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { NeonRoundBadge } from "@/components/ui/neon-strip";

export function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`overflow-hidden rounded-2xl border bg-gradient-to-r from-bp-raised to-bp-panel transition-[border-color,box-shadow] motion-reduce:transition-none ${open ? "border-bp-magenta/60 [box-shadow:0_0_12px_rgb(var(--color-accent-magenta)/0.18)]" : "border-bp-magenta/30"}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-14 w-full items-center gap-3 px-3.5 py-3 text-left font-sans transition-colors hover:bg-bp-magenta/[0.05] active:bg-bp-magenta/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-magenta"
      >
        <NeonRoundBadge className="h-8 w-8">
          <span className="font-display text-[14px] text-bp-accent" aria-hidden="true">Q</span>
        </NeonRoundBadge>
        <p className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-bp-text">{q}</p>
        <ChevronRight
          className={`h-4 w-4 shrink-0 transition-[color,transform] duration-200 motion-reduce:transition-none motion-reduce:transform-none ${open ? "rotate-90 text-bp-accent" : "text-bp-muted"}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="mx-3.5 border-t-2 border-dashed border-bp-text/20 pb-3.5 pt-3">
          <p className="font-sans text-[14px] font-medium leading-[1.6] text-bp-text/85">{a}</p>
        </div>
      )}
    </div>
  );
}
