"use client";

import { cn } from "@/lib/utils";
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
import { Eye, EyeOff, Gift, Sparkles, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AuthFormHooks, AuthView } from "@/components/auth/types";
import { GOOGLE_AUTH_ENABLED, startOAuthRedirect } from "@/lib/auth/oauth";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4 shrink-0 text-bp-accent" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="currentColor"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="currentColor"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="currentColor"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="currentColor"/>
    </svg>
  );
}

type SignUpFormProps = React.ComponentPropsWithoutRef<"div"> &
  AuthFormHooks & {
    initialReferralCode?: string;
  };

export function SignUpForm({
  className,
  initialReferralCode = "",
  onSwitchView,
  onSuccess,
  nextPath,
  ...props
}: SignUpFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [referralCode, setReferralCode] = useState(initialReferralCode);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const router = useRouter();

  const switchTo = (view: AuthView, href: string) => {
    if (onSwitchView) onSwitchView(view);
    else router.push(href);
  };

  const handleGoogleSignIn = async () => {

    setError(null);
    setIsGoogleLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          // `signInWithOAuth` has no `options.data`, so the referral code rides
          // along in the intent cookie instead of user metadata.
          redirectTo: startOAuthRedirect({
            next: nextPath,
            ref: referralCode,
          }),
          // Always let the user choose an account. Without this Google silently
          // reuses whichever account the browser is already signed into, which
          // looks like a hang when it isn't the one the user wanted.
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
      // supabase-js navigates to `data.url` itself. No URL means the provider
      // never got as far as issuing one — surface it instead of leaving the
      // button spinning on "Redirecting..." forever.
      if (!data?.url) {
        throw new Error("Google sign-in is unavailable right now. Try email instead.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start Google sign-in",
      );
      setIsGoogleLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setIsLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      // The server creates the user pre-confirmed (no OTP email), rejecting
      // duplicate emails; then we sign in with the same credentials.
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, referralCode }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error ?? "Could not create account.");

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;

      await fetch("/api/auth/setup-profile", { method: "POST" });
      if (onSuccess) onSuccess({});
      else {
        router.push("/protected");
        router.refresh();
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="relative overflow-hidden rounded-[22px] border-2 border-bp-magenta bg-[linear-gradient(180deg,rgb(var(--color-panel-raised)),rgb(var(--color-bg)))] text-bp-text [box-shadow:0_0_22px_rgb(var(--color-accent-magenta)/0.28)]">
        <div className="neon-marquee" />
        <CardHeader className="space-y-4 p-6 pb-4 pt-12 pr-[56px]">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-bp-magenta/40 bg-bp-panel px-3 py-1">
              <span className="neon-live-dot h-1.5 w-1.5 rounded-full" />
              <span className="font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-bp-accent">
                New Player
              </span>
            </div>
            <div className="flex -space-x-2">
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent">
                <Gift className="h-4 w-4" />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent">
                <Trophy className="h-4 w-4" />
              </span>
            </div>
          </div>
          <CardTitle className="font-display text-[26px] leading-tight text-bp-text">
            Create account
          </CardTitle>
          <CardDescription className="font-sans text-sm font-medium leading-6 text-bp-muted">
            Set up your secure entry and claim your place at the table.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 pt-2 pb-[calc(20px+env(safe-area-inset-bottom))]">
          <form onSubmit={handleSignUp}>
            <div className="flex flex-col gap-4">
              <div className="grid gap-2">
                <Label
                  htmlFor="email"
                  className="neon-form-label"
                >
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="neon-form-input"
                />
              </div>

              <div className="grid gap-2">
                <Label
                  htmlFor="password"
                  className="neon-form-label"
                >
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="neon-form-input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-2 grid w-11 place-items-center text-bp-muted transition-colors hover:text-bp-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-bp-magenta"
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="grid gap-2">
                <Label
                  htmlFor="repeat-password"
                  className="neon-form-label"
                >
                  Confirm password
                </Label>
                <div className="relative">
                  <Input
                    id="repeat-password"
                    type={showRepeatPassword ? "text" : "password"}
                    required
                    value={repeatPassword}
                    onChange={(e) => setRepeatPassword(e.target.value)}
                    className="neon-form-input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRepeatPassword((v) => !v)}
                    className="absolute inset-y-0 right-2 grid w-11 place-items-center text-bp-muted transition-colors hover:text-bp-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-bp-magenta"
                    tabIndex={-1}
                    aria-label={showRepeatPassword ? "Hide password" : "Show password"}
                  >
                    {showRepeatPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="grid gap-2">
                <Label
                  htmlFor="referral-code"
                  className="neon-form-label"
                >
                  Referral code{" "}
                  <span className="ml-1 text-[10px] font-semibold normal-case tracking-normal text-bp-muted">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="referral-code"
                  type="text"
                  placeholder="Enter code"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  className="neon-form-input"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-xl border border-bp-lose/20 bg-bp-lose/10 px-3 py-2 text-sm text-bp-lose">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="neon-primary-button mt-1"
                disabled={isLoading}
              >
                {isLoading ? "Creating..." : "Create Account"}
              </Button>
            </div>

            <div className="mt-5 text-center font-sans text-sm font-medium text-bp-muted">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchTo("login", "/auth/login")}
                className="neon-text-action px-1"
              >
                Log in
              </button>
            </div>
          </form>

          {GOOGLE_AUTH_ENABLED && (
          <>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-bp-magenta/25" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-bp-bg px-3 text-[11px] font-semibold uppercase tracking-widest text-bp-muted">
                or
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-12 w-full rounded-xl border-bp-magenta/35 bg-bp-panel font-sans font-semibold text-bp-text transition-colors hover:border-bp-magenta hover:bg-bp-raised hover:text-bp-text focus-visible:ring-bp-magenta"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
          >
            <GoogleIcon />
            {isGoogleLoading ? "Redirecting..." : "Continue with Google"}
          </Button>
          </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
