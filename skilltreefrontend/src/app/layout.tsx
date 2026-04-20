import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google"; // Modern Google betűtípusok
import Script from "next/script";
import "./globals.css";
import ThemeToggle from "@/src/components/layout/ThemeToggle";

// Betűtípusok konfigurálása
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Ez az SEO-hoz kell (Google kereső látni fogja)
export const metadata: Metadata = {
  title: "SkllTree | Növessz tudást",
  description: "A jövő oktatási platformja vizsgaremek projekt.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hu"
      className="scroll-smooth"
      data-scroll-behavior="smooth"
      data-theme="dark"
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased selection:bg-emerald-500/30`}
      >
        <Script id="theme-init" strategy="beforeInteractive">
          {`(() => {
  const STORAGE_KEY = "skilltree-theme";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      document.documentElement.dataset.theme = stored;
      document.documentElement.style.colorScheme = stored;
    }
  } catch {}
})();`}
        </Script>
        <div id="app-shell" className="min-h-screen">
          <div id="app-ui" className="min-h-screen">
            {/* A 'children' helyére töltődnek be az aktuális oldalak (page.tsx fájlok) */}
            <main className="min-h-screen">{children}</main>
          </div>
        </div>

        <ThemeToggle />

        {/* Ide majd később jöhet egy <Footer /> is */}
      </body>
    </html>
  );
}