"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  ChevronRight,
  FileText,
  HelpCircle,
  KeyRound,
  LogOut,
  Search,
  User,
  Users,
  Copy,
  Check,
  Pencil,
} from "lucide-react";

import { RecordsPanel } from "@/components/profile/records-panel";
import { PaymentsHistoryPanel } from "@/components/profile/payments-history-panel";
import { ProfileEditPanel } from "@/components/profile/profile-edit-panel";
import { InvitePanel } from "@/components/profile/invite-panel";
import { PlayerSearchModal } from "@/components/profile/player-search-modal";
import { ProtectedFinanceProvider, useFinanceDrawer } from "@/components/protected/finance-drawer-provider";
import { FinanceDrawerTrigger } from "@/components/protected/finance-drawer-trigger";
import { AmberPill, MarqueeBulbStrip, NeonRoundBadge, NeonStatCell } from "@/components/ui/neon-strip";
import { formatPkr } from "@/lib/format-currency";
import { REFERRAL_REWARD_AMOUNT } from "@/lib/referrals";

type Panel = null | "records" | "profile" | "invite" | "deposits" | "withdrawals";

function HealthBulbMeter({ health }: { health: number }) {
  const percent = Math.max(0, Math.min(100, Math.round(health)));
  const litBulbs = Math.round(percent / 10);

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-bp-muted">Account health</span>
        <span className="font-numeric text-[18px] font-extrabold text-bp-accent tabular-nums">{percent}%</span>
      </div>
      <div
        role="meter"
        aria-label="Account health"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 flex items-center justify-between gap-2"
      >
        {Array.from({ length: 10 }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`h-4 w-4 rounded-full border ${
              index < litBulbs
                ? "border-bp-accent bg-bp-accent [box-shadow:0_0_8px_rgb(var(--color-accent-amber)/0.72)]"
                : "border-bp-magenta/35 bg-bp-raised"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function CopyBtn({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? `${label} copied` : label}
      onClick={async (e) => {
        e.stopPropagation();
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-bp-muted transition-colors hover:text-bp-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-bp-magenta/35 bg-bp-panel">
        {copied ? <Check size={14} className="text-bp-win" /> : <Copy size={14} />}
      </span>
    </button>
  );
}

function MenuRow({
  icon,
  title,
  hint,
  pill,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  title: string;
  hint?: string;
  pill?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex min-h-16 w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-bp-magenta/10 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-bp-text ${danger ? "hover:bg-bp-lose/10" : ""}`}
    >
      <NeonRoundBadge className={danger ? "border-bp-lose text-bp-lose [box-shadow:none]" : undefined}>
        {icon}
      </NeonRoundBadge>
      <span className="min-w-0 flex-1">
        <span className={`block truncate font-sans text-[16px] font-bold ${danger ? "text-bp-lose" : "text-bp-text"}`}>{title}</span>
        {hint && <span className="mt-0.5 block truncate font-sans text-[13px] font-semibold text-bp-muted">{hint}</span>}
      </span>
      {pill}
      {!danger && <ChevronRight size={19} className="shrink-0 text-bp-muted" aria-hidden="true" />}
    </button>
  );
}

function MenuGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-bp-muted">
        <span className="h-0.5 w-4 bg-bp-magenta" aria-hidden="true" />
        {label}
      </h2>
      <div className="overflow-hidden rounded-2xl border border-bp-magenta/30 bg-gradient-to-r from-bp-raised to-[#120a26] [&>*+*]:before:absolute [&>*+*]:before:left-[64px] [&>*+*]:before:right-0 [&>*+*]:before:top-0 [&>*+*]:before:h-px [&>*+*]:before:bg-bp-magenta/20">
        {children}
      </div>
    </section>
  );
}

export interface ProfileClientProps {
  profile?: {
    id?: string;
    username?: string;
    display_name?: string;
    phone?: string;
    email?: string;
    avatar_url?: string;
    referral_code?: string;
    kyc_status?: string;
    health?: number;
    role?: string;
    created_at?: string;
  };
  wallet?: {
    balance: number;
    total_deposited: number;
    total_withdrawn: number;
    total_wagered: number;
    total_won: number;
    isLocked?: boolean;
    currency?: string;
  };
  betSummary?: { totalBets: number };
  referralSummary?: { referralCount: number; totalEarned: string };
  recentReferrals?: Array<{
    totalEarned: string;
    status: string;
    createdAt: string;
  }>;
  signOutAction: () => Promise<void>;
  defaultPanel?: "records" | "profile" | "invite";
}

/**
 * The header balance. The page's own `wallet` prop is only as fresh as the last
 * server render, so this follows the finance provider instead — it reloads the
 * wallet whenever a deposit or withdraw sheet closes and whenever a payout
 * settles — and falls back to the rendered value until that first load lands.
 * Must render inside <ProtectedFinanceProvider>.
 */
