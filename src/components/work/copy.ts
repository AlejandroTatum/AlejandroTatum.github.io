import type { Metadata } from "next";
import { shareImage } from "@/lib/constants";

export type Locale = "es" | "en";

const es = {
  title: "Alejandro Padilla: digitalizo negocios",
  description: "Alejandro Padilla digitaliza negocios: landings que se mueven y los sistemas que trabajan detrás. Míralos funcionando.",
  path: "/work",
  home: { href: "/" },
  other: { href: "/en/work", lang: "en", label: "English" },
  claim: "Digitalizo negocios.",
  who: "Hago landings que se mueven y los sistemas que trabajan detrás.",
  write: "Escríbeme",
  cv: "Descargar CV",
  landings: [
    { id: "horno", slug: "elhornodelpinguino", name: "El Horno del Pingüino", line: "Repostería artesanal. Cada sabor cambia la página, y el catálogo se edita desde su panel.", visit: "Verla en vivo", film: "Recorrido por la landing de El Horno del Pingüino" },
    { id: "vg", slug: "vangogh", name: "Van Gogh Gallery", line: "Las obras de una artista, bajo un cielo pintado que gira.", visit: "Ver la vista previa", film: "Recorrido por la landing de Van Gogh Gallery" },
    { id: "cata", slug: "cataclub", name: "Cata Club", line: "Un club de tenis de mesa que dejó el cuaderno y el Excel.", visit: "Verla en vivo", film: "Recorrido por la landing de Cata Club" },
  ],
  inside: {
    title: "Detrás, el sistema que lleva socios, pagos y asistencia.",
    open: "Ver el sistema",
    note: "Datos de ejemplo. Toca una pantalla para verla en grande.",
    screens: [
      { image: "cata-panel", name: "Panel" },
      { image: "cata-pagos", name: "Pagos" },
      { image: "cata-miembros", name: "Miembros" },
      { image: "cata-asistencia", name: "Asistencia" },
      { image: "cata-reportes", name: "Informes" },
      { image: "cata-portal", name: "Portal del socio" },
    ],
  },
  close: "¿Hablamos?",
  terms: "Desde Loja, Ecuador. Remoto, part‑time o por contrato.",
};

const en: typeof es = {
  title: "Alejandro Padilla: I take businesses digital",
  description: "Alejandro Padilla takes businesses digital: landing pages that move and the systems that work behind them. See them running.",
  path: "/en/work",
  home: { href: "/en" },
  other: { href: "/work", lang: "es", label: "Español" },
  claim: "I take businesses digital.",
  who: "I make landing pages that move, and the systems that work behind them.",
  write: "Email me",
  cv: "Download CV",
  landings: [
    { id: "horno", slug: "elhornodelpinguino", name: "El Horno del Pingüino", line: "A small bakery. Every flavor changes the page, and the catalog is edited from its panel.", visit: "See it live", film: "A tour of the El Horno del Pingüino landing page" },
    { id: "vg", slug: "vangogh", name: "Van Gogh Gallery", line: "An artist's works, under a painted sky that turns.", visit: "See the preview", film: "A tour of the Van Gogh Gallery landing page" },
    { id: "cata", slug: "cataclub", name: "Cata Club", line: "A table tennis club that left the notebook and Excel behind.", visit: "See it live", film: "A tour of the Cata Club landing page" },
  ],
  inside: {
    title: "Behind it, the system that runs members, payments and attendance.",
    open: "See the system",
    note: "Sample data; the system is in Spanish. Tap a screen to see it full size.",
    screens: [
      { image: "cata-panel", name: "Dashboard" },
      { image: "cata-pagos", name: "Payments" },
      { image: "cata-miembros", name: "Members" },
      { image: "cata-asistencia", name: "Attendance" },
      { image: "cata-reportes", name: "Reports" },
      { image: "cata-portal", name: "Member portal" },
    ],
  },
  close: "Let's talk.",
  terms: "From Loja, Ecuador. Remote, part‑time or contract.",
};

export const COPY: Record<Locale, typeof es> = { es, en };

export function workMetadata(locale: Locale): Metadata {
  const { title, description, path } = COPY[locale];
  const image = locale === "es" ? shareImage : { ...shareImage, url: "/og-en.png", alt: "Alejandro Padilla's portfolio" };
  return {
    metadataBase: new URL("https://alejandrotatum.github.io"),
    title,
    description,
    alternates: { canonical: path, languages: { es: "/work", en: "/en/work" } },
    openGraph: { title, description, type: "website", url: path, images: [image] },
    twitter: { card: "summary_large_image" },
  };
}
