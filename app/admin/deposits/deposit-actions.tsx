"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import {
  adminForceCompleteDeposit,
  adminCancelDeposit,
  adminSetDepositClassification,
} from "@/lib/actions/admin";

function ConfirmActionDialog({
  open,
  tone,
  title,
  description,
  confirmLabel,
  loading,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  tone: "approve" | "reject";
  title: string;
  description: ReactNode;
  confirmLabel: string;
  loading: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        if (!loading) onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [loading, onCancel, open]);

  if (!open) return null;
  const approve = tone === "approve";

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => !loading && onCancel()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${tone}-deposit-title`}
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            approve ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"
          }`}>
            {approve ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close confirmation"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 id={`${tone}-deposit-title`} className="mt-4 text-lg font-bold tracking-tight">
          {title}
        </h2>
        <div className="mt-1.5 text-sm leading-6 text-muted-foreground">{description}</div>

        {error && (
          <p className="mt-3 rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="h-9 rounded-lg bg-secondary px-4 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-50"
          >
            Keep pending
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`h-9 min-w-24 rounded-lg px-4 text-sm font-semibold text-white transition-colors disabled:opacity-50 ${
              approve ? "bg-green-600 hover:bg-green-500" : "bg-red-600 hover:bg-red-500"
            }`}
          >
            {loading ? "Processing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function ForceCompleteDepositButton({
  depositId,
  onComplete,
}: {
  depositId: string;
  onComplete?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <button
        disabled={loading}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="h-7 whitespace-nowrap rounded-lg bg-green-500/15 px-2.5 text-xs text-green-400 transition-colors hover:bg-green-500/25 disabled:opacity-50"
      >
        Approve
      </button>
      <ConfirmActionDialog
        open={open}
        tone="approve"
        title="Approve this payment?"
        description={<>The payment will be confirmed as <strong className="text-foreground">Actual</strong> and the player&apos;s wallet will be credited immediately.</>}
        confirmLabel="Approve payment"
        loading={loading}
        error={error}
        onCancel={() => setOpen(false)}
        onConfirm={async () => {
          setLoading(true);
          setError(null);
          try {
            await adminForceCompleteDeposit(depositId, "actual");
            setOpen(false);
            onComplete?.();
          } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Failed to approve payment");
          } finally {
            setLoading(false);
          }
        }}
      />
    </>
  );
}

export function CancelDepositButton({
  depositId,
  onComplete,
}: {
  depositId: string;
  onComplete?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <button
        disabled={loading}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="h-7 whitespace-nowrap rounded-lg bg-red-500/15 px-2.5 text-xs text-red-400 transition-colors hover:bg-red-500/25 disabled:opacity-50"
      >
        Reject
      </button>
      <ConfirmActionDialog
        open={open}
        tone="reject"
        title="Reject this payment?"
        description={<>The deposit will be marked as rejected and the player&apos;s wallet will <strong className="text-foreground">not</strong> be credited.</>}
        confirmLabel="Reject payment"
        loading={loading}
        error={error}
        onCancel={() => setOpen(false)}
        onConfirm={async () => {
          setLoading(true);
          setError(null);
          try {
            await adminCancelDeposit(depositId);
            setOpen(false);
            onComplete?.();
          } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Failed to reject payment");
          } finally {
            setLoading(false);
          }
        }}
      />
    </>
  );
}

export function DepositClassificationToggle({
  depositId,
  initialClassification,
}: {
  depositId: string;
  initialClassification: "actual" | "promotion";
}) {
  const router = useRouter();
  const [classification, setClassification] = useState(initialClassification);
  const [loading, setLoading] = useState(false);
  const promotion = classification === "promotion";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={promotion}
      disabled={loading}
      title="Toggle between actual and promotion / fake payment"
      onClick={async () => {
        const next = promotion ? "actual" : "promotion";
        setLoading(true);
        try {
          await adminSetDepositClassification(depositId, next);
          setClassification(next);
          router.refresh();
        } catch (e: unknown) {
          alert(e instanceof Error ? e.message : "Failed to update classification");
        } finally {
          setLoading(false);
        }
      }}
      className={`relative flex h-7 min-w-[118px] items-center rounded-full border px-1 transition-colors disabled:opacity-50 ${
        promotion
          ? "border-violet-500/40 bg-violet-500/15 text-violet-200"
          : "border-green-500/40 bg-green-500/15 text-green-300"
      }`}
    >
      <span
        className={`absolute h-5 w-5 rounded-full bg-current opacity-90 transition-transform ${
          promotion ? "translate-x-[88px]" : "translate-x-0"
        }`}
      />
      <span className={`w-full px-2 text-[10px] font-semibold ${promotion ? "text-left" : "text-right"}`}>
        {promotion ? "Promotion / fake" : "Actual"}
      </span>
    </button>
  );
}
