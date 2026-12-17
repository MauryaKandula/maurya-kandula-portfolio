import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { SITE_URL, withBase } from "@/lib/siteConfig";
import SiteShell from "@/ui/SiteShell";
import "./globals.css";
import "./abyss.css";
import "./ocean.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const baseUrl = SITE_URL.replace(/\/+$/, "");

export const metadata: Metadata = {
  alternates: { canonical: baseUrl + "/" },
  metadataBase: new URL(baseUrl),
  title: {
    default: "Maurya Kandula — Software Engineering · Full-Stack · Applied AI",
    template: "%s | Maurya Kandula",
  },
  description:
    "Engineering the unexpected. Interactive 3D engineering portfolio of Kandula Paul Saketh Maurya (B.Tech CSE, Andhra University): full-stack web systems, native Windows desktop software, applied AI, and WebGL graphics.",
  keywords: [
    "Maurya Kandula",
    "Kandula Paul Saketh Maurya",
    "Software Engineering Portfolio",
    "Full-Stack Developer",
    "Applied AI",
    "Andhra University",
    "Next.js",
    "Three.js",
    "WebGL",
  ],
  referrer: "no-referrer",
  authors: [{ name: "Kandula Paul Saketh Maurya", url: "https://github.com/MauryaKandula" }],
  icons: {
    icon: withBase("/favicon.svg"),
    shortcut: withBase("/favicon.svg"),
  },
  openGraph: {
    type: "website",
    url: baseUrl + "/",
    siteName: "MAURYA / ZERO — Maurya Kandula",
    title: "Maurya Kandula — Software Engineering · Full-Stack · Applied AI",
    description:
      "Real-time GPU fluid simulation, sculptural 3D MK identity, 14 verified engineering projects, 11 technical case studies, and interactive Engineering Lab.",
    images: [
      {
        url: `${baseUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Maurya Kandula — MAURYA / ZERO Interactive Engineering Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Maurya Kandula — Software Engineering · Full-Stack · Applied AI",
    description: "Interactive 3D engineering portfolio with 14 verified projects, 11 case studies, and ATS resume.",
    images: [`${baseUrl}/og-image.png`],
  },
};

export const viewport: Viewport = { themeColor: "#020616", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
