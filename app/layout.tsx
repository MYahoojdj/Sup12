import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, Bungee } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthModalProvider } from "@/components/auth/auth-modal-provider";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site-metadata";
import shareImage from "@/public/brand/og-image.png";
import "./globals.css";

// NEXT_PUBLIC_SITE_URL must be set in Vercel env vars to the canonical domain.
// VERCEL_URL is deployment-specific (changes per deploy) — never use it for OG images.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sup12.site";
// Static imports include a content hash, so an updated image gets a new URL.
const ogImage = new URL(shareImage.src, siteUrl).toString();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/brand/logo-icon.svg", type: "image/svg+xml" },
      { url: "/brand/fav-icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/fav-icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/fav-icons/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/brand/fav-icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      { rel: "mask-icon", url: "/brand/logo-icon.svg" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SUPP12",
    startupImage: "/brand/fav-icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "SUPP12",
    images: [{ url: ogImage, type: "image/png", width: shareImage.width, height: shareImage.height, alt: "SUPP12 — The Neon Edge" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [ogImage],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0a0618",
};

const bungee = Bungee({
  variable: "--font-bungee",
  display: "swap",
  subsets: ["latin"],
  weight: "400",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  display: "swap",
  subsets: ["latin"],
  weight: ["600", "800"],
});

const barlow = Barlow({
  variable: "--font-barlow",
  display: "swap",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bungee.variable} ${barlowCondensed.variable} ${barlow.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        {/* Register SW + capture install prompt on every page before React hydrates */}
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
              navigator.serviceWorker.getRegistrations().then(function(registrations) {
                registrations.forEach(function(registration) {
                  registration.unregister();
                });
              });
            } else {
              navigator.serviceWorker.register('/sw.js');
            }
          }
          window.addEventListener('beforeinstallprompt', function(e) {
            e.preventDefault();
            window.__pwaPrompt = e;
          });
        ` }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          <AuthModalProvider>{children}</AuthModalProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
