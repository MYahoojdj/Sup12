"use client";

import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { PaymentMethodLogo } from "@/components/payment-method-logo";
import { useToast } from "@/components/ui/toast-provider";
import { useRouter } from "next/navigation";
import { Check, Lock, ShieldCheck, Wallet } from "lucide-react";
import { playClick } from "@/lib/sound";
import {
  trackWithdrawal,
  withdrawalSentToast,
  withdrawalSubmittedToast,
} from "@/lib/withdrawal-tracker";
import {
  MIN_WITHDRAWAL,
  MAX_WITHDRAWAL,
  WITHDRAW_MIN_TOTAL_DEPOSIT,
  fmtPkr,
} from "@/lib/finance-limits";

const SANDBOX = process.env.NEXT_PUBLIC_SANDBOX_MODE === "true";

const METHOD_META: Record<string, { label: string; placeholder: string }> = {
  jazzcash:    { label: "JazzCash",  placeholder: "03001234567" },
  easypaisa:   { label: "Easypaisa", placeholder: "03001234567" },
  crypto_usdt: { label: "USDT",      placeholder: "Wallet address" },
  crypto_eth:  { label: "ETH",       placeholder: "0x..." },
};
const inputCls = "neon-form-input";

type Step = "form" | "submitting";

/**
 * While the request is in flight the sheet walks through what the server is
 * doing — checking, reserving the amount, handing it on. Each stage is shown
 * for at least a beat so a fast response doesn't flash the screen.
 */
const STAGE_AT_MS = [0, 700, 1500];
const MIN_SUBMIT_MS = 1800;
const CONFIRM_BEAT_MS = 450;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface WithdrawSheetProps {
  open: boolean;
  onClose: () => void;
  balance: number;
  /** Lifetime deposits — withdrawals stay locked below WITHDRAW_MIN_TOTAL_DEPOSIT. */
  totalDeposited?: number;
  /** Optional: switch the drawer over to the deposit flow from the locked screen. */
  onDeposit?: () => void;
}

