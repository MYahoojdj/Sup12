"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { AuthFormHooks } from "./types";

const RESEND_COOLDOWN_S = 60;

// Supabase's "Email OTP Length" (Authentication → Providers → Email) is a
// dashboard setting that can be 6, 7 or 8. Accept the whole range instead of
// hard-coding 6 — a shorter maxLength silently truncates the pasted code and
// every verify then fails with "invalid".
const OTP_MIN_LENGTH = 6;
const OTP_MAX_LENGTH = 8;
const OTP_PATTERN = new RegExp(`^\\d{${OTP_MIN_LENGTH},${OTP_MAX_LENGTH}}$`);

/** Which OTP email the code came from — both flows are code-only, no links. */
export type OtpPurpose = "signup" | "recovery";

const COPY: Record<
  OtpPurpose,
  { badge: string; title: string; locked: string; unlocked: string }
> = {
  signup: {
    badge: "Code Sent",
    title: "Verify your email",
    locked: "Enter it below to activate your account.",
    unlocked: "Enter the email you signed up with and the code we sent you.",
  },
  recovery: {
    badge: "Reset Code",
    title: "Enter reset code",
    locked: "Enter it below to choose a new password.",
    unlocked: "Enter your email and the reset code we sent you.",
  },
};

/**
 * Email verification by numeric OTP, for both the sign-up confirmation and the
 * password-reset codes. The email normally arrives as a prop (set by the
 * sign-up / forgot-password form through the modal provider); when the card is
 * reached without one (deep link / page refresh) it asks for the email so the
 * user can resend a code and continue.
 */
export function VerifyOtpCard({
  email: initialEmail = "",
  purpose = "signup",
  onSuccess,
  onSwitchView,
}: AuthFormHooks & { email?: string; purpose?: OtpPurpose }) {
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const router = useRouter();

  const emailLocked = Boolean(initialEmail);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const token = code.trim();
    if (!OTP_PATTERN.test(token)) {
      setError(
        `Enter the ${OTP_MIN_LENGTH}-${OTP_MAX_LENGTH} digit code from your email.`,
      );
      return;
    }
    if (!email.trim()) {
      setError("Enter the email you signed up with.");
      return;
    }

    setIsVerifying(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token,
        type: purpose,
      });
      if (error) throw error;

      // Recovery: the code only opens a session — the new password is set in
      // the next step (UpdatePasswordForm).
      if (purpose === "recovery") {
        if (onSuccess) onSuccess({ view: "update-password", email: email.trim() });
        else {
          router.push("/auth/update-password");
          router.refresh();
        }
        return;
      }

      // Same post-confirmation steps as the old link flow (/auth/confirm):
      // keep only this session, then create the profile + wallet rows.
      await supabase.auth.signOut({ scope: "others" });
      await fetch("/api/auth/setup-profile", { method: "POST" });

      if (onSuccess) onSuccess({});
      else {
        router.push("/protected");
        router.refresh();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Verification failed";
      setError(
        /expired|invalid/i.test(msg)
          ? "That code is invalid or has expired. Request a new one below."
          : msg,
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError("Enter the email you signed up with.");
      return;
    }

    setIsResending(true);
    try {
      const supabase = createClient();
      // `auth.resend` has no "recovery" type — a new reset code is issued by
      // asking for the reset email again.
      const { error } =
        purpose === "recovery"
          ? await supabase.auth.resetPasswordForEmail(email.trim())
          : await supabase.auth.resend({ type: "signup", email: email.trim() });
      if (error) throw error;
      setNotice("A new code is on its way — check your inbox.");
      setCooldown(RESEND_COOLDOWN_S);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the code");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Card className="relative overflow-hidden rounded-[22px] border-2 border-bp-magenta p-5 pb-4 text-bp-text shadow-[var(--glow-magenta-md)]"
      style={{ background: "linear-gradient(180deg, #1d1040 0%, #0a0618 100%)" }}>
      <div className="absolute inset-x-0 top-0 h-3"
        style={{ background: "radial-gradient(circle, rgb(var(--color-accent-amber)) 0 3px, transparent 3.5px)", backgroundSize: "16px 12px", filter: "drop-shadow(0 0 3px rgba(255,200,61,0.9))" }} />
      <CardHeader className="space-y-4 p-0 pb-4 pt-2 pr-[56px]">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-bp-magenta/40 bg-bp-panel px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-bp-win shadow-[0_0_7px_rgba(61,242,230,0.95)]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-bp-accent">
              {COPY[purpose].badge}
            </span>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent">
            <ShieldCheck className="h-5 w-5" />
          </span>
        </div>
        <CardTitle className="font-display text-[26px] leading-none text-bp-text">
          {COPY[purpose].title}
        </CardTitle>
        <CardDescription className="font-sans text-[14px] font-medium leading-[1.5] text-[#c9bde0]">
          {emailLocked ? (
            <>
              We sent a code to{" "}
              <span className="font-semibold text-bp-text">{email}</span>.{" "}
              {COPY[purpose].locked}
            </>
          ) : (
            COPY[purpose].unlocked
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 pt-0">
        <form onSubmit={handleVerify}>
          <div className="flex flex-col gap-4">
            {!emailLocked && (
              <div className="grid gap-2 neon-form-input-wrapper">
                <Label
                  htmlFor="otp-email"
                  className="neon-form-label"
                >
                  Email
                </Label>
                <Input
                  id="otp-email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="neon-form-input"
                />
              </div>
            )}

            <div className="grid gap-2 neon-form-input-wrapper">
              <Label
                htmlFor="otp-code"
                className="neon-form-label"
              >
                Verification code
              </Label>
              <Input
                id="otp-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={OTP_MAX_LENGTH}
                required
                value={code}
                onChange={(e) =>
                  setCode(
                    e.target.value.replace(/\D/g, "").slice(0, OTP_MAX_LENGTH),
                  )
                }
                className="neon-form-input h-14 text-center font-numeric text-[24px] font-extrabold text-bp-accent tabular-nums"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-bp-lose/50 bg-[rgba(255,90,106,.10)] px-3 py-2 font-sans text-[13px] font-semibold text-bp-lose">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-xl border border-bp-win/50 bg-bp-panel px-4 py-3.5 font-sans text-[14px] font-medium text-bp-text">
                {notice}
              </p>
            )}

            <Button
              type="submit"
              className="mt-1 h-[52px] w-full rounded-xl border border-transparent bg-bp-accent px-4 font-sans text-[14px] font-bold uppercase tracking-[0.08em] text-bp-on-accent transition-all active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent motion-reduce:active:scale-100"
              style={{ boxShadow: "var(--glow-amber-sm)" }}
              disabled={isVerifying}
            >
              {isVerifying ? "Verifying..." : "Verify & Continue"}
            </Button>
          </div>
        </form>

        <div className="mt-5 flex items-center justify-between text-[14px]">
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending || cooldown > 0}
            className="min-h-[44px] font-sans text-[14px] font-bold text-bp-accent underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-bp-muted disabled:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent"
          >
            {cooldown > 0
              ? <span className="font-numeric tabular-nums">Resend code in {cooldown}s</span>
              : isResending
                ? "Sending..."
                : "Resend code"}
          </button>
          <button
            type="button"
            onClick={() => onSwitchView?.("login")}
            className="min-h-[44px] font-sans text-[14px] font-bold text-bp-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent"
          >
            Back to login
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
