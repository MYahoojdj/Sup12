"use client";

import { useFinanceDrawer } from "@/components/protected/finance-drawer-provider";

export function HeaderWallet() {
  const { openFinance, balance, currency } = useFinanceDrawer();

  return (
    <div className="flex items-center gap-1.5">
      {/* Balance chip */}
      <button
        type="button"
        onClick={() => openFinance("menu")}
        className="flex min-h-11 items-center gap-1.5 rounded-xl border border-bp-magenta/25 bg-bp-panel px-2.5 transition-colors hover:border-bp-magenta/60"
      >
        <span className="text-[9px] font-bold uppercase tracking-widest text-bp-muted">
          {currency}
        </span>
        {balance !== null ? (
          <span className="font-numeric text-[19px] font-extrabold tabular-nums text-bp-text">
            {balance.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        ) : (
          <span className="inline-block h-3 w-14 animate-pulse rounded-full bg-white/10" />
        )}
      </button>

      {/* Deposit CTA */}
      <button
        type="button"
        onClick={() => openFinance("deposit")}
        className="neon-amber-primary min-h-11 rounded-xl px-3 font-sans text-[10px] font-bold tracking-[0.08em] transition-transform hover:scale-[1.02]"
      >
        Deposit
      </button>
    </div>
  );
}
