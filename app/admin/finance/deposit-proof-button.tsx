"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { CancelDepositButton, ForceCompleteDepositButton } from "../deposits/deposit-actions";

export type ProofDeposit = {
  id: string;
  username: string | null;
  display_name: string | null;
  amount: string;
  currency: string;
  status: string;
  proof_url: string | null;
  metadata: unknown;
  gateway: string | null;
};

type ProofBrowserValue = {
  records: ProofDeposit[];
  byId: Map<string, number>;
  openAt: (index: number) => void;
};

const ProofBrowserContext = createContext<ProofBrowserValue | null>(null);

function senderRefOf(metadata: unknown): string | null {
  if (metadata && typeof metadata === "object" && !Array.isArray(metadata)) {
    const ref = (metadata as Record<string, unknown>).sender_ref;
    if (typeof ref === "string" && ref.trim()) return ref;
  }
  return null;
}

function playerName(deposit: ProofDeposit) {
  return deposit.display_name || deposit.username || `Player ${deposit.id.slice(0, 8)}`;
}

export function DepositProofBrowser({ deposits, children }: { deposits: ProofDeposit[]; children: ReactNode }) {
  const records = useMemo(
    () => deposits.filter((deposit) => deposit.gateway !== "solidpay"),
    [deposits]
  );
  const byId = useMemo(
    () => new Map(records.map((deposit, index) => [deposit.id, index])),
    [records]
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : records[activeIndex];

  const close = useCallback(() => setActiveIndex(null), []);
  const previous = useCallback(() => {
    setActiveIndex((index) => index === null ? null : (index - 1 + records.length) % records.length);
  }, [records.length]);
  const next = useCallback(() => {
    setActiveIndex((index) => index === null ? null : (index + 1) % records.length);
  }, [records.length]);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft" && records.length > 1) previous();
      if (event.key === "ArrowRight" && records.length > 1) next();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, close, next, previous, records.length]);

  const senderRef = active ? senderRefOf(active.metadata) : null;

  return (
    <ProofBrowserContext.Provider value={{ records, byId, openAt: setActiveIndex }}>
      {children}

      {active && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
          onClick={close}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
              <div className="min-w-0">
                <div className="flex min-w-0 items-center gap-2">
                  <h3 className="truncate font-semibold tracking-tight">{playerName(active)}</h3>
                  {active.username && <span className="truncate text-xs text-muted-foreground">@{active.username}</span>}
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] capitalize text-muted-foreground">
                    {active.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  PKR {Number(active.amount).toLocaleString("en-PK")}
                  {senderRef ? ` · Sender ref: ${senderRef}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {active.status === "pending" && (
                  <>
                    <ForceCompleteDepositButton depositId={active.id} onComplete={close} />
                    <CancelDepositButton depositId={active.id} onComplete={close} />
                  </>
                )}
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close proof viewer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary transition-colors hover:bg-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div className="relative min-h-0 flex-1 overflow-auto bg-black/30 p-3 sm:p-4">
              {active.proof_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={active.proof_url}
                  alt={`Payment proof from ${playerName(active)}`}
                  className="mx-auto max-h-[72vh] w-auto max-w-full rounded-xl border border-border object-contain"
                />
              ) : (
                <div className="flex min-h-64 items-center justify-center text-sm text-muted-foreground">
                  No screenshot was attached to this deposit.
                </div>
              )}

              {records.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={previous}
                    aria-label="Previous payment proof"
                    className="fixed left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white shadow-lg transition-colors hover:bg-black sm:absolute sm:left-4"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next payment proof"
                    className="fixed right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white shadow-lg transition-colors hover:bg-black sm:absolute sm:right-4"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>

            <footer className="border-t border-border/70 px-4 py-2 text-center text-xs text-muted-foreground">
              {activeIndex + 1} of {records.length} · Use ← and → keys to browse
            </footer>
          </div>
        </div>
      )}
    </ProofBrowserContext.Provider>
  );
}

export function DepositProofThumbnail({ depositId }: { depositId: string }) {
  const browser = useContext(ProofBrowserContext);
  const index = browser?.byId.get(depositId);
  if (!browser || index === undefined) return null;
  const deposit = browser.records[index];

  return (
    <button
      type="button"
      onClick={() => browser.openAt(index)}
      aria-label="Open payment proof"
      title="Open payment proof"
      className="group relative flex h-11 w-14 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary transition-all hover:border-primary/60 hover:ring-2 hover:ring-primary/20"
    >
      {deposit.proof_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={deposit.proof_url} alt="" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
      ) : (
        <span className="px-1 text-[9px] text-muted-foreground">No proof</span>
      )}
    </button>
  );
}
