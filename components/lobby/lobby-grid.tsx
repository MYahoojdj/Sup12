"use client";

import { useState } from "react";
import { FinanceDrawerTrigger } from "@/components/protected/finance-drawer-trigger";
import { BannerSlider } from "@/components/promotions/banner-slider";
import { LobbyPromotionToasts } from "@/components/promotions/lobby-promotion-toasts";
import { LobbyPromotionModals } from "@/components/promotions/promotion-modal-client";
import { type GameSlug, type RegistryGame } from "@/lib/games-catalogue";
import { MarqueeBulbStrip, NeonStatCell } from "@/components/ui/neon-strip";
import { GameCover } from "./game-icons";

type BannerPromos = React.ComponentProps<typeof BannerSlider>["promos"];
type ToastPromos = React.ComponentProps<typeof LobbyPromotionToasts>["toasts"];
type ModalPromos = React.ComponentProps<typeof LobbyPromotionModals>["modals"];
type Category = "ALL" | "CRASH" | "CARDS" | "INSTANT";

const CATEGORY_GAMES: Record<Exclude<Category, "ALL">, GameSlug[]> = {
  CRASH: ["skyrise", "limbo"],
  CARDS: ["hi-lo", "andar-bahar", "dragon-tiger", "teen-patti"],
  INSTANT: ["dice-3d", "coinflip", "mines", "dragon-tower", "plinko", "keno"],
};

function payoutFor(game: RegistryGame) {
  if (!game.payoutLabel) return { value: "RUN", label: "CASH OUT" };
  const isMax = /^up to\s+/i.test(game.payoutLabel);
  return {
    value: game.payoutLabel.replace(/^up to\s+/i, ""),
    label: isMax ? "MAX" : "PAYOUT",
  };
}

