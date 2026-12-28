import type { Metadata } from "next";
import { shareImage } from "@/lib/constants";

export type Locale = "es" | "en";

/** Each huge line comes in the pieces that the engine moves one by one: one word, or a few that never part. */
const es = {
  title: "Alejandro Padilla, Desarrollador Full-Stack",
  description:
    "Alejandro Padilla, Desarrollador Full-Stack en Loja, Ecuador. De un problema de negocio a un sistema en producción.",
  path: "/",
  image: shareImage,
  other: { href: "/en", lang: "en", short: "EN", label: "EN, read this page in English" },
  write: "Escríbeme",
  cue: ["Desliza", "Sigue", "Seguir bajando"],
  live: "En vivo",
  building: "En desarrollo",
  code: "Código público",
  site: "Ver el sitio",
  source: "Ver el código",
  sample: "Pantalla recreada con datos de ejemplo",
  room: {
    role: "Desarrollador Full-Stack",
    how: "De un problema de negocio a un sistema en producción.",
    free: ["Disponible en remoto, ", "part-time", " o por contrato."],
  },
  ask: { big: ["¿QUIÉN", "PAGÓ?"], how: "Antes, todo estaba en un cuaderno y en Excel." },
  floors: [
    { big: ["LLEGA", "UN PAGO"], how: "Se registra en el portal con su comprobante.", tech: "Next.js" },
    { big: ["SE", "REVISA"], how: "El personal lo valida antes de darlo por bueno.", tech: "FastAPI" },
    { big: ["AVISA", "SOLO"], how: "Los recordatorios de pago salen sin que nadie los escriba.", tech: "Celery y Redis" },
  ],
  cata: "Ahora, pagos, asistencia y ranking en un solo sistema.",
  pennant: {
    big: ["¿QUIÉNES", "SOMOS?"],
    how: "Había que darle identidad a una carrera.",
    now: "Ahora tiene un sitio propio que la directiva publica sin tocar código.",
  },
  cake: {
    big: ["¿CÓMO TE", "RECUERDAN?"],
    how: "Es mi negocio y quería darle identidad a la marca.",
    now: "Ahora tiene un sitio propio, y cada sabor nuevo sale ahí.",
    note: "Panel recreado con datos de ejemplo; la portada es la real",
  },
  painting: {
    big: ["SOLO", "HAY UNA"],
    now: "Una vitrina para obras únicas; cada compra se acuerda con la artista.",
    link: "Ver la vista previa",
    note: "Pantalla recreada de su vista previa",
  },
  jarvis: { big: ["¿Y SIN", "MANOS?"], now: "Un asistente de voz para la PC, hecho en equipo." },
  cat: {
    big: ["¿CUÁL ES", "MÁS RÁPIDO?"],
    now: "Tres detectores, la misma imagen y el tiempo de cada uno.",
    note: "Tiempos de su propio benchmark, medidos en CPU",
  },
  end: {
    big: ["¿QUÉ", "PROBLEMA", "TIENES?"],
    how: "Cuéntamelo y te respondo con el alcance y los primeros pasos.",
    why: [
      ["Tres sistemas en vivo:", " Cata Club, El Horno y ASO."],
      ["Alcance claro", " y entregas cortas."],
      ["Remoto,", " con horas en común con EE. UU."],
    ],
  },
};

const en: typeof es = {
  title: "Alejandro Padilla, Full-Stack Developer",
  description:
    "Alejandro Padilla, Full-Stack Developer in Loja, Ecuador. From a business problem to a system in production.",
  path: "/en",
  image: {
    ...shareImage,
    url: "/og-en.png",
    alt: "Alejandro Padilla's portfolio: his name and his pixel art room at night, in front of the mountains of Loja",
  },
  other: { href: "/", lang: "es", short: "ES", label: "ES, leer esta página en español" },
  write: "Email me",
  cue: ["Scroll", "Keep going", "Keep scrolling"],
  live: "Live",
  building: "In development",
  code: "Public code",
  site: "Visit the site",
  source: "See the code",
  sample: "Recreated screen with sample data; the system is in Spanish",
  room: {
    role: "Full-Stack Developer",
    how: "From a business problem to a system in production.",
    free: ["Available for remote, ", "part-time", " or contract work."],
  },
  ask: { big: ["WHO", "PAID?"], how: "It all used to live in a notebook and in Excel." },
  floors: [
    { big: ["A PAYMENT", "ARRIVES"], how: "It is registered in the portal with its receipt.", tech: "Next.js" },
    { big: ["IT GETS", "CHECKED"], how: "The staff validates it before it counts.", tech: "FastAPI" },
    { big: ["IT SENDS", "REMINDERS"], how: "Payment reminders go out without anyone writing them.", tech: "Celery and Redis" },
  ],
  cata: "Now payments, attendance and ranking live in one system.",
  pennant: {
    big: ["WHO", "ARE WE?"],
    how: "A degree program needed an identity.",
    now: "Now it has its own site, and the board publishes to it without touching code.",
  },
  cake: {
    big: ["HOW ARE YOU", "REMEMBERED?"],
    how: "It is my own business, and I wanted to give the brand an identity.",
    now: "Now it has its own site, and every new flavor shows up there.",
    note: "Recreated panel with sample data; the home page is the real one",
  },
  painting: {
    big: ["THERE IS", "ONLY ONE"],
    now: "A showcase for one-of-a-kind works; each purchase is arranged with the artist.",
    link: "See the preview",
    note: "Screen recreated from its preview",
  },
  jarvis: { big: ["AND WITH", "NO HANDS?"], now: "A voice assistant for the PC, built as a team." },
  cat: {
    big: ["WHICH ONE", "IS FASTEST?"],
    now: "Three detectors, the same image and the time of each one.",
    note: "Times from its own benchmark, measured on a CPU",
  },
  end: {
    big: ["WHAT DO", "YOU NEED", "SOLVED?"],
    how: "Tell me about it and I'll reply with the scope and the first steps.",
    why: [
      ["Three live systems:", " Cata Club, El Horno and ASO."],
      ["Clear scope", " and short deliveries."],
      ["Remote,", " with hours that overlap with the US."],
    ],
  },
};

export const COPY: Record<Locale, typeof es> = { es, en };

export function homeMetadata(locale: Locale): Metadata {
  const { title, description, path, image } = COPY[locale];
  return {
    metadataBase: new URL("https://alejandrotatum.github.io"),
    title,
    description,
    alternates: { canonical: path, languages: { es: "/", en: "/en", "x-default": "/" } },
    openGraph: { title, description, type: "website", url: path, images: [image] },
    twitter: { card: "summary_large_image" },
  };
}
