import Link from "next/link";
import { ProtectedFinanceProvider } from "@/components/protected/finance-drawer-provider";
import { AmberPill, MarqueeBulbStrip, NeonRoundBadge, PageSign } from "@/components/ui/neon-strip";
// import { FinanceDrawerTrigger } from "@/components/protected/finance-drawer-trigger";

const promos = [
  {
    tag: "Welcome Boost",
    title: "100% first deposit bonus",
    value: "Up to PKR 10,000",
    detail: "Fund your account for the first time and get an instant top-up to start stronger.",
    tone: "from-red-600/30 via-red-500/10 to-amber-400/15",
  },
  {
    tag: "Weekend Heat",
    title: "Reload on Friday night",
    value: "25% extra balance",
    detail: "Eligible reload players receive an extra boost during high-traffic weekend sessions.",
    tone: "from-amber-400/20 via-orange-400/10 to-red-600/20",
  },
  {
    tag: "VIP Lane",
    title: "Private cashback tiers",
    value: "Up to 12% weekly",
    detail: "High-volume players unlock a more generous cashback ladder and faster support handling.",
    tone: "from-zinc-200/10 via-amber-500/10 to-yellow-200/10",
  },
];

const tiers = [
  { name: "Gold", perk: "Priority promo access", target: "Casual grinders" },
  { name: "Platinum", perk: "Bigger weekly cashback", target: "Consistent players" },
  { name: "Diamond", perk: "VIP gifts and tailored boosts", target: "Top-volume accounts" },
];

export default function OffersPage() {
  return (
    <ProtectedFinanceProvider>
      <main className="min-h-[100dvh] bg-bp-bg font-sans text-bp-text">
        <div className="mx-auto flex w-full max-w-[480px] flex-col gap-[18px] px-4 pt-[max(16px,env(safe-area-inset-top))]">
          <PageSign
            eyebrow="PROMOTIONS"
            title="HOT REWARDS"
            subtitle="Deposit boosts, reloads and referral rewards for supp12 players. Terms apply."
            actions={(
              <Link
                href="/protected/invite"
                className="neon-amber-primary inline-flex min-h-11 items-center rounded-xl px-4 font-sans text-[13px] font-bold tracking-[0.06em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text"
              >
                Invite friends
              </Link>
            )}
          />

          <section className="grid gap-3" aria-label="Available promotions">
            {promos.map((promo, index) => (
              <article
                key={promo.title}
                className={`relative flex min-h-[164px] overflow-hidden rounded-[18px] border bg-gradient-to-r from-bp-raised to-bp-panel ${index === 0 ? "border-bp-magenta/70 [box-shadow:0_0_16px_rgb(var(--color-accent-magenta)/0.24)]" : "border-bp-magenta/30"}`}
              >
                {index === 0 && <MarqueeBulbStrip className="absolute inset-x-0 top-0 z-10" />}
                <div className={`min-w-0 flex-1 p-4 ${index === 0 ? "pt-7" : ""}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <AmberPill className="text-[11px]">{promo.tag}</AmberPill>
                    {index === 0 && <AmberPill className="text-[9px]">HOT</AmberPill>}
                  </div>
                  <h2 className="mt-3 line-clamp-2 font-display text-[17px] leading-snug text-bp-text">{promo.title}</h2>
                  <p className="mt-2 font-sans text-[14px] font-medium leading-relaxed text-bp-muted">{promo.detail}</p>
                </div>

                <div className={`relative flex w-[116px] shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-bp-text/20 px-3 py-4 text-center ${index === 0 ? "pt-7" : ""}`}>
                  <span className="absolute -left-[7px] -top-[7px] h-3.5 w-3.5 rounded-full bg-bp-bg" aria-hidden="true" />
                  <span className="absolute -bottom-[7px] -left-[7px] h-3.5 w-3.5 rounded-full bg-bp-bg" aria-hidden="true" />
                  <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-bp-muted">VALUE</p>
                  <p className="neon-payout mt-2 line-clamp-2 max-w-full font-numeric text-[26px] font-extrabold leading-[1.05] tabular-nums [overflow-wrap:anywhere] [text-wrap:balance]">{promo.value}</p>
                </div>
              </article>
            ))}
          </section>

          <section className="rounded-[18px] border border-bp-magenta/30 bg-gradient-to-r from-bp-raised to-bp-panel p-4">
            <div className="flex items-center gap-2">
              <span className="h-px w-4 bg-bp-magenta" aria-hidden="true" />
              <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-bp-muted">VIP tiers</h2>
            </div>
            <div className="mt-4 grid gap-3">
              {tiers.map((tier, index) => (
                <div key={tier.name} className="flex items-center justify-between gap-3 rounded-2xl border border-bp-magenta/25 bg-bp-panel p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <NeonRoundBadge className="h-11 w-11 font-numeric text-[16px] font-extrabold tabular-nums">0{index + 1}</NeonRoundBadge>
                    <div className="min-w-0">
                      <p className="font-display text-[14px] text-bp-text">{tier.name}</p>
                      <p className="mt-1 truncate text-sm font-medium text-bp-muted">{tier.target}</p>
                    </div>
                  </div>
                  <p className="max-w-[9rem] text-right text-sm font-semibold leading-snug text-bp-accent">{tier.perk}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[18px] border border-bp-magenta/30 bg-gradient-to-r from-bp-raised to-bp-panel p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-bp-muted">Promo terms</p>
                <h2 className="mt-2 font-display text-[17px] text-bp-text">Before you claim</h2>
              </div>
              <AmberPill>Updated</AmberPill>
            </div>
            <div className="mt-4 grid gap-3 font-sans text-sm font-medium leading-relaxed text-bp-muted">
              <div className="rounded-2xl border border-bp-magenta/20 bg-bp-panel p-4">Bonuses may have wagering or game eligibility requirements before withdrawal.</div>
              <div className="rounded-2xl border border-bp-magenta/20 bg-bp-panel p-4">Promotions can vary by account history, deposit method, and abuse checks.</div>
              <div className="rounded-2xl border border-bp-magenta/20 bg-bp-panel p-4">VIP qualification is reviewed automatically using activity and risk rules.</div>
            </div>
          </section>
        </div>
      </main>
    </ProtectedFinanceProvider>
  );
}
