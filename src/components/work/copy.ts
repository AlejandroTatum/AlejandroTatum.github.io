import type { Metadata } from "next";
import { shareImage } from "@/lib/constants";

export type Locale = "es" | "en";

type Shot = { image: string; alt: string };
type Module = Shot & { name: string; does: string; phone?: string };
type Step = { name: string; does: string; alone?: boolean };
type Case = Shot & {
  slug: string;
  state: string;
  link?: string;
  problem: string;
  part: string;
  tech: string;
  flowLabel: string;
  flow: Step[];
  modules?: Module[];
  pair?: Module[];
  note?: string;
  more: { title: string; text: string }[];
};

/** Every figure here has its source in the project's own repository: odd/tasks/work-page.md, S5. */
const es = {
  title: "Alejandro Padilla, desarrollador full-stack: trabajo",
  description:
    "Tres sistemas de Alejandro Padilla, desarrollador full-stack con Python y TypeScript: qué resuelven, cómo están hechos y qué decidió.",
  path: "/work",
  home: { href: "/", label: "Portada" },
  other: { href: "/en/work", lang: "en", label: "English" },
  cv: "Descargar CV (PDF)",
  mail: "Correo",
  intro:
    "Desarrollador full-stack en Loja, Ecuador (UTC−5). Llevo sistemas del problema a producción con Python y TypeScript.",
  free: "Disponible en remoto, part‑time o por contrato.",
  cases: [
    {
      slug: "cataclub",
      image: "cata-landing",
      alt: "Portada del sitio público de Cata Club",
      state: "En producción",
      problem: "Un club de tenis de mesa llevaba socios, pagos y asistencia en un cuaderno y en Excel. Ahora todo está en un solo sistema.",
      part: "Soy el autor principal: backend, interfaz, despliegue y mantenimiento.",
      tech: "FastAPI, PostgreSQL, Celery, Redis, Next.js, TypeScript, Docker",
      modules: [
        { image: "cata-panel", alt: "Panel de administración de Cata Club", name: "Panel", does: "Lo que espera hoy: comprobantes por revisar, clases por pasar lista y membresías sin activar." },
        { image: "cata-pagos", alt: "Módulo de pagos de Cata Club", name: "Pagos", does: "Las transferencias llegan con su comprobante y el personal las valida antes de darlas por buenas." },
        { image: "cata-miembros", alt: "Lista de miembros de Cata Club", name: "Miembros", does: "Quién está activo, quién venció y a quién falta validarle un pago." },
        { image: "cata-asistencia", alt: "Módulo de asistencia de Cata Club", name: "Asistencia", does: "Presentes, tardanzas y ausencias de cada clase, con el resumen del mes." },
        { image: "cata-reportes", alt: "Informe de pagos de Cata Club", name: "Informes", does: "Pagos, asistencia y registros entre dos fechas, listos para descargar en PDF o Excel." },
        { image: "cata-portal", phone: "cata-portal-movil", alt: "Portal del socio de Cata Club", name: "Portal del socio", does: "El jugador o su representante ve su carnet, su mensualidad y su asistencia sin preguntar a nadie." },
      ],
      note: "Pantallas del sistema real con datos de ejemplo. Las personas de la portada están difuminadas.",
      flowLabel: "Arquitectura de Cata Club",
      flow: [
        { name: "Caddy", does: "Única entrada pública" },
        { name: "Next.js", does: "Interfaz y sesión" },
        { name: "FastAPI", does: "Reglas del club" },
        { name: "PostgreSQL", does: "Socios, pagos, asistencia" },
        { name: "Celery y Redis", does: "Aparte: avisos y tareas programadas", alone: true },
      ],
      more: [
        { title: "Cómo elegí el servidor", text: "Medí el servidor real antes de abrirlo. Con 50 usuarios simulados y pausas de 15 a 30 segundos, el 95 % de las respuestas llegó en menos de 1 segundo y sin errores. Con uso intenso se satura cerca de 30. Elegí una CPU y dejé previsto el paso a dos." },
        { title: "Dos cobros al mismo tiempo", text: "Dos cobros en efectivo a la vez podían aprobar dos períodos. Apareció en revisión, antes de publicar. El arreglo pasó 2.000 pares simultáneos sin duplicar ninguno y sale en la próxima versión." },
        { title: "Siempre se puede volver atrás", text: "Cada versión en producción lleva su identificador exacto, nunca «la última». Si algo falla, se sabe a cuál volver." },
      ],
    },
    {
      slug: "elhornodelpinguino",
      image: "horno-landing",
      alt: "Portada de El Horno del Pingüino",
      state: "En producción",
      problem: "Productos y precios estaban repartidos en publicaciones e historias. Ahora se editan en un panel y salen en el sitio.",
      part: "Es mi negocio. Hice el sitio, el panel, la base de datos y el despliegue.",
      tech: "Astro, Next.js, TypeScript, Prisma, PostgreSQL",
      pair: [
        { image: "horno-panel-productos", alt: "Lista de productos en el panel de El Horno", name: "El panel", does: "Productos, precios y disponibilidad, sin tocar código." },
        { image: "horno-catalogo", alt: "Catálogo de sabores en el sitio de El Horno", name: "El sitio", does: "Lo publicado en el panel, listo para pedir por WhatsApp." },
      ],
      flowLabel: "Arquitectura de El Horno del Pingüino",
      flow: [
        { name: "PostgreSQL", does: "Datos del catálogo" },
        { name: "Panel y API en Next.js", does: "Productos y precios" },
        { name: "Reconstrucción", does: "Al publicar y cada día" },
        { name: "Sitio en Astro", does: "Páginas estáticas" },
      ],
      more: [
        { title: "Por qué el sitio es estático", text: "Carga sin depender del servidor del panel, que en el plan gratuito se duerme. A cambio, los cambios no aparecen al instante: hay que esperar a que el sitio se reconstruya." },
        { title: "El formulario que se borraba solo", text: "Si el servidor rechazaba un campo, se borraban todos los demás. React 19 limpia los campos al terminar la acción; pasé el formulario a estado controlado." },
      ],
    },
    {
      slug: "vangogh",
      image: "vg-inicio",
      alt: "Portada de Van Gogh Gallery, con su cielo nocturno pintado",
      state: "Vista previa",
      link: "Ver la vista previa",
      problem: "Una vitrina para una artista que vende piezas únicas, bajo un cielo pintado que se mueve.",
      part: "Diseño y desarrollo del sitio. Aún no tiene panel ni base de datos.",
      tech: "Astro, TypeScript, WebGL2, GSAP, Playwright",
      pair: [
        { image: "vg-obras", alt: "Página de obras de Van Gogh Gallery", name: "Las obras", does: "Cada pieza con su técnica y si sigue disponible." },
        { image: "vg-detalle", alt: "Detalle de una obra en Van Gogh Gallery", name: "Una obra", does: "La compra se acuerda con la artista por WhatsApp." },
      ],
      note: "Vista previa con algunas obras de ejemplo.",
      flowLabel: "Arquitectura de Van Gogh Gallery",
      flow: [
        { name: "Sitio en Astro", does: "Cielo en WebGL2, con imagen fija de respaldo" },
        { name: "WhatsApp", does: "Trato directo con la artista" },
      ],
      more: [
        { title: "Por qué no tiene carrito", text: "De cada obra hay una sola, y la compra se acuerda con la artista. Una pasarela de pago sumaba costo sin resolver nada todavía." },
        { title: "El cielo quieto en iPhone", text: "Safari informa 4 núcleos y el sitio lo tomaba por un equipo lento. Cambié la detección y ahora vigila los cuadros por segundo. En un iPhone real llegó a 60." },
      ],
    },
  ] as Case[],
  about: {
    title: "Experiencia y estudios",
    items: [
      { name: "KadCoding", when: "Sep 2026 a hoy", text: "Desarrollador full-stack en un equipo de tres. En DentalKad, en producción, hice toda la interfaz para consultorios dentales. En GymKad, en desarrollo, hice desde cero el motor que arma rutinas de ejercicio y rediseñé la web." },
      { name: "Universidad Nacional de Loja", when: "En curso", text: "Carrera de Computación. Diseño de software, sistemas operativos y complejidad computacional." },
      { name: "Cómo trabajo", text: "Programo con agentes de IA. Yo defino el problema, reviso el código y pido pruebas antes de publicar." },
    ],
  },
  end: "Si esto encaja con tu equipo, escríbeme.",
};

