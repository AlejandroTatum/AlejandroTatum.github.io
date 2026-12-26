import type { Metadata, Viewport } from "next";
import { shareImage } from "@/lib/constants";
import "./loja.css";
import "./screens.css";

const title = "Alejandro Padilla, Desarrollador Full-Stack";
const description =
  "Alejandro Padilla, Desarrollador Full-Stack en Loja, Ecuador. De un problema de negocio a un sistema en producción.";

export const metadata: Metadata = {
  metadataBase: new URL("https://alejandrotatum.github.io"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "/", images: [shareImage] },
  twitter: { card: "summary_large_image" },
};

/** The sky of the first scene; the engine changes it with the hour. */
export const viewport: Viewport = { themeColor: "#ffb489" };

/** A root layout apart from the one of (desktop): each has its own styles and fonts, and going from one to the other loads a page. */
export default function LojaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
