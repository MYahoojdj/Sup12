"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { X } from "lucide-react";

const DISMISS_KEY = "pwa_install_dismissed_at";
const DISMISS_DURATION = 60 * 60 * 1000; // 1 hour
const INSTALL_SETTLE_MS = 1800;
const HIDDEN_PATHS = ["/auth", "/protected/onboarding"];

type DeferredPrompt = Event & {
  prompt: () => Promise<void> | void;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallState = "idle" | "prompting" | "accepted" | "installed" | "unavailable";

declare global {
  interface Window {
    __pwaPrompt?: DeferredPrompt;
  }
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function wasDismissedRecently() {
  try {
    const ts = localStorage.getItem(DISMISS_KEY);
    return ts ? Date.now() - Number(ts) < DISMISS_DURATION : false;
  } catch {
    return false;
  }
}

function saveDismiss() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {}
}

function isHiddenPath(pathname: string) {
  return HIDDEN_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export function PWAInstallPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [installState, setInstallState] = useState<InstallState>("idle");
  const [progress, setProgress] = useState(0);
  const promptRef = useRef<DeferredPrompt | null>(null);

  // Hide whenever the user navigates to an auth or onboarding route.
  useEffect(() => {
    if (isHiddenPath(pathname)) setVisible(false);
  }, [pathname]);

  useEffect(() => {
    if (isStandalone() || wasDismissedRecently()) return;

    const show = (prompt: DeferredPrompt) => {
      if (isHiddenPath(window.location.pathname)) return;
      promptRef.current = prompt;
      setInstallState("idle");
      setProgress(0);
      setVisible(true);
    };

    if (window.__pwaPrompt) {
      show(window.__pwaPrompt);
    }

    const promptHandler = (event: Event) => {
      if (wasDismissedRecently()) return;
      event.preventDefault();
      const prompt = event as DeferredPrompt;
      window.__pwaPrompt = prompt;
      show(prompt);
    };

    const installedHandler = () => {
      promptRef.current = null;
      window.__pwaPrompt = undefined;
      setInstallState("installed");
      setProgress(100);
      window.setTimeout(() => setVisible(false), INSTALL_SETTLE_MS);
    };

    window.addEventListener("beforeinstallprompt", promptHandler);
    window.addEventListener("appinstalled", installedHandler);

    return () => {
      window.removeEventListener("beforeinstallprompt", promptHandler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  useEffect(() => {
    if (installState !== "prompting" && installState !== "accepted") return;

    const target = installState === "prompting" ? 72 : 94;
    const timer = window.setInterval(() => {
      setProgress((current) =>
        Math.min(target, current + (installState === "prompting" ? 8 : 3)),
      );
    }, 240);

    return () => window.clearInterval(timer);
  }, [installState]);

  const resetPrompt = () => {
    promptRef.current = null;
    window.__pwaPrompt = undefined;
  };

  const dismiss = () => {
    if (installState === "prompting" || installState === "accepted") return;
    saveDismiss();
    resetPrompt();
    setVisible(false);
  };

  const install = async () => {
    const prompt = promptRef.current ?? window.__pwaPrompt;

    if (!prompt || typeof prompt.prompt !== "function") {
      setInstallState("unavailable");
      return;
    }

    setInstallState("prompting");
    setProgress(18);

    try {
      // Chrome requires this to run directly from the button click.
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;

      resetPrompt();

      if (outcome === "accepted") {
        setInstallState("accepted");
        setProgress(86);
        window.setTimeout(() => {
          setProgress(100);
          setInstallState("installed");
          window.setTimeout(() => setVisible(false), INSTALL_SETTLE_MS);
        }, INSTALL_SETTLE_MS);
        return;
      }

      saveDismiss();
      setInstallState("idle");
      setProgress(0);
      setVisible(false);
    } catch {
      resetPrompt();
      setInstallState("unavailable");
      setProgress(0);
    }
  };

  if (!visible) return null;

  const isBusy = installState === "prompting" || installState === "accepted";
  const statusText =
    installState === "prompting"
      ? "Opening Chrome install prompt..."
      : installState === "accepted"
        ? "Installing SUPP12..."
        : installState === "installed"
          ? "Installed"
          : installState === "unavailable"
            ? "Chrome is not offering install right now. Use the address bar install icon or reload this page."
            : "Play faster in fullscreen - no browser bar, instant launch from your home screen.";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[rgba(10,6,24,.82)] backdrop-blur-[6px]" onClick={dismiss} />

      <div className="relative w-full max-w-[380px] overflow-hidden rounded-[22px] border-2 border-bp-magenta p-5 pb-4 text-center shadow-[var(--glow-magenta-md)]"
        style={{ background: "linear-gradient(180deg, #1d1040 0%, #0a0618 100%)", maxHeight: "calc(100dvh - 32px)" }}>
        <div className="absolute inset-x-0 top-0 h-3"
          style={{ background: "radial-gradient(circle, rgb(var(--color-accent-amber)) 0 3px, transparent 3.5px)", backgroundSize: "16px 12px", filter: "drop-shadow(0 0 3px rgba(255,200,61,0.9))" }} />

        <button
          onClick={dismiss}
          disabled={isBusy}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-xl border border-bp-magenta/40 bg-[#150c2b] text-white transition-colors hover:border-bp-magenta hover:bg-[rgba(255,46,136,.12)] disabled:cursor-wait disabled:opacity-45"
          aria-label="Close install prompt"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="px-1 pb-1 pt-2">
          <div className="mb-4 flex justify-center">
            <div className="flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-[20px] border-2 border-bp-magenta bg-bp-panel">
              <Image
                src="/brand/logo-icon.svg"
                alt="SUPP12"
                width={48}
                height={48}
                className="h-12 w-12 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <span className="hidden font-display text-[32px] leading-none">
                <span className="text-bp-text">S</span><span className="text-bp-accent">12</span>
              </span>
            </div>
          </div>

          <p className="mb-1 font-display text-[24px] leading-none text-bp-text">
            Install SUPP12
          </p>
          <p className="mb-5 mx-auto max-w-[300px] font-sans text-[14px] font-medium leading-[1.5] text-[#c9bde0]">
            {statusText}
          </p>

          {installState !== "idle" && installState !== "unavailable" && (
            <div className="mb-4 overflow-hidden rounded-full border border-bp-magenta/35 bg-bp-panel">
              <div
                className="h-2 rounded-full bg-bp-accent transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              onClick={install}
              disabled={isBusy || installState === "installed"}
              className="h-[52px] w-full rounded-xl border border-transparent bg-bp-accent px-4 font-sans text-[14px] font-bold uppercase tracking-[0.08em] text-bp-on-accent transition-all active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-accent motion-reduce:active:scale-100 disabled:cursor-wait disabled:bg-bp-raised disabled:text-bp-muted disabled:shadow-none"
              style={{ boxShadow: "var(--glow-amber-sm)" }}
            >
              {isBusy ? "Installing..." : installState === "installed" ? "Installed" : "INSTALL APP"}
            </button>
            <button
              onClick={dismiss}
              disabled={isBusy}
              className="h-12 w-full rounded-xl border-[1.5px] border-[rgba(255,46,136,.7)] bg-transparent px-4 font-sans text-[14px] font-bold uppercase tracking-[0.06em] text-bp-text transition-colors hover:bg-[rgba(255,46,136,.12)] disabled:cursor-wait disabled:opacity-45"
            >
              Not Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
