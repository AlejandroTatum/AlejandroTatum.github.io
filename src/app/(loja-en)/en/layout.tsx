import type { Viewport } from "next";
import { homeMetadata } from "@/components/loja/copy";
import "@/components/loja/cue.css";
import "../../(loja)/loja.css";
import "../../(loja)/screens.css";

export const metadata = homeMetadata("en");

/** The sky of the first scene; the engine changes it with the hour. */
export const viewport: Viewport = { themeColor: "#2f2647" };

/** The home in English has a root layout of its own because the language belongs to <html>. */
export default function LojaEnLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
