import type { Viewport } from "next";
import { workMetadata } from "@/components/work/copy";
import "@/components/loja/cue.css";
import "@/components/work/work.css";

export const metadata = workMetadata("en");
export const viewport: Viewport = { themeColor: "#191724" };

/** A root layout of its own: none of the styles of the home or the desktop reach this page. */
export default function WorkLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
