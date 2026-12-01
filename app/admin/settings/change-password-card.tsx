"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const inputStyle = { boxShadow: "0 0 0 3px rgba(255,46,136,.25)" };
const inputCls =
  "h-12 w-full rounded-xl border-[1.5px] border-bp-magenta/35 bg-bp-panel px-4 pl-9 pr-3 font-sans text-[15px] font-semibold text-bp-text placeholder:text-[#8d80ad] focus:border-bp-magenta focus:outline-none focus:ring-0 disabled:opacity-50";

const MIN_LENGTH = 8;

export function ChangePasswordCard() {
  const [email, setEmail] = useState<string | null>(null);
  // Google-only accounts have no password yet, so there is nothing to verify.
  const [hasPassword, setHasPassword] = useState(true);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data: { user } }) => {
        if (!user) return;
        setEmail(user.email ?? null);
        const providers = (user.app_metadata?.providers as string[] | undefined) ?? [];
        setHasPassword(providers.includes("email"));
      });
  }, []);

  const edit = (set: (v: string) => void) => (v: string) => {
    set(v);
    setError("");
    setNotice("");
  };

  const mismatch = confirm.length > 0 && next !== confirm;
  const tooShort = next.length > 0 && next.length < MIN_LENGTH;
  const canSubmit =
    !saving && !!email && next.length >= MIN_LENGTH && next === confirm && (!hasPassword || current.length > 0);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit || !email) return;
    setSaving(true);
    setError("");
    setNotice("");
    const supabase = createClient();
    try {
      if (hasPassword) {
        // updateUser doesn't check the old password, so re-authenticate first.
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password: current });
        if (authError) throw new Error("Current password is incorrect");
        if (current === next) throw new Error("New password must be different from the current one");
      }
      const { error: updateError } = await supabase.auth.updateUser({ password: next });
      if (updateError) throw updateError;
      setCurrent("");
      setNext("");
      setConfirm("");
      setHasPassword(true);
      setNotice("Password updated.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-[22px] border-2 border-bp-magenta bg-[linear-gradient(180deg,#1d1040,#0a0618)] p-5 shadow-[var(--glow-magenta-md)]">
      <div className="max-w-xl space-y-1">
        <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-bp-muted">Account</p>
        <h2 className="font-display text-[24px] leading-none text-bp-text">Change password</h2>
        <p className="font-sans text-[14px] font-medium leading-[1.5] text-[#c9bde0]">
          {hasPassword
            ? `Update the password for ${email ?? "your account"}.`
            : `${email ?? "This account"} signs in with Google — set a password to also log in with email.`}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        {/* Hidden username so password managers attach the new password to the right account. */}
        <input type="email" name="username" autoComplete="username" value={email ?? ""} readOnly hidden />

        <div className="grid gap-4 sm:grid-cols-2">
          {hasPassword && (
            <Field
              id="current-password"
              label="Current password"
              value={current}
              onChange={edit(setCurrent)}
              autoComplete="current-password"
              disabled={saving}
              icon={Lock}
              className="sm:col-span-2"
            />
          )}
          <Field
            id="new-password"
            label="New password"
            value={next}
            onChange={edit(setNext)}
            autoComplete="new-password"
            placeholder={`Min. ${MIN_LENGTH} characters`}
            disabled={saving}
            icon={KeyRound}
            hint={tooShort ? `Must be at least ${MIN_LENGTH} characters` : undefined}
          />
          <Field
            id="confirm-password"
            label="Confirm new password"
            value={confirm}
            onChange={edit(setConfirm)}
            autoComplete="new-password"
            disabled={saving}
            icon={KeyRound}
            hint={mismatch ? "Passwords do not match" : undefined}
          />
        </div>

        {error && <p className="rounded-xl border border-bp-lose/50 bg-[rgba(255,90,106,.10)] px-3 py-2 font-sans text-[13px] font-semibold text-bp-lose">{error}</p>}
        {notice && <p className="rounded-xl border border-bp-win/50 bg-bp-panel px-4 py-3.5 font-sans text-[14px] font-medium text-bp-text">{notice}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!canSubmit}
            className="h-[52px] rounded-xl border border-transparent bg-bp-accent px-4 font-sans text-[14px] font-bold uppercase tracking-[0.08em] text-bp-on-accent transition-all active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:bg-bp-raised disabled:text-bp-muted disabled:shadow-none"
            style={{ boxShadow: "var(--glow-amber-sm)" }}
          >
            {saving ? "Saving…" : hasPassword ? "Update password" : "Set password"}
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  disabled,
  icon: Icon,
  hint,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  placeholder?: string;
  disabled: boolean;
  icon: typeof Lock;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <label htmlFor={id} className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#c9bde0]">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-bp-muted" />
        <input
          id={id}
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          className={inputCls}
          style={inputStyle}
        />
      </div>
      {hint && <p className="font-sans text-[13px] font-semibold text-bp-lose">{hint}</p>}
    </div>
  );
}
