import type { Metadata } from "next";

/** The desktop was the home until the motion page took `/`. It stays for whoever has the link, and out of search results. */
export const metadata: Metadata = {
  robots: { index: false },
  alternates: { canonical: "/" },
};

export default function DesktopLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
