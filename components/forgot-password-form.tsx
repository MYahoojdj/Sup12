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
import { MailCheck, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AuthFormHooks, AuthView } from "@/components/auth/types";

export function ForgotPasswordForm({
  className,
  onSwitchView,
  onSuccess,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & AuthFormHooks) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const switchTo = (view: AuthView, href: string) => {
    if (onSwitchView) onSwitchView(view);
    else router.push(href);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      // OTP-only recovery: the "Reset password" email delivers a numeric code
      // ({{ .Token }}) verified in the next view, so there is no link and no
      // `redirectTo` to allow-list.
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      if (onSuccess) onSuccess({ view: "verify-recovery", email });
      else setSuccess(true);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {success ? (
        <Card className="relative overflow-hidden rounded-[22px] border-2 border-bp-magenta p-5 pb-4 text-bp-text shadow-[var(--glow-magenta-md)]"
          style={{ background: "linear-gradient(180deg, #1d1040 0%, #0a0618 100%)" }}>
          <div className="absolute inset-x-0 top-0 h-3"
            style={{ background: "radial-gradient(circle, rgb(var(--color-accent-amber)) 0 3px, transparent 3.5px)", backgroundSize: "16px 12px", filter: "drop-shadow(0 0 3px rgba(255,200,61,0.9))" }} />
          <CardHeader className="space-y-4 p-0 pb-4 pt-2 pr-[56px]">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-bp-magenta/40 bg-bp-panel px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-bp-win shadow-[0_0_7px_rgba(61,242,230,0.95)]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-bp-accent">
                  Code Sent
                </span>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent">
                <MailCheck className="h-5 w-5" />
              </span>
            </div>
            <CardTitle className="font-display text-[26px] leading-none text-bp-text">
              Check your email
            </CardTitle>
            <CardDescription className="font-sans text-[14px] font-medium leading-[1.5] text-[#c9bde0]">
              Your reset code is on the way.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 pt-0">
            <div className="rounded-[14px] border border-bp-win/50 bg-bp-panel px-4 py-3.5 text-[14px] font-medium text-bp-text">
              If you registered using your email and password, you will receive
              a reset code by email. Enter it on the next step to choose a new
              password.
            </div>
            <div className="mt-5 text-center text-[14px] text-[#c9bde0]">
              Got the code?{" "}
              <button
                type="button"
                onClick={() =>
                  switchTo("verify-recovery", "/?auth=verify-recovery")
                }
                className="min-h-[44px] font-sans text-[14px] font-bold text-bp-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent"
              >
                Enter it now
              </button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="relative overflow-hidden rounded-[22px] border-2 border-bp-magenta p-5 pb-4 text-bp-text shadow-[var(--glow-magenta-md)]"
          style={{ background: "linear-gradient(180deg, #1d1040 0%, #0a0618 100%)" }}>
          <div className="absolute inset-x-0 top-0 h-3"
            style={{ background: "radial-gradient(circle, rgb(var(--color-accent-amber)) 0 3px, transparent 3.5px)", backgroundSize: "16px 12px", filter: "drop-shadow(0 0 3px rgba(255,200,61,0.9))" }} />
          <CardHeader className="space-y-4 p-0 pb-4 pt-2 pr-[56px]">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-bp-magenta/40 bg-bp-panel px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-bp-win shadow-[0_0_7px_rgba(61,242,230,0.95)]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-bp-accent">
                  Recovery
                </span>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent">
                <RotateCcw className="h-5 w-5" />
              </span>
            </div>
            <CardTitle className="font-display text-[26px] leading-none text-bp-text">
              Reset password
            </CardTitle>
            <CardDescription className="font-sans text-[14px] font-medium leading-[1.5] text-[#c9bde0]">
              Enter your email and we will send a reset code.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 pt-0">
            <form onSubmit={handleForgotPassword}>
              <div className="flex flex-col gap-4">
                <div className="grid gap-2 neon-form-input-wrapper">
                  <Label
                    htmlFor="email"
                    className="neon-form-label"
                  >
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="neon-form-input"
                  />
                </div>
                {error && (
                  <p className="rounded-xl border border-bp-lose/50 bg-[rgba(255,90,106,.10)] px-3 py-2 font-sans text-[13px] font-semibold text-bp-lose">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  className="h-[52px] w-full rounded-xl border border-transparent bg-bp-accent px-4 font-sans text-[14px] font-bold uppercase tracking-[0.08em] text-bp-on-accent transition-all active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent motion-reduce:active:scale-100"
                  style={{ boxShadow: "var(--glow-amber-sm)" }}
                  disabled={isLoading}
                >
                  {isLoading ? "Sending..." : "Send Reset Code"}
                </Button>
              </div>
              <div className="mt-5 text-center text-[14px] text-[#c9bde0]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchTo("login", "/auth/login")}
                  className="min-h-[44px] font-sans text-[14px] font-bold text-bp-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent"
                >
                  Login
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