function LiveBalance({ fallback, fallbackCurrency }: { fallback: number; fallbackCurrency: string }) {
  const { balance } = useFinanceDrawer();
  void fallbackCurrency;
  return <>{formatPkr(balance ?? fallback)}</>;
}

export default function ProfileClient({
  profile,
  wallet,
  betSummary,
  referralSummary,
  recentReferrals = [],
  signOutAction,
  defaultPanel,
}: ProfileClientProps) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(defaultPanel ?? null);
  const [signingOut, setSigningOut] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const balance = wallet?.balance ?? 0;
  const currency = wallet?.currency ?? "PKR";
  const avatarLabel =
    profile?.display_name?.[0]?.toUpperCase() ??
    profile?.username?.[0]?.toUpperCase() ??
    "?";

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOutAction();
  };

  const closePanel = () => setPanel(null);

  // Panels render inside the finance provider so the bottom nav (rendered by
  // the provider) stays visible, and inside a full-height shell so short panels
  // don't collapse to their content height.
  const panelNode =
    panel === "records" ? (
      <RecordsPanel onBack={closePanel} />
    ) : panel === "deposits" ? (
      <PaymentsHistoryPanel kind="deposit" onBack={closePanel} />
    ) : panel === "withdrawals" ? (
      <PaymentsHistoryPanel kind="withdrawal" onBack={closePanel} />
    ) : panel === "profile" ? (
      <ProfileEditPanel
        onBack={closePanel}
        profile={{
          id: profile?.id,
          username: profile?.username,
          display_name: profile?.display_name,
          phone: profile?.phone,
          email: profile?.email,
          avatar_url: profile?.avatar_url,
          created_at: profile?.created_at,
        }}
      />
    ) : panel === "invite" ? (
      <InvitePanel
        onBack={closePanel}
        referralCode={profile?.referral_code}
        recentReferrals={recentReferrals}
      />
    ) : null;

  if (panelNode) {
    return (
      <ProtectedFinanceProvider>
        {/* Pinned to the viewport so the panel never adds document height —
            in flow it could still push the page taller than the screen, which
            let the whole page scroll and dragged the action bar off the nav.
            z-30 keeps it under the bottom nav (z-50) and the finance sheets. */}
        <div
          className="fixed inset-0 z-30 flex justify-center pb-[calc(64px+env(safe-area-inset-bottom))]"
        >
          <div
            className="flex min-h-0 w-full max-w-[600px] flex-col overflow-hidden bg-bp-bg font-sans"
          >
            {panelNode}
          </div>
        </div>
      </ProtectedFinanceProvider>
    );
  }

  return (
    <ProtectedFinanceProvider>
      <main className="min-h-[100dvh] bg-[radial-gradient(circle_at_0%_0%,rgb(var(--color-accent-magenta)/0.16),transparent_34%)] bg-bp-bg font-sans text-bp-text">
        <div className="mx-auto flex w-full max-w-[480px] flex-col gap-[18px] px-4 pt-[max(16px,env(safe-area-inset-top))]">
          <section
            className="relative overflow-hidden rounded-[20px] border-2 border-bp-magenta bg-[linear-gradient(145deg,#2b0a42,#12082a)] px-4 pb-5 pt-8 [box-shadow:0_0_18px_rgb(var(--color-accent-magenta)/0.28)]"
            aria-label="Players Club Card"
          >
            <MarqueeBulbStrip className="absolute inset-x-0 top-1" />

            <div className="flex min-w-0 items-center gap-3">
              <div className="relative shrink-0">
                {profile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar_url}
                    alt="Player avatar"
                    className="h-16 w-16 rounded-2xl border-2 border-bp-accent object-cover [box-shadow:0_0_12px_rgb(var(--color-accent-amber)/0.32)]"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-bp-accent bg-bp-accent/10 font-display text-[28px] text-bp-accent [box-shadow:0_0_12px_rgb(var(--color-accent-amber)/0.32)]">
                    {avatarLabel}
                  </div>
                )}
                <AmberPill className="absolute -bottom-2 -right-2 px-2 py-0.5 text-[11px]">V0</AmberPill>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1">
                  <h1 className="min-w-0 flex-1 truncate font-display text-[20px] leading-tight text-bp-text">
                    {profile?.display_name || profile?.username || "—"}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setPanel("profile")}
                    aria-label="Edit profile"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-bp-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-bp-accent/60 bg-bp-accent/10">
                      <Pencil size={14} aria-hidden="true" />
                    </span>
                  </button>
                </div>
                <div className="mt-1 flex min-w-0 items-center">
                  <p className="min-w-0 flex-1 truncate text-[12px] font-semibold text-bp-muted">
                    <span className="mr-1 uppercase tracking-[0.12em]">ID</span>
                    <span className="font-numeric font-semibold tabular-nums">{profile?.id?.slice(0, 9) ?? "—"}</span>
                  </p>
                  {profile?.id && <CopyBtn value={profile.id} label="Copy player ID" />}
                </div>
              </div>
            </div>

            <div className="relative -mx-4 my-5 border-t-2 border-dashed border-white/20">
              <span className="absolute -left-px top-1/2 h-5 w-2.5 -translate-y-1/2 rounded-r-full bg-bp-bg" aria-hidden="true" />
              <span className="absolute -right-px top-1/2 h-5 w-2.5 -translate-y-1/2 rounded-l-full bg-bp-bg" aria-hidden="true" />
            </div>

            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-bp-muted">Balance</p>
                <p className="neon-payout mt-1 truncate font-numeric text-[44px] font-extrabold leading-none tabular-nums">
                  <LiveBalance fallback={balance} fallbackCurrency={currency} />
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mb-1 h-9 w-[84px] shrink-0 opacity-50 [background:repeating-linear-gradient(90deg,rgba(255,255,255,.35)_0_2px,transparent_2px_4px,rgba(255,255,255,.35)_4px_5px,transparent_5px_8px)]"
              />
            </div>

            <HealthBulbMeter health={profile?.health ?? 50} />
          </section>

          <section className="grid grid-cols-3 gap-2" aria-label="Quick actions">
            <FinanceDrawerTrigger action="withdraw" className="flex h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-bp-magenta/35 bg-[#150c2b] text-bp-text transition-[border-color,transform] hover:border-bp-magenta active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text">
              <NeonRoundBadge className="h-8 w-8 border-[1.5px]"><ArrowUpFromLine size={17} aria-hidden="true" /></NeonRoundBadge>
              <span className="text-[13px] font-bold">Withdraw</span>
            </FinanceDrawerTrigger>
            <FinanceDrawerTrigger action="deposit" className="neon-amber-primary flex h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl text-bp-on-accent transition-transform active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-bp-on-accent/10"><ArrowDownToLine size={17} aria-hidden="true" /></span>
              <span className="text-[13px] font-bold">Deposit</span>
            </FinanceDrawerTrigger>
            <button type="button" onClick={() => setPanel("records")} className="flex h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border border-bp-magenta/35 bg-[#150c2b] text-bp-text transition-[border-color,transform] hover:border-bp-magenta active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-text">
              <NeonRoundBadge className="h-8 w-8 border-[1.5px]"><BarChart3 size={17} aria-hidden="true" /></NeonRoundBadge>
              <span className="text-[13px] font-bold">Records</span>
            </button>
          </section>

          <section className="grid grid-cols-3 gap-2" aria-label="Player statistics">
            <NeonStatCell label="Total bets" value={(betSummary?.totalBets ?? 0).toLocaleString("en-PK")} />
            <NeonStatCell label="Referrals" value={(referralSummary?.referralCount ?? 0).toLocaleString("en-PK")} />
            <NeonStatCell label="Earned" value={formatPkr(referralSummary?.totalEarned ?? 0)} />
          </section>

          <MenuGroup label="Money & records">
            <MenuRow icon={<FileText size={20} />} title="My records" hint="Details, bets, reports" onClick={() => setPanel("records")} />
            <MenuRow icon={<ArrowDownToLine size={20} />} title="Manage deposit" hint="History & status" onClick={() => setPanel("deposits")} />
            <MenuRow icon={<ArrowUpFromLine size={20} />} title="Manage withdrawal" hint="History & status" onClick={() => setPanel("withdrawals")} />
          </MenuGroup>

          <MenuGroup label="Rewards & profile">
            <MenuRow
              icon={<Users size={20} />}
              title="Invite"
              hint="Share & earn"
              pill={<AmberPill className="text-[12px]">Get {formatPkr(REFERRAL_REWARD_AMOUNT)}</AmberPill>}
              onClick={() => setPanel("invite")}
            />
            <MenuRow icon={<User size={20} />} title="Profile" hint="Personal details" onClick={() => setPanel("profile")} />
          </MenuGroup>

          <MenuGroup label="Community & help">
            <MenuRow icon={<Search size={20} />} title="Search Player" hint="By username or ID" onClick={() => setSearchOpen(true)} />
            <MenuRow icon={<HelpCircle size={20} />} title="FAQ" hint="Help & support" onClick={() => router.push("/protected/support#faq")} />
          </MenuGroup>

          <MenuGroup label="Security">
            <MenuRow icon={<KeyRound size={20} />} title="Change password" hint="Refresh credentials" onClick={() => router.push("/auth/update-password")} />
            <MenuRow icon={<LogOut size={20} />} title={signingOut ? "Signing out…" : "Sign out"} onClick={handleSignOut} danger />
          </MenuGroup>
        </div>
      </main>

      {searchOpen && <PlayerSearchModal onClose={() => setSearchOpen(false)} />}
    </ProtectedFinanceProvider>
  );
}
