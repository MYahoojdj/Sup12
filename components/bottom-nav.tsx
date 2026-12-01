"use client";

import type { ComponentType } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Home, Gift, Wallet, LogIn, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFinanceDrawer } from "@/components/protected/finance-drawer-provider";
import { useAuthModal } from "@/components/auth/auth-modal-provider";

export function BottomNav({ isLoggedIn = true }: { isLoggedIn?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { openFinance } = useFinanceDrawer();
  const { openAuth } = useAuthModal();

  // Protected destinations open the login modal (with a return path) when the
  // visitor is logged out, otherwise navigate normally.
  const go = (href: string) => {
    if (isLoggedIn) router.push(href);
    else openAuth("login", { next: href });
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-50 w-full max-w-[480px] -translate-x-1/2 border-t border-bp-magenta/25 bg-bp-panel/95 pb-[env(safe-area-inset-bottom)] font-sans font-semibold backdrop-blur"
    >
      <div className="flex items-center justify-around h-16 px-1">
        <TabButton label="Home" icon={Home} active={isActive("/")} onClick={() => router.push("/")} />
        <TabButton label="Promo" icon={Gift} active={isActive("/protected/offers")} onClick={() => go("/protected/offers")} />

        {/* Elevated center action — Deposit when logged in, Login when not */}
        <button
          type="button"
          onClick={() => (isLoggedIn ? openFinance("deposit") : openAuth("login"))}
          className="flex min-h-11 flex-1 flex-col items-center gap-1 font-sans font-semibold"
          aria-label={isLoggedIn ? "Deposit" : "Login"}
        >
          <span className="neon-amber-primary -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-bp-bg">
            {isLoggedIn ? <Wallet size={20} strokeWidth={2.4} /> : <LogIn size={20} strokeWidth={2.4} />}
          </span>
          <span className="text-[10px] font-semibold text-bp-accent">{isLoggedIn ? "Deposit" : "Login"}</span>
        </button>

        <TabButton label="Support" icon={WhatsAppIcon} active={isActive("/protected/support")} onClick={() => go("/protected/support")} />
        <TabButton label="Profile" icon={User} active={isActive("/protected/profile")} onClick={() => go("/protected/profile")} />
      </div>
    </nav>
  );
}

function TabButton({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex min-h-11 flex-1 flex-col items-center gap-1 rounded-lg px-3 py-2 font-sans font-semibold transition-colors",
        active ? "text-bp-accent" : "text-bp-muted hover:text-bp-text",
      )}
    >
      {active && <span className="absolute top-0 h-[3px] w-8 rounded-full bg-bp-magenta [box-shadow:0_0_8px_rgb(var(--color-accent-magenta)/0.8)]" aria-hidden="true" />}
      <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
      <span className={cn("text-[12px] font-semibold", active && "text-bp-text")}>{label}</span>
    </button>
  );
}

function WhatsAppIcon({ size = 20 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M16 3.2A12.6 12.6 0 0 0 5.08 22.08L3.2 28.8l6.88-1.8A12.8 12.8 0 1 0 16 3.2Zm0 22.95c-2.02 0-3.89-.59-5.47-1.6l-.39-.24-4.08 1.07 1.09-3.98-.26-.41A10.25 10.25 0 1 1 16 26.15Zm5.62-7.68c-.31-.15-1.82-.9-2.1-1-.28-.1-.48-.15-.69.15-.2.31-.79 1-.97 1.2-.18.2-.36.23-.67.08-.31-.16-1.3-.48-2.48-1.53a9.3 9.3 0 0 1-1.72-2.14c-.18-.31-.02-.48.14-.63.14-.14.31-.36.46-.54.15-.18.2-.31.31-.51.1-.21.05-.39-.03-.54-.08-.15-.69-1.66-.94-2.28-.25-.59-.5-.51-.69-.52h-.59c-.2 0-.54.08-.82.39-.28.31-1.07 1.05-1.07 2.55s1.1 2.96 1.25 3.16c.15.21 2.15 3.29 5.22 4.61.73.31 1.3.5 1.74.64.73.23 1.4.2 1.93.12.59-.09 1.82-.75 2.08-1.46.26-.72.26-1.34.18-1.46-.07-.13-.28-.21-.59-.36Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