export function LobbyGrid({
  games,
  betCount,
  totalWagered,
  banner,
  toast,
  modal,
  onSelectGame,
}: {
  games: RegistryGame[];
  betCount: number;
  totalWagered: number;
  banner: BannerPromos;
  toast: ToastPromos;
  modal: ModalPromos;
  onSelectGame: (slug: GameSlug) => void;
}) {
  const [category, setCategory] = useState<Category>("ALL");
  const liveGames = games.filter((game) => game.status === "live");
  const featuredGame = liveGames.find((game) => game.featured) ?? liveGames[0];
  const listGames = liveGames.filter((game) => {
    return category === "ALL" || CATEGORY_GAMES[category].includes(game.slug);
  });
  const soonGames = games.filter((game) => game.status === "coming_soon" || game.status === "maintenance");
  const wagered = totalWagered >= 1_000_000
    ? `${(totalWagered / 1_000_000).toFixed(1)}M`
    : totalWagered >= 1_000
      ? `${(totalWagered / 1_000).toFixed(0)}K`
      : totalWagered.toLocaleString("en-PK");

  return (
    <main className="flex-1 space-y-[18px] px-4 pb-[calc(80px+env(safe-area-inset-bottom)+16px)] pt-4">
      {featuredGame && (
        <section
          className="relative overflow-hidden rounded-[20px] border-2 border-bp-magenta bg-bp-raised"
          style={{ boxShadow: "0 0 18px rgb(var(--color-accent-magenta) / 0.28)" }}
          aria-label={`Featured game: ${featuredGame.title}`}
        >
          <MarqueeBulbStrip className="absolute inset-x-0 top-0 z-20" />
          <div className="relative h-[198px] overflow-hidden bg-[radial-gradient(circle_at_76%_18%,rgb(var(--color-accent-magenta)/0.16),transparent_44%),linear-gradient(145deg,rgb(var(--color-panel-raised)),rgb(var(--color-panel)))] px-4 pb-3 pt-7">
            <div className="relative z-10 flex items-center gap-2">
              <span className="rounded-md bg-bp-accent px-2.5 py-1 font-sans text-[10px] font-bold tracking-[0.08em] text-bp-on-accent">FEATURED</span>
              <span className="flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-bp-win"><span className="neon-live-dot h-1.5 w-1.5 rounded-full" /> LIVE</span>
            </div>
            <div className="relative z-10 mt-2">
              <p className="neon-payout font-numeric text-[92px] font-extrabold leading-[0.82] tracking-[-0.04em] tabular-nums">2.85×</p>
              <p className="mt-3 font-sans text-[10px] font-bold tracking-[0.4em] text-bp-muted">FLYING</p>
            </div>
            <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[196px] w-full overflow-visible" viewBox="0 0 360 196" aria-hidden="true">
              <defs><filter id="hero-line-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
              <path d="M0 184 C92 181 162 158 226 119 C282 85 316 48 342 22" fill="none" stroke="rgb(var(--color-accent-magenta))" strokeWidth="4" vectorEffect="non-scaling-stroke" filter="url(#hero-line-glow)" />
              <path d="M327 24 L346 17 L342 37 Z" fill="rgb(var(--color-accent-amber))" style={{ filter: "drop-shadow(0 0 6px rgb(var(--color-accent-amber)))" }} />
            </svg>
          </div>
          <MarqueeBulbStrip className="relative z-20" />
          <div className="relative z-10 flex min-h-[78px] items-center justify-between gap-3 bg-bp-panel px-4 py-3">
            <div className="min-w-0">
              <h2 className="truncate font-display text-[16px] uppercase leading-none text-bp-text">{featuredGame.title}</h2>
              <p className="mt-2 truncate font-sans text-[12px] font-semibold text-bp-muted">{featuredGame.subtitle}</p>
            </div>
            <button type="button" 
            onClick={() => onSelectGame(featuredGame.slug)} 
            className="neon-primary min-h-11 shrink-0 rounded-xl px-6 font-sans text-[13px] 
            font-bold tracking-[0.08em] transition-transform hover:scale-[1.02] active:scale-[0.98] 
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 
            focus-visible:outline-bp-text">PLAY</button>
          </div>
        </section>
      )}

      {banner.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-bp-magenta/30 bg-bp-panel"><BannerSlider promos={banner} /></div>
      ) : (
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-bp-magenta/30 bg-bp-panel px-4 py-3" aria-label="Welcome bonus">
          <div className="min-w-0">
            <p className="font-sans text-[11px] font-bold tracking-[0.06em] text-bp-accent">100% FIRST DEPOSIT MATCH</p>
            <p className="mt-1 truncate text-[11px] font-semibold text-bp-muted">Deposit now and we&apos;ll double it instantly.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <FinanceDrawerTrigger action="withdraw" className="min-h-11 rounded-xl border border-bp-magenta/35 px-3 font-sans text-[12px] font-bold tracking-[0.06em] text-bp-text transition-colors hover:border-bp-magenta">Withdraw</FinanceDrawerTrigger>
            <FinanceDrawerTrigger action="deposit" className="neon-amber-primary min-h-11 rounded-xl px-3 font-sans text-[12px] font-bold tracking-[0.06em]">Deposit</FinanceDrawerTrigger>
          </div>
        </section>
      )}

      <section className="grid grid-cols-3 gap-2" aria-label="Live lobby statistics">
        <NeonStatCell label="Bets today" value={betCount.toLocaleString("en-PK")} />
        <NeonStatCell label="Wagered" value={`PKR ${wagered}`} />
        <NeonStatCell label="House edge" value="1%" />
      </section>

      {toast.length > 0 && <LobbyPromotionToasts toasts={toast} />}
      {modal.length > 0 && <LobbyPromotionModals modals={modal} />}

      <section className="space-y-3" aria-labelledby="strip-heading">
        <div className="flex items-end justify-between gap-3 pt-1">
          <h2 id="strip-heading" className="font-display text-[19px] text-bp-text [text-shadow:0_0_8px_rgb(var(--color-accent-magenta)/0.52)]">THE STRIP</h2>
          <p className="flex items-center gap-1.5 pb-0.5 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-bp-win"><span className="neon-live-dot h-1.5 w-1.5 rounded-full" /> {liveGames.length} games live</p>
        </div>
        <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Game categories">
          {(["ALL", "CRASH", "CARDS", "INSTANT"] as Category[]).map((item) => (
            <button key={item} type="button" role="tab" aria-selected={category === item} onClick={() => setCategory(item)} className={`min-h-11 rounded-full border-[1.5px] px-2 font-sans text-[13px] font-bold tracking-[0.1em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text ${category === item ? "border-bp-magenta bg-bp-magenta/20 text-bp-text" : "border-bp-text/20 bg-transparent text-bp-text hover:border-bp-text/40"}`}>{item}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {listGames.map((game) => <GameCard key={game.slug} game={game} onSelectGame={onSelectGame} />)}
          {listGames.length === 0 && <p className="col-span-2 rounded-2xl border border-bp-magenta/20 bg-bp-panel px-4 py-5 text-center text-sm font-semibold text-bp-muted">No other live games in this category yet.</p>}
        </div>
      </section>

      {soonGames.length > 0 && (
        <section className="space-y-2" aria-labelledby="unavailable-heading">
          <h2 id="unavailable-heading" className="font-display text-[13px] text-bp-muted">UNAVAILABLE</h2>
          {soonGames.map((game) => (
            <div key={game.slug} className="flex h-[90px] items-center gap-3 rounded-2xl border border-bp-text/10 bg-bp-panel px-3 opacity-60">
              <div className="h-[66px] w-[82px] shrink-0 overflow-hidden rounded-xl border border-bp-text/15 bg-bp-raised grayscale">
                <GameCover slug={game.slug} overrideSrc={game.cardImageUrl} className="h-full w-full object-cover object-center" />
              </div>
              <div className="min-w-0"><p className="truncate font-display text-[14px] uppercase text-bp-text">{game.title}</p><p className="mt-1 truncate font-sans text-[12px] font-semibold text-bp-muted">{game.status === "maintenance" ? "Temporarily unavailable" : game.subtitle}</p></div>
            </div>
          ))}
        </section>
      )}

      <footer>
        <MarqueeBulbStrip />
        <div className="flex items-center justify-between gap-4 py-4"><p className="brand-wordmark text-[15px]">SUPP<span>12</span></p><p className="text-right text-[10px] font-semibold text-bp-muted">18+ only. Play responsibly. Terms apply.</p></div>
      </footer>
    </main>
  );
}

function GameCard({ game, onSelectGame }: { game: RegistryGame; onSelectGame: (slug: GameSlug) => void }) {
  const payout = payoutFor(game);
  const isNew = game.badge === "NEW";
  return (
    <button type="button" onClick={() => onSelectGame(game.slug)} className="group relative flex min-h-[244px] w-full flex-col overflow-hidden rounded-[18px] border border-bp-magenta/35 bg-bp-panel text-left font-sans transition-[border-color,box-shadow,transform] hover:border-bp-magenta hover:[box-shadow:0_0_16px_rgb(var(--color-accent-magenta)/0.2)] active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text motion-reduce:transform-none motion-reduce:transition-none">
      <span className="relative block h-[152px] w-full shrink-0 sm:h-[176px] overflow-hidden border-b border-bp-magenta/25 bg-bp-raised">
        <GameCover slug={game.slug} overrideSrc={game.cardImageUrl} presentation="cover" className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_70%,rgb(var(--color-panel)/0.35)_100%)]" aria-hidden="true" />
        <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full border border-bp-magenta/30 bg-bp-bg/85 px-2 py-1 backdrop-blur-sm">
          {isNew ? <span className="font-sans text-[9px] font-bold uppercase tracking-[0.12em] text-bp-accent">NEW</span> : <><span className="neon-live-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" /><span className="font-sans text-[9px] font-bold uppercase tracking-[0.12em] text-bp-text">LIVE</span></>}
        </span>
      </span>
      <span className="flex min-h-0 flex-1 flex-col p-3">
        <span className="truncate font-display text-[14px] uppercase leading-tight text-bp-text">{game.title}</span>
        <span className="mt-1 line-clamp-2 min-h-[30px] font-sans text-[11px] font-semibold leading-[1.35] text-bp-muted">{game.subtitle}</span>
        <span className="mt-auto flex items-end justify-between gap-2 pt-2">
          <span className="font-sans text-[9px] font-bold uppercase tracking-[0.14em] text-bp-muted">{payout.label}</span>
          <span className="neon-payout truncate text-right font-numeric text-[24px] font-extrabold leading-none tabular-nums">{payout.value}</span>
        </span>
      </span>
    </button>
  );
}
