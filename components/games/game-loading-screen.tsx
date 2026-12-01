"use client";

import { CARD_ART } from "@/components/protected/game-card-art";
import { MarqueeBulbStrip } from "@/components/ui/neon-strip";
import type { GameSlug } from "@/lib/games-catalogue";
import { useEffect, useState } from "react";

type GameLoadingConfig = {
  accent: string;
  name: string;
  tagline: string;
  loadingLabel: string;
};

const GAME_CONFIG: Record<GameSlug, GameLoadingConfig> = {
  "dice-3d": {
    accent: "#a78bfa",
    name: "Dice 3D",
    tagline: "Predict the roll. Win up to 9,900×.",
    loadingLabel: "Polishing the dice",
  },
  skyrise: {
    accent: "#ff2e88",
    name: "Aviator",
    tagline: "Cash out before it crashes.",
    loadingLabel: "Clearing the runway",
  },
  coinflip: {
    accent: "#ffc83d",
    name: "Coin Flip",
    tagline: "Heads or tails — pure chance.",
    loadingLabel: "Calling the toss",
  },
  "hi-lo": {
    accent: "#2dd4bf",
    name: "Hi-Lo",
    tagline: "Higher or lower — read the deck.",
    loadingLabel: "Shuffling the deck",
  },
  mines: {
    accent: "#5eead4",
    name: "Mines",
    tagline: "One wrong step ends it all.",
    loadingLabel: "Arming the grid",
  },
  limbo: {
    accent: "#f29a0b",
    name: "Limbo",
    tagline: "Set a target. Let it fly.",
    loadingLabel: "Calibrating the odds",
  },
  "dragon-tower": {
    accent: "#f97316",
    name: "Dragon Tower",
    tagline: "Climb high. Dodge the dragons.",
    loadingLabel: "Waking the tower",
  },
  "andar-bahar": {
    accent: "#10b981",
    name: "Andar Bahar",
    tagline: "Pick a side. Andar or Bahar.",
    loadingLabel: "Dealing both sides",
  },
  plinko: {
    accent: "#a78bfa",
    name: "Plinko",
    tagline: "Drop the ball. Ride the multiplier.",
    loadingLabel: "Aligning the pegs",
  },
  keno: {
    accent: "#8b5cf6",
    name: "Keno",
    tagline: "Pick your numbers. Match the draw.",
    loadingLabel: "Spinning the draw",
  },
  "dragon-tiger": {
    accent: "#f5b60a",
    name: "Dragon vs Tiger",
    tagline: "One card each. Higher wins.",
    loadingLabel: "Opening the arena",
  },
  "teen-patti": {
    accent: "#d4a02c",
    name: "Teen Patti",
    tagline: "Two hands. Best three cards win.",
    loadingLabel: "Dealing the hands",
  },
};

function ProgressBar({ progress, accent }: { progress: number; accent: string }) {
  return (
    <div
      className="relative h-2 w-full overflow-hidden rounded-full border border-bp-text/10 bg-bp-bg"
      role="progressbar"
      aria-label="Loading game"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none"
        style={{
          width: `${progress}%`,
          background: `linear-gradient(90deg, #ff2e88 0%, ${accent} 58%, #ffc83d 100%)`,
          boxShadow: `0 0 14px ${accent}aa`,
        }}
      />
    </div>
  );
}

