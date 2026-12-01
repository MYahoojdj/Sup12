import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ── shadcn/ui tokens ──────────────────────────────────────────────────
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },

        // ── SUPP12 / Neon Strip design tokens (mirrors components/theme.ts) ─
        bp: {
          bg: "rgb(var(--color-bg) / <alpha-value>)",
          mid: "rgb(var(--color-panel) / <alpha-value>)",
          panel: "rgb(var(--color-panel) / <alpha-value>)",
          raised: "rgb(var(--color-panel-raised) / <alpha-value>)",
          accent: "rgb(var(--color-accent-amber) / <alpha-value>)",
          magenta: "rgb(var(--color-accent-magenta) / <alpha-value>)",
          win: "rgb(var(--color-accent-cyan) / <alpha-value>)",
          lose: "rgb(var(--color-lose) / <alpha-value>)",
          text: "rgb(var(--color-text) / <alpha-value>)",
          muted: "rgb(var(--color-text-muted) / <alpha-value>)",
          "on-accent": "rgb(var(--color-on-accent) / <alpha-value>)",
        },
      },

      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },

      // ── SUPP12 font families ──────────────────────────────────────────────
      fontFamily: {
        display: ["var(--font-bungee)", "Impact", "sans-serif"],
        numeric: ["var(--font-barlow-condensed)", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-barlow)", "system-ui", "sans-serif"],
        "bp-display": ["var(--font-bungee)", "Impact", "sans-serif"],
        "bp-mono": ["var(--font-barlow-condensed)", "Arial Narrow", "sans-serif"],
        "bp-ui": ["var(--font-barlow)", "system-ui", "sans-serif"],
      },

      // ── Keyframes / animations ────────────────────────────────────────────
      keyframes: {
        "bp-shimmer": {
          "0%":   { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition:  "200% center" },
        },
        "bp-float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "bp-shimmer": "bp-shimmer 3s linear infinite",
        "bp-float":   "bp-float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
