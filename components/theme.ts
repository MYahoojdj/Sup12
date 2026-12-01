// Shared SUPP12 Neon Strip theme tokens. Keep JS-driven canvas/UI surfaces in
// sync with the CSS variables declared in app/globals.css.

export const T = {
    bg: "#0a0618",
    bgMid: "#0f0820",
    bgCard: "#150c2b",
    border: "rgba(255,46,136,0.3)",
    borderHover: "rgba(255,46,136,0.75)",
    accent: "#ffc83d",
    accentDim: "rgba(255,200,61,0.15)",
    accentBorder: "rgba(255,200,61,0.4)",
    win: "#3df2e6",
    lose: "#ff5d73",
    textPrimary: "#f6eefc",
    textSub: "#a79ac4",
    textMuted: "rgba(167,154,196,0.72)",
    monoFont: "'Barlow Condensed', 'Arial Narrow', sans-serif",
    uiFont: "'Barlow', system-ui, sans-serif",
    radius: {
        sm: 12,
        md: 16,
        lg: 16,
        xl: 20,
    },
} as const;

export function shade(hex: string, amount: number): string {
    const h = hex.replace("#", "");
    const num = parseInt(h, 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
    const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
    return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
}