const en: typeof es = {
  title: "Alejandro Padilla, full-stack developer: work",
  description:
    "Three systems by Alejandro Padilla, full-stack developer with Python and TypeScript: what they solve, how they are built and what he decided.",
  path: "/en/work",
  home: { href: "/en", label: "Home" },
  other: { href: "/work", lang: "es", label: "Español" },
  cv: "Download CV (PDF)",
  mail: "Email",
  intro:
    "Full-stack developer in Loja, Ecuador (UTC−5). I take systems from the problem to production with Python and TypeScript.",
  free: "Available for remote, part‑time or contract work.",
  cases: [
    {
      slug: "cataclub",
      image: "cata-landing",
      alt: "Home page of the public Cata Club site",
      state: "In production",
      problem: "A table tennis club kept its members, payments and attendance in a notebook and in Excel. Now it all lives in one system.",
      part: "I am the main author: backend, interface, deployment and maintenance.",
      tech: "FastAPI, PostgreSQL, Celery, Redis, Next.js, TypeScript, Docker",
      modules: [
        { image: "cata-panel", alt: "Cata Club admin dashboard", name: "Dashboard", does: "What is waiting today: receipts to review, classes to take attendance for and memberships to activate." },
        { image: "cata-pagos", alt: "Cata Club payments module", name: "Payments", does: "Transfers arrive with their receipt, and the staff validates them before they count." },
        { image: "cata-miembros", alt: "Cata Club member list", name: "Members", does: "Who is active, who has expired and who has a payment to validate." },
        { image: "cata-asistencia", alt: "Cata Club attendance module", name: "Attendance", does: "Present, late and absent in each class, with the summary of the month." },
        { image: "cata-reportes", alt: "Cata Club payments report", name: "Reports", does: "Payments, attendance and registrations between two dates, ready to download as PDF or Excel." },
        { image: "cata-portal", phone: "cata-portal-movil", alt: "Cata Club member portal", name: "Member portal", does: "Players or their guardians see their card, monthly fee and attendance without asking anyone." },
      ],
      note: "Screens of the real system, in Spanish, with sample data. The people on its home page are blurred.",
      flowLabel: "Cata Club architecture",
      flow: [
        { name: "Caddy", does: "The only public entry" },
        { name: "Next.js", does: "Interface and session" },
        { name: "FastAPI", does: "The club's rules" },
        { name: "PostgreSQL", does: "Members, payments, attendance" },
        { name: "Celery and Redis", does: "Apart: reminders and scheduled jobs", alone: true },
      ],
      more: [
        { title: "How I chose the server", text: "I measured the real server before opening it. With 50 simulated users pausing 15 to 30 seconds, 95% of the responses took under 1 second, with no errors. Under heavy use it saturates near 30. I chose one CPU and planned the move to two." },
        { title: "Two charges at the same time", text: "Two cash charges at once could approve two periods. It came up in review, before release. The fix went through 2,000 simultaneous pairs without a single duplicate and ships in the next version." },
        { title: "There is always a way back", text: "Every version in production carries its exact identifier, never “latest”. If something fails, it is clear which one to go back to." },
      ],
    },
    {
      slug: "elhornodelpinguino",
      image: "horno-landing",
      alt: "Home page of El Horno del Pingüino",
      state: "In production",
      problem: "Products and prices were scattered across posts and stories. Now they are edited in a panel and appear on the site.",
      part: "It is my own bakery. I built the site, the panel, the database and the deployment.",
      tech: "Astro, Next.js, TypeScript, Prisma, PostgreSQL",
      pair: [
        { image: "horno-panel-productos", alt: "Product list in the El Horno panel", name: "The panel", does: "Products, prices and availability, without touching code." },
        { image: "horno-catalogo", alt: "Flavors on the El Horno site", name: "The site", does: "What the panel publishes, ready to order on WhatsApp." },
      ],
      flowLabel: "El Horno del Pingüino architecture",
      flow: [
        { name: "PostgreSQL", does: "Catalog data" },
        { name: "Next.js panel and API", does: "Products and prices" },
        { name: "Rebuild", does: "On publish and every day" },
        { name: "Astro site", does: "Static pages" },
      ],
      more: [
        { title: "Why the site is static", text: "It loads without depending on the panel's server, which sleeps on the free plan. In exchange, changes are not instant: they wait for the site to rebuild." },
        { title: "The form that cleared itself", text: "If the server rejected one field, all the others were cleared. React 19 resets the fields when the action ends, so I moved the form to controlled state." },
      ],
    },
    {
      slug: "vangogh",
      image: "vg-inicio",
      alt: "Home page of Van Gogh Gallery, with its painted night sky",
      state: "Preview",
      link: "See the preview",
      problem: "A showcase for an artist who sells one-of-a-kind pieces, under a painted sky that moves.",
      part: "Design and development of the site. It has no panel or database yet.",
      tech: "Astro, TypeScript, WebGL2, GSAP, Playwright",
      pair: [
        { image: "vg-obras", alt: "Works page of Van Gogh Gallery", name: "The works", does: "Each piece with its technique and whether it is still available." },
        { image: "vg-detalle", alt: "One work in Van Gogh Gallery", name: "One work", does: "The purchase is arranged with the artist on WhatsApp." },
      ],
      note: "Preview with some sample works.",
      flowLabel: "Van Gogh Gallery architecture",
      flow: [
        { name: "Astro site", does: "WebGL2 sky, with a still image as fallback" },
        { name: "WhatsApp", does: "Straight to the artist" },
      ],
      more: [
        { title: "Why there is no cart", text: "There is only one of each work, and the purchase is arranged with the artist. A payment gateway added cost and solved nothing yet." },
        { title: "The still sky on iPhone", text: "Safari reports 4 cores, so the site took it for a slow device. I changed the detection and it now watches the frame rate. On a real iPhone it reached 60." },
      ],
    },
  ],
  about: {
    title: "Experience and education",
    items: [
      { name: "KadCoding", when: "Sep 2026 to today", text: "Full-stack developer in a team of three. On DentalKad, in production, I built the whole interface for dental practices. On GymKad, in development, I built the engine that puts workout routines together from scratch and redesigned the web app." },
      { name: "Universidad Nacional de Loja", when: "In progress", text: "Computer Science degree. Software design, operating systems and computational complexity." },
      { name: "How I work", text: "I program with AI agents. I define the problem, review the code and require tests before release." },
    ],
  },
  end: "If this fits your team, write to me.",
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
