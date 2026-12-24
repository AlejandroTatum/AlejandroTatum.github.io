import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Press_Start_2P } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./terminal.css";

// Pixel display font of the /pixel route. Not preloaded: the home never uses it.
const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
  display: "swap",
  preload: false,
});

// The desktop's two voices: Atkinson for reading, IosevkaTerm for the terminal,
// the clock and headings. Both self-hosted at build time for the static export.
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

const iosevka = localFont({
  src: [
    { path: "./fonts/IosevkaTerm-Light.woff2", weight: "300" },
    { path: "./fonts/IosevkaTerm-Regular.woff2", weight: "400" },
    { path: "./fonts/IosevkaTerm-SemiBold.woff2", weight: "600" },
    { path: "./fonts/IosevkaTerm-Bold.woff2", weight: "700" },
  ],
  variable: "--font-iosevka",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://alejandrotatum.github.io"),
  title: "Alejandro Padilla · Full-Stack Developer",
  description:
    "Full-stack developer in Ecuador building FastAPI and Next.js systems on PostgreSQL, with LLM automation and computer vision where they remove real work. Open to part-time and contract roles, remote with US-timezone overlap.",
  keywords: [
    "Alejandro Padilla",
    "full-stack developer",
    "Python developer",
    "FastAPI",
    "Next.js",
    "TypeScript",
    "applied AI",
    "remote developer",
    "Ecuador",
  ],
  openGraph: {
    title: "Alejandro Padilla · Full-Stack Developer",
    description:
      "FastAPI · Next.js · PostgreSQL · Docker · applied AI. Client work, public code, open to part-time and contract roles.",
    type: "website",
    url: "https://alejandrotatum.github.io/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Alejandro Padilla's portfolio: a tiled desktop with a pixel-art room at night",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#191724",
};

// Static export serves one HTML for both routes; Spanish is the root
// route's rendered default, so lang must say "es". The pixel route (English
// default) corrects document.documentElement.lang at runtime.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${pressStart.variable} ${atkinson.variable} ${iosevka.variable}`}>
      <body>{children}</body>
    </html>
  );
}
