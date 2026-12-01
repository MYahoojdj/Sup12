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
import { KeyRound, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AuthFormHooks } from "@/components/auth/types";

export function UpdatePasswordForm({
  className,
  onSuccess,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & Pick<AuthFormHooks, "onSuccess">) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setError(null);

    if (password !== confirmPassword) {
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
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      if (onSuccess) onSuccess({});
      else router.push("/protected");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="relative overflow-hidden rounded-[22px] border-2 border-bp-magenta p-5 pb-4 text-bp-text shadow-[var(--glow-magenta-md)]"
        style={{ background: "linear-gradient(180deg, #1d1040 0%, #0a0618 100%)" }}>
        <div className="absolute inset-x-0 top-0 h-3"
          style={{ background: "radial-gradient(circle, rgb(var(--color-accent-amber)) 0 3px, transparent 3.5px)", backgroundSize: "16px 12px", filter: "drop-shadow(0 0 3px rgba(255,200,61,0.9))" }} />
        <CardHeader className="space-y-4 p-0 pb-4 pt-2 pr-[56px]">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-bp-magenta/40 bg-bp-panel px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-bp-win shadow-[0_0_7px_rgba(61,242,230,0.95)]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-bp-accent">
                New Key
              </span>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent">
              <KeyRound className="h-5 w-5" />
            </span>
          </div>
          <CardTitle className="font-display text-[26px] leading-none text-bp-text">
            New password
          </CardTitle>
          <CardDescription className="font-sans text-[14px] font-medium leading-[1.5] text-[#c9bde0]">
            Enter and confirm your new secure password.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 pt-0">
          <form onSubmit={handleUpdatePassword}>
            <div className="flex flex-col gap-4">
              <div className="grid gap-2 neon-form-input-wrapper">
                <Label
                  htmlFor="password"
                  className="neon-form-label"
                >
                  New password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Min. 8 characters"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="neon-form-input"
                />
              </div>
              <div className="grid gap-2 neon-form-input-wrapper">
                <Label
                  htmlFor="confirm-password"
                  className="neon-form-label"
                >
                  Confirm new password
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                className="mt-1 h-[52px] w-full rounded-xl border border-transparent bg-bp-accent px-4 font-sans text-[14px] font-bold uppercase tracking-[0.08em] text-bp-on-accent transition-all active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent motion-reduce:active:scale-100"
                style={{ boxShadow: "var(--glow-amber-sm)" }}
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save Password"}
              </Button>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 rounded-[14px] border border-bp-win/50 bg-bp-panel px-4 py-3.5 font-sans text-[14px] font-medium text-bp-text">
              <ShieldCheck className="h-4 w-4 text-bp-win" />
              Encrypted account recovery
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
