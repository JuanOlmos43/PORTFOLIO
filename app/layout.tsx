import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Analytics } from "@vercel/analytics/next";
import { META } from "@/data/meta";
import { PERSONAL } from "@/data/personal";
import { URL_SITIO } from "@/lib/sitio";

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

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: {
    default: META.title,
    template: `%s | ${PERSONAL.name}`,
  },
  description: META.description,
  keywords: [...META.keywords],
  authors: [{ name: PERSONAL.name }],
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    siteName: PERSONAL.name,
    title: META.title,
    description: META.description,
    type: "website",
    locale: "es_AR",
  },
  twitter: {
    card: "summary_large_image",
    title: META.title,
    description: META.description,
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
        </SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}
