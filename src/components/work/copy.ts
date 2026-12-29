import type { Metadata } from "next";
import { shareImage } from "@/lib/constants";

export type Locale = "es" | "en";

const es = {
  title: "Alejandro Padilla: digitalizo negocios",
  description: "Alejandro Padilla digitaliza negocios: la página que atrae clientes y el sistema que ordena el trabajo. Míralos funcionando.",
  path: "/work",
  home: { href: "/" },
  other: { href: "/en/work", lang: "en", label: "English" },
  claim: "Digitalizo negocios.",
  who: "Creo la página que atrae a tus clientes y el sistema que ordena el trabajo de cada día.",
  cue: ["Desliza", "Sigue", "Seguir bajando"],
  write: "Escríbeme",
  cv: "Descargar CV",
  landings: [
    { id: "horno", slug: "elhornodelpinguino", name: "El Horno del Pingüino", line: "Mi repostería. La página abre el antojo y el pedido llega por WhatsApp.", visit: "Abrir la página", film: "Recorrido por la landing de El Horno del Pingüino" },
    { id: "vg", slug: "vangogh", name: "Van Gogh Gallery", line: "La galería de una artista. Cada obra tiene su propio cielo y se pide por WhatsApp.", visit: "Abrir la vista previa", film: "Recorrido por la landing de Van Gogh Gallery" },
    { id: "cata", slug: "cataclub", name: "Cata Club", line: "Un club que dejó el cuaderno y el Excel. Hoy la inscripción y los comprobantes llegan en línea.", visit: "Abrir la página", film: "Recorrido por la landing de Cata Club" },
  ],
  inside: {
    title: "Y por dentro, socios, pagos y asistencia en un solo lugar.",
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
  terms: "Trabajo en remoto desde Loja, Ecuador, part‑time o por contrato.",
};

const en: typeof es = {
  title: "Alejandro Padilla: I take businesses digital",
  description: "Alejandro Padilla takes businesses digital: the page that brings customers in and the system that keeps the work in order. See them running.",
  path: "/en/work",
  home: { href: "/en" },
  other: { href: "/work", lang: "es", label: "Español" },
  claim: "I take businesses digital.",
  who: "I build the page that brings your customers in, and the system that keeps the daily work in order.",
  cue: ["Scroll", "Keep going", "Keep scrolling"],
  write: "Email me",
  cv: "Download CV",
  landings: [
    { id: "horno", slug: "elhornodelpinguino", name: "El Horno del Pingüino", line: "My own bakery. The page builds the craving and the order arrives on WhatsApp.", visit: "Open the page", film: "A tour of the El Horno del Pingüino landing page" },
    { id: "vg", slug: "vangogh", name: "Van Gogh Gallery", line: "An artist's gallery. Each work has its own sky and is ordered on WhatsApp.", visit: "Open the preview", film: "A tour of the Van Gogh Gallery landing page" },
    { id: "cata", slug: "cataclub", name: "Cata Club", line: "A club that left the notebook and Excel behind. Sign-ups and payment receipts now arrive online.", visit: "Open the page", film: "A tour of the Cata Club landing page" },
  ],
  inside: {
    title: "And inside, members, payments and attendance in one place.",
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
  terms: "I work remotely from Loja, Ecuador, part‑time or on contract.",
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
