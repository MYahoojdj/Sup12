import type { CSSProperties } from "react";

export default function ProtectedLoading() {
  return (
    <div
      className="fixed inset-0 z-[100] flex min-h-[100dvh] items-center justify-center overflow-hidden bg-bp-bg bg-[radial-gradient(circle_at_center,rgb(var(--color-accent-magenta)/0.18),transparent_46%)] font-sans"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading</span>
      <div className="flex flex-col items-center gap-6">
        <p className="brand-wordmark text-[34px]" aria-hidden="true">
          SUPP<span>12</span>
        </p>
        <div className="flex items-center gap-2.5" aria-hidden="true">
          {Array.from({ length: 9 }, (_, index) => (
            <span
              key={index}
              className="neon-loader-bulb"
              style={{ "--loader-index": index } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