export function WithdrawSheet({ open, onClose, balance, totalDeposited = 0, onDeposit }: WithdrawSheetProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode]               = useState<"manual" | "auto" | null>(null);
  const [availableMethods, setAvailableMethods] = useState<{ gateway: string; logo: string | null }[]>([]);
  const [method, setMethod]           = useState("jazzcash");
  const [amount, setAmount]           = useState("");
  const [destination, setDestination] = useState("");
  const [accountName, setAccountName] = useState("");
  const [error, setError]             = useState<string | null>(null);
  const [step, setStep]               = useState<Step>("form");
  const [submitStage, setSubmitStage] = useState(0);
  // Bumped on every reset, so a request still in flight when the sheet is
  // closed can tell it no longer owns the screen.
  const attemptRef = useRef(0);

  // Whatever the server says can actually be paid out right now: the admin's
  // enabled accounts in manual mode, the gateway's supported wallets in auto.
  const visibleMethods = availableMethods.map((a) => ({
    id: a.gateway,
    label: METHOD_META[a.gateway]?.label ?? a.gateway,
    placeholder: METHOD_META[a.gateway]?.placeholder ?? "Account / address",
    logo: a.logo,
  }));

  const selectedMethod =
    visibleMethods.find((m) => m.id === method) ??
    visibleMethods[0] ?? { id: "", label: "your account", placeholder: "Account / address", logo: null };

  const eligible = totalDeposited >= WITHDRAW_MIN_TOTAL_DEPOSIT;
  const remainingToUnlock = Math.max(0, WITHDRAW_MIN_TOTAL_DEPOSIT - totalDeposited);

  // Load payment mode + available withdrawal methods whenever the sheet opens.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/withdrawals/methods", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setMode(data.mode === "auto" ? "auto" : "manual");
        setAvailableMethods(Array.isArray(data.methods) ? data.methods : []);
      } catch { /* ignore transient errors */ }
    })();
    return () => { cancelled = true; };
  }, [open]);

  // Keep the selected method valid once the available list resolves.
  useEffect(() => {
    if (mode === null) return;
    const ids = visibleMethods.map((m) => m.id);
    if (ids.length && !ids.includes(method)) setMethod(ids[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, availableMethods]);

  const announceSent = (sent: { amount: number; methodLabel: string }) => {
    const t = withdrawalSentToast(sent);
    toast(t.message, "success", { description: t.description, duration: 7000 });
  };

  const reset = () => {
    attemptRef.current += 1;
    setMethod("jazzcash");
    setAmount("");
    setDestination("");
    setAccountName("");
    setError(null);
    setStep("form");
    setSubmitStage(0);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async () => {
    if (!eligible) {
      setError(`Withdrawals unlock after PKR ${fmtPkr(WITHDRAW_MIN_TOTAL_DEPOSIT)} in total deposits.`);
      return;
    }
    const amt = Number(amount);
    if (!amt || amt < MIN_WITHDRAWAL) { setError(`Minimum withdrawal is PKR ${fmtPkr(MIN_WITHDRAWAL)}.`); return; }
    if (amt > MAX_WITHDRAWAL)         { setError(`Maximum withdrawal is PKR ${fmtPkr(MAX_WITHDRAWAL)}.`); return; }
    if (amt > balance)       { setError("Amount exceeds your available balance."); return; }
    if (!destination.trim()) { setError(`Enter your ${selectedMethod.label} account or address.`); return; }
    // The gateway rejects a payout without a payee name, so it is required
    // wherever the payout is dispatched automatically.
    if (mode === "auto" && !accountName.trim()) { setError("Enter the account holder's name."); return; }

    const attempt = ++attemptRef.current;
    const live = () => attemptRef.current === attempt;
    const sent = { amount: amt, methodLabel: selectedMethod.label };

    setError(null);
    setSubmitStage(0);
    setStep("submitting");
    const stageTimers = STAGE_AT_MS.slice(1).map((at, i) =>
      setTimeout(() => { if (live()) setSubmitStage(i + 1); }, at)
    );
    const minShown = wait(MIN_SUBMIT_MS);

    // Back to the form with the reason, unless the sheet was closed meanwhile.
    const fail = (message: string) => {
      if (!live()) return;
      setStep("form");
      setError(message);
    };

    // Tick every stage off before moving on, so the hand-off reads as finished.
    const finishStages = async () => {
      if (!live()) return false;
      setSubmitStage(STAGE_AT_MS.length);
      await wait(CONFIRM_BEAT_MS);
      return live();
    };

    try {
      const res  = await fetch("/api/withdrawals/initiate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          method,
          amount: amt,
          destination: destination.trim(),
          accountName: accountName.trim(),
        }),
      });
      const data = await res.json();
      await minShown;

      if (!res.ok) {
        fail(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      // Sandbox or instantly completed — the money is already out.
      if (data.sandbox || data.status === "completed") {
        router.refresh();
        if (await finishStages()) handleClose();
        announceSent(sent);
        return;
      }

      // Submitted and waiting to be paid out. There's nothing more for the
      // player to do here, so the sheet closes; the finance provider's watcher
      // posts the "sent" toast once it has actually been paid.
      trackWithdrawal({ id: data.withdrawalId, ...sent });
      if (await finishStages()) handleClose();
      const t = withdrawalSubmittedToast(sent);
      toast(t.message, "success", { description: t.description, duration: 6000 });

    } catch {
      await minShown;
      fail("Unable to reach payment service. Please check your connection and try again.");
    } finally {
      stageTimers.forEach(clearTimeout);
    }
  };

  const submitStages = [
    "Checking your details",
    `Reserving PKR ${fmtPkr(Number(amount) || 0)} from your balance`,
    mode === "auto" ? `Sending to ${selectedMethod.label}` : "Submitting your request",
  ];

  return (
    <BottomSheet open={open} onClose={handleClose} title="Withdraw">
      <div className="space-y-4 p-4 pb-4">

        {SANDBOX && mode === "auto" && step === "form" && eligible && (
          <div className="rounded-[10px] border border-bp-accent/25 bg-bp-accent/10 py-2 text-center text-[11px] font-semibold text-bp-accent">
            SANDBOX — withdrawals complete instantly
          </div>
        )}

        {/* ── LOCKED (deposit threshold not met) ────────── */}
        {step === "form" && !eligible && totalDeposited <= 0 && (
          <div className="space-y-4">
            <div className="py-4 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-bp-magenta bg-bp-panel [box-shadow:0_0_12px_rgb(var(--color-accent-magenta)/0.24)]">
                <Wallet className="h-7 w-7 text-bp-accent" />
              </div>
              <p className="font-display text-lg text-bp-text">Make your first deposit</p>
              <p className="font-sans text-sm font-medium text-bp-muted">
                Deposit an amount to start withdrawing your winnings.
              </p>
            </div>

            {onDeposit && (
              <button
                onClick={() => { playClick(); onDeposit(); }}
                className="neon-primary-button"
              >
                Deposit now
              </button>
            )}
          </div>
        )}

        {step === "form" && !eligible && totalDeposited > 0 && (
          <div className="space-y-4">
            <div className="py-2 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-bp-magenta bg-bp-panel [box-shadow:0_0_12px_rgb(var(--color-accent-magenta)/0.24)]">
                <Lock className="h-7 w-7 text-bp-accent" />
              </div>
              <p className="font-display text-lg text-bp-text">Withdrawals locked</p>
              <p className="font-sans text-sm font-medium text-bp-muted">
                You need <span className="font-bold text-bp-text">PKR {fmtPkr(WITHDRAW_MIN_TOTAL_DEPOSIT)}</span> in
                total deposits before you can withdraw.
              </p>
            </div>

            <div className="rounded-2xl border border-bp-magenta/30 bg-bp-panel p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="neon-form-label">Deposited so far</p>
                <p className="font-numeric text-[11px] font-bold text-bp-accent">
                  {fmtPkr(totalDeposited)} / {fmtPkr(WITHDRAW_MIN_TOTAL_DEPOSIT)}
                </p>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-bp-raised">
                <div
                  className="h-full rounded-full bg-bp-accent transition-all"
                  style={{ width: `${Math.min(100, (totalDeposited / WITHDRAW_MIN_TOTAL_DEPOSIT) * 100)}%` }}
                />
              </div>
              <p className="mt-2.5 text-[11px] text-bp-muted">
                Deposit PKR {fmtPkr(remainingToUnlock)} more to unlock withdrawals.
              </p>
            </div>

            <div className="rounded-2xl border border-bp-magenta/30 bg-bp-panel p-4">
              <p className="neon-form-label">Available balance</p>
              <p className="mt-1 font-numeric text-2xl font-black text-bp-accent">
                PKR {balance.toLocaleString()}
              </p>
            </div>

            {onDeposit && (
              <button
                onClick={() => { playClick(); onDeposit(); }}
                className="neon-primary-button"
              >
                Deposit now
              </button>
            )}
          </div>
        )}

        {/* ── FORM ──────────────────────────────────────── */}
        {step === "form" && eligible && (
          <>
            {/* Balance */}
            <div
              className="rounded-2xl border border-bp-magenta/30 bg-bp-panel p-4"
            >
              <p className="neon-form-label">Available balance</p>
              <p className="mt-1 font-numeric text-2xl font-black text-bp-accent">
                PKR {balance.toLocaleString()}
              </p>
            </div>

            {/* Method */}
            <div className="space-y-2.5">
              <p className="neon-form-label">Withdrawal method</p>
              {mode === null ? (
                <div className="grid grid-cols-2 gap-2 [&>:only-child]:col-span-2">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-[72px] animate-pulse rounded-2xl border border-bp-magenta/20 bg-bp-panel" />
                  ))}
                </div>
              ) : visibleMethods.length === 0 ? (
                <div className="rounded-xl border border-bp-magenta/30 bg-bp-panel py-6 text-center text-sm text-bp-muted">
                  No withdrawal methods are available right now.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 [&>:only-child]:col-span-2">
                  {visibleMethods.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { playClick(); setMethod(m.id); setDestination(""); }}
                      className={`neon-method-card flex items-center justify-center gap-2
                        ${method === m.id
                          ? "border-bp-magenta [box-shadow:0_0_14px_rgb(var(--color-accent-magenta)/0.22)]"
                          : ""
                        }`}
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-bp-magenta/25 bg-bp-mid">
                        <PaymentMethodLogo gateway={m.id} label={m.label} src={m.logo} size={24} />
                      </span>
                      {m.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <p className="neon-form-label">Amount (PKR)</p>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex w-14 items-center justify-center border-r border-bp-magenta/25 font-sans text-xs font-bold text-bp-muted">PKR</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`${fmtPkr(MIN_WITHDRAWAL)} – ${fmtPkr(MAX_WITHDRAWAL)}`}
                  className={`${inputCls} pl-16 font-numeric text-[20px] font-extrabold tabular-nums`}
                />
              </div>
              {Number(amount) > 0 && Number(amount) <= balance && (
                <p className="text-[11px] text-bp-muted">
                  Balance after: PKR {(balance - Number(amount)).toLocaleString()}
                </p>
              )}
            </div>

            {/* Destination */}
            <div className="space-y-2">
              <p className="neon-form-label">
                {selectedMethod.label} account / address
              </p>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder={selectedMethod.placeholder}
                className={`${inputCls} font-numeric`}
              />
            </div>

            {/* Account holder — the payout is rejected if this doesn't match */}
            <div className="space-y-2">
              <p className="neon-form-label">
                Account holder name
                {mode !== "auto" && <span className="ml-1 text-[10px] font-semibold normal-case tracking-normal text-bp-muted">(optional)</span>}
              </p>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Name registered on the account"
                className={inputCls}
              />
              <p className="text-[11px] text-bp-muted">
                Must match the name on your {selectedMethod.label} account.
              </p>
            </div>

            {error && (
              <div className="rounded-[10px] border border-bp-lose/20 bg-bp-lose/[0.07] px-3 py-2.5 text-xs font-semibold text-bp-lose">
                {error}
              </div>
            )}

            <button
              disabled={!eligible || visibleMethods.length === 0}
              onClick={() => { playClick(); handleSubmit(); }}
              className="neon-primary-button"
            >
              Request withdrawal
            </button>
          </>
        )}

        {/* ── SUBMITTING (request in flight) ────────────── */}
        {step === "submitting" && (
          <div className="py-4 space-y-5" aria-live="polite">
            <div className="flex flex-col items-center text-center">
              <div className="relative h-[88px] w-[88px]">
                {/* A spinning arc around the method's own logo. */}
                <svg
                  viewBox="0 0 88 88"
                  className="absolute inset-0 h-full w-full animate-spin [animation-duration:1.4s]"
                  aria-hidden
                >
                  <circle cx="44" cy="44" r="40" fill="none" className="stroke-bp-magenta/20" strokeWidth="4" />
                  <circle
                    cx="44" cy="44" r="40" fill="none" className="stroke-bp-accent" strokeWidth="4"
                    strokeLinecap="round" strokeDasharray="70 182"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <PaymentMethodLogo
                    gateway={selectedMethod.id}
                    label={selectedMethod.label}
                    src={selectedMethod.logo}
                    size={44}
                  />
                </div>
              </div>

              <p className="mt-4 text-base font-black text-bp-text">
                {submitStage >= submitStages.length ? "Request received" : "Processing your withdrawal"}
              </p>
              <p className="mt-1 font-numeric text-2xl font-black text-bp-accent">
                PKR {fmtPkr(Number(amount) || 0)}
              </p>
              <p className="mt-1 max-w-full truncate text-xs text-bp-muted">
                to {selectedMethod.label} · <span className="font-numeric">{destination}</span>
              </p>
            </div>

            <ol className="space-y-3 rounded-2xl border border-bp-magenta/30 bg-bp-panel p-4">
              {submitStages.map((label, i) => (
                <SubmitStage
                  key={i}
                  label={label}
                  state={i < submitStage ? "done" : i === submitStage ? "active" : "todo"}
                />
              ))}
            </ol>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-bp-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-bp-accent" />
              Secured — this only takes a moment
            </p>
          </div>
        )}

      </div>
    </BottomSheet>
  );
}

function SubmitStage({ label, state }: { label: string; state: "done" | "active" | "todo" }) {
  return (
    <li className="flex items-center gap-3">
      {state === "done" ? (
        <span className="flex h-6 w-6 shrink-0 animate-in items-center justify-center rounded-full bg-bp-accent/15 text-bp-accent zoom-in-50 duration-200 motion-reduce:animate-none">
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      ) : state === "active" ? (
        <span className="h-6 w-6 shrink-0 animate-spin rounded-full border-2 border-bp-accent/20 border-t-bp-accent" />
      ) : (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-bp-magenta/30">
          <span className="h-1.5 w-1.5 rounded-full bg-bp-muted/30" />
        </span>
      )}
      <span
        className={`text-sm transition-colors ${
          state === "active" ? "font-semibold text-bp-text" : state === "done" ? "text-bp-muted" : "text-bp-muted/60"
        }`}
      >
        {label}
      </span>
    </li>
  );
}
