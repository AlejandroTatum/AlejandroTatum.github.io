import type { Viewport } from "next";
import { homeMetadata } from "@/components/loja/copy";
import "@/components/loja/cue.css";
import "./loja.css";
import "./screens.css";

export const metadata = homeMetadata("es");

/** The sky of the first scene; the engine changes it with the hour. */
export const viewport: Viewport = { themeColor: "#2f2647" };

/** A root layout apart from the one of (desktop): each has its own styles and fonts, and going from one to the other loads a page. */
export default function LojaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