export function GameLoadingScreen({
  gameId,
  progress = 0,
}: {
  gameId: string;
  progress?: number;
}) {
  const [visible, setVisible] = useState(true);
  const slug: GameSlug = gameId in GAME_CONFIG ? gameId as GameSlug : "dice-3d";
  const cfg = GAME_CONFIG[slug];
  const GameArt = CARD_ART[slug];

  useEffect(() => {
    if (progress >= 100) {
      const t = setTimeout(() => setVisible(false), 200);
      return () => clearTimeout(t);
    }
  }, [progress]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-bp-bg text-bp-text"
      style={{
        opacity: progress >= 100 ? 0 : 1,
        transition: "opacity 350ms ease-out",
        pointerEvents: progress >= 100 ? "none" : "auto",
      }}
    >
      <div
        className="pointer-events-none fixed inset-0 opacity-50"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 34%, ${cfg.accent}28, transparent 34%), radial-gradient(circle at 18% 82%, rgba(255,46,136,.16), transparent 32%), radial-gradient(circle at 88% 14%, rgba(255,200,61,.12), transparent 28%)`,
        }}
      />
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.08]"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.18) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage: "linear-gradient(to bottom, black, transparent 78%)",
        }}
      />

      <div className="relative flex min-h-full items-center justify-center px-4 py-[max(24px,env(safe-area-inset-top))]">
        <main className="w-full max-w-[430px]" aria-live="polite">
          <header className="mb-4 flex items-end justify-between gap-4 px-1">
            <p className="brand-wordmark text-[22px]">SUPP<span>12</span></p>
            <div className="text-right">
              <p className="font-sans text-[9px] font-bold uppercase tracking-[0.24em] text-bp-muted">The Neon Edge</p>
              <p className="mt-1 flex items-center justify-end gap-1.5 font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-bp-win">
                <span className="neon-live-dot h-1.5 w-1.5 rounded-full" /> Game floor live
              </p>
            </div>
          </header>

          <section
            className="relative overflow-hidden rounded-[24px] border-2 border-bp-magenta bg-bp-panel [box-shadow:0_0_28px_rgb(var(--color-accent-magenta)/0.28)]"
            style={{ boxShadow: `0 0 30px ${cfg.accent}24, 0 0 20px rgb(var(--color-accent-magenta) / .22)` }}
          >
            <MarqueeBulbStrip className="absolute inset-x-0 top-1 z-30" />

            <div className="relative h-[clamp(220px,42vh,340px)] overflow-hidden bg-bp-raised">
              <GameArt />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bp-panel to-transparent" />
              <div className="absolute left-4 top-6 rounded-md border border-bp-text/15 bg-bp-bg/80 px-2.5 py-1 font-sans text-[9px] font-bold uppercase tracking-[0.16em] text-bp-text backdrop-blur-sm">
                Original game · 12/12
              </div>
            </div>

            <MarqueeBulbStrip className="relative z-20" />

            <div className="bg-[linear-gradient(145deg,rgb(var(--color-panel-raised)),rgb(var(--color-panel)))] px-5 pb-5 pt-4">
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: cfg.accent }}>
                {cfg.loadingLabel}
              </p>
              <div className="mt-2 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="truncate font-display text-[28px] uppercase leading-none text-bp-text [text-shadow:0_0_9px_rgb(var(--color-accent-magenta)/0.45)]">
                    {cfg.name}
                  </h1>
                  <p className="mt-2 truncate font-sans text-[12px] font-semibold text-bp-muted">{cfg.tagline}</p>
                </div>
                <p className="neon-payout shrink-0 font-numeric text-[32px] font-extrabold leading-none tabular-nums">
                  {progress < 100 ? `${progress}%` : "GO"}
                </p>
              </div>

              <div className="mt-5">
                <ProgressBar progress={progress} accent={cfg.accent} />
                <div className="mt-2 flex items-center justify-between font-sans text-[9px] font-bold uppercase tracking-[0.16em] text-bp-muted">
                  <span>Provably fair</span>
                  <span>{progress < 100 ? "Preparing table" : "Ready to play"}</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

// ─── useGameLoader ────────────────────────────────────────────────────────────
// Simulates fast load to 85%, stalls until `ready` fires, then completes.
// Wire `ready` to your Three.js scene's onLoad/onReady callback.

export function useGameLoader(ready: boolean = false): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let current = 0;
    let raf: ReturnType<typeof setTimeout>;

    const tick = () => {
      const ceiling = ready ? 100 : 85;
      // Speed curve: fast early, slow near the ceiling
      const speed =
        current < 30 ? 5 :
        current < 60 ? 3 :
        current < 80 ? 1.5 :
        current < 85 ? 0.8 :
        ready ? 2 : 0;       // stall here until ready

      if (speed > 0) {
        current = Math.min(current + speed, ceiling);
        setProgress(Math.round(current));
      }

      if (current < ceiling) {
        raf = setTimeout(tick, 50);
      }
    };

    raf = setTimeout(tick, 80);
    return () => clearTimeout(raf);
  }, [ready]);

  return progress;
}
