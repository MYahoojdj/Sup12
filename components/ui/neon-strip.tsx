import { cn } from "@/lib/utils";

export function MarqueeBulbStrip({
  className,
  tone = "amber",
}: {
  className?: string;
  tone?: "amber" | "magenta";
}) {
  return <div className={cn(tone === "magenta" ? "neon-marquee-magenta" : "neon-marquee", className)} aria-hidden="true" />;
}

export function PageSign({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[20px] border-2 border-bp-magenta bg-[linear-gradient(145deg,rgb(var(--color-panel-raised)),rgb(var(--color-panel)))] px-4 pb-5 pt-8 [box-shadow:0_0_18px_rgb(var(--color-accent-magenta)/0.28)]",
        className,
      )}
    >
      <MarqueeBulbStrip className="absolute inset-x-0 top-1" />
      <p className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-bp-accent">{eyebrow}</p>
      <h1 className="mt-2 font-display text-[26px] leading-tight text-bp-text [text-shadow:0_0_9px_rgb(var(--color-accent-magenta)/0.6)]">{title}</h1>
      {subtitle && <p className="mt-2 font-sans text-[14px] font-medium leading-relaxed text-bp-muted">{subtitle}</p>}
      {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
    </section>
  );
}

export function NeonFooter() {
  return (
    <footer className="pt-[18px]">
      <MarqueeBulbStrip tone="magenta" />
      <div className="flex items-center justify-between gap-4 py-4">
        <p className="brand-wordmark text-[15px]">SUPP<span>12</span></p>
        <p className="text-right font-sans text-[10px] font-semibold text-bp-muted">18+ only. Play responsibly. Terms apply.</p>
      </div>
    </footer>
  );
}

export function NeonRoundBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-bp-magenta bg-bp-panel text-bp-accent [box-shadow:0_0_10px_rgb(var(--color-accent-magenta)/0.32)]",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function AmberPill({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-md bg-bp-accent px-2 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.06em] text-bp-on-accent",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function NeonStatCell({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 rounded-xl border border-bp-magenta/35 bg-bp-mid px-2.5 py-2", className)}>
      <p className="truncate font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-bp-muted">{label}</p>
      <p className="neon-payout mt-1 truncate font-numeric text-[26px] font-extrabold leading-none tabular-nums">{value}</p>
    </div>
  );
}
