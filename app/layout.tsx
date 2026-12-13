import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Analytics } from "@vercel/analytics/next";

/* ──────────────────────────────────────────────
   Fonts
   ────────────────────────────────────────────── */

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Títulos (clase font-display). Solo tiene peso 400: no ponerle font-semibold ni bold.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

/* ──────────────────────────────────────────────
   Metadata
   ────────────────────────────────────────────── */

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Juan Emanuel Olmos — Analista de Sistemas",
    template: "%s | Juan Emanuel Olmos",
  },
  description:
    "Portfolio de Juan Emanuel Olmos. Analista de Sistemas en formación, especializado en React, Next.js y TypeScript. Paraná, Entre Ríos, Argentina.",
  keywords: [
    "analista de sistemas",
    "desarrollador web",
    "react",
    "next.js",
    "typescript",
    "portfolio",
    "argentina",
  ],
  authors: [{ name: "Juan Emanuel Olmos" }],
  openGraph: {
    title: "Juan Emanuel Olmos — Analista de Sistemas",
    description:
      "Portfolio profesional. Analista de Sistemas especializado en React, Next.js y TypeScript.",
    type: "website",
    locale: "es_AR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Juan Emanuel Olmos — Analista de Sistemas",
    description:
      "Portfolio profesional. Analista de Sistemas especializado en React, Next.js y TypeScript.",
  },
};

/* ──────────────────────────────────────────────
   Root Layout
   ────────────────────────────────────────────── */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}>
      <body className="bg-black text-white antialiased">
        <SmoothScroll>
          <Header />
          <main>{children}</main>
          <Footer />
        </SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}
