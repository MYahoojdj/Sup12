"use client";

import { MarqueeBulbStrip } from "@/components/ui/neon-strip";
import { useMemo } from "react";

// Shared look for the round monitor: SUPP12's neon floor crossed with a live
// signal terminal. The data behavior stays in viewer.tsx; this file is visual.

export const ACCENT_GRADIENT = "linear-gradient(90deg, #ff2e88 0%, #b65cff 48%, #35ffb0 100%)";
export const MINT = "#35ffb0";

const RAIN_COLUMNS = 18;
const DIGITS_PER_COLUMN = 60;

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Falling 0/1 columns. Seeded rather than Math.random() because this renders on
 * the server too — random digits would differ between the server HTML and the
 * first client render and trip a hydration mismatch.
 */
export function BinaryRain() {
  const columns = useMemo(
    () =>
      Array.from({ length: RAIN_COLUMNS }, (_, i) => {
        const rnd = mulberry32(i * 9176 + 17);
        const digits = Array.from({ length: DIGITS_PER_COLUMN }, () =>
          rnd() < 0.5 ? "0" : "1",
        );
        return {
          i,
          left: (i / RAIN_COLUMNS) * 100 + rnd() * 2,
          duration: 14 + rnd() * 16,
          delay: -rnd() * 20,
          opacity: 0.05 + rnd() * 0.09,
          // Doubled so translating by exactly half the strip loops seamlessly.
          text: [...digits, ...digits],
        };
      }),
    [],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {columns.map((c) => (
        <div
          key={c.i}
          className="sig-rain absolute top-0 select-none font-mono text-[12px] leading-[1.7]"
          style={{
            left: `${c.left}%`,
            opacity: c.opacity,
            color: c.i % 3 === 0 ? "#ff2e88" : "#35ffb0",
            animation: `sig-fall ${c.duration}s linear ${c.delay}s infinite`,
          }}
        >
          {c.text.map((d, i) => (
            <div key={i}>{d}</div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The page background + keyframes. Rendered once per screen. */
export function SignalBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(900px 620px at 14% -8%, rgba(255,46,136,0.20) 0%, transparent 58%)," +
            "radial-gradient(780px 560px at 92% 108%, rgba(65,255,195,0.16) 0%, transparent 62%)," +
            "radial-gradient(600px 420px at 78% 12%, rgba(255,200,61,0.08) 0%, transparent 60%)," +
            "linear-gradient(180deg, #070312 0%, #0b0618 48%, #080413 100%)",
        }}
      />
      <svg aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 h-[58vh] w-full opacity-30" viewBox="0 0 1200 600" preserveAspectRatio="none">
        <defs>
          <linearGradient id="sig-curve" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#ff2e88" stopOpacity="0" />
            <stop offset="0.45" stopColor="#ff2e88" />
            <stop offset="1" stopColor="#ffc83d" />
          </linearGradient>
        </defs>
        <path d="M-20 560 C310 555 660 478 980 110" fill="none" stroke="url(#sig-curve)" strokeWidth="4" />
        <path d="M968 116 L1001 84 L991 132 Z" fill="#ffc83d" />
      </svg>
      <BinaryRain />
      <style>{`
        @keyframes sig-fall { from { transform: translateY(-50%) } to { transform: translateY(0) } }
        @keyframes sig-pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.25 } }
        @keyframes sig-idle { 0%,100% { opacity: 0.55 } 50% { opacity: 1 } }
        @keyframes sig-spin { to { transform: rotate(360deg) } }
        @keyframes sig-sweep {
          0% { transform: translateX(-100%); opacity: 0 }
          35% { opacity: 1 }
          65% { opacity: 1 }
          100% { transform: translateX(100%); opacity: 0 }
        }
        @media (prefers-reduced-motion: reduce) {
          .sig-rain { animation: none !important }
        }
      `}</style>
    </>
  );
}

/** The frosted panel everything sits inside. */
export function SignalCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[26px] border-2 border-bp-magenta bg-bp-panel/90 shadow-[0_24px_80px_rgba(0,0,0,0.58),0_0_30px_rgba(255,46,136,0.16)] backdrop-blur-xl">
      <MarqueeBulbStrip className="absolute inset-x-0 top-1 z-20" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_8%,rgba(255,200,61,.09),transparent_28%),linear-gradient(145deg,rgba(255,46,136,.055),transparent_45%)]" />
      <div className="relative p-5 pt-9 sm:p-7 sm:pt-10">{children}</div>
    </div>
  );
}

/** One of the 2×2 info tiles, with the mint→cyan cap along its top edge. */
export function SignalTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-bp-magenta/20 bg-bp-bg/35 px-3.5 pb-3 pt-3.5">
      <span
        className="absolute inset-x-3 top-0 h-[2px] rounded-full"
        style={{ background: ACCENT_GRADIENT }}
      />
      <div className="font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-bp-muted">{label}</div>
      <div
        className={`mt-2 truncate font-mono text-[14px] font-bold ${accent ? "text-[#35ffb0]" : "text-bp-text/75"}`}
      >
        {value}
      </div>
    </div>
  );
}
