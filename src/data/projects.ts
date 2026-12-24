import type { Locale } from "@/lib/i18n";

export type ProjectCategory = "production" | "academic" | "client";

/** Evidence tier a visitor can verify right now. Every live/production
    claim on the site (hero status line, shell output, about stats) is
    derived from this field, so copy can never outrun the data. */
export type ProjectProof =
  | "client-live" // live client site on its own domain
  | "org-live" // live site of an organization that is not a paying client
  | "public-demo" // publicly reachable demo, not a client production site
  | "upcoming" // real work for someone else, still in development (at most a public preview)
  | "open-source"; // public repository, no hosted instance claimed

/** Screenshot in public/previews: `<src>.png` plus its `<src>-900.png` variant
    from `pnpm images`. Width and height are the full-size file's. */
type ProjectPreview = {
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
};

/** Marks a project as featured. `slug` is the DOM id suffix
    (`project-<slug>`) and the shell's `open <slug>` argument; `aliases` are
    extra words the shell accepts for it. */
type ProjectFeature = {
  slug: string;
  aliases?: string[];
  /** One plain sentence: the project's column opens with it. */
  summary: Record<Locale, string>;
  preview: ProjectPreview;
  /** Technologies its repositories depend on, named as in STACK_TREE. */
  uses: string[];
};

export type Project = {
  title: string;
  category: ProjectCategory;
  proof: ProjectProof;
  /** Optional pixel-art preview illustration served from public/pixel/. */
  image?: string;
  demoUrl?: string;
  sourceUrl?: string;
  /** Second public repository, for projects split in two. */
  extraSource?: { url: string; label: Record<Locale, string> };
  featured?: ProjectFeature;
  /** University coursework, badged as such in the archive. */
  university?: boolean;
  description: Record<Locale, string>;
  context: Record<Locale, string>;
  status: Record<Locale, string>;
  tags: string[];
  highlights: Record<Locale, string[]>;
};

/** Display order everywhere. */
export const projects: Project[] = [
  {
    title: "Cata Club",
    category: "client",
    proof: "client-live",
    demoUrl: "https://cataclub.com/",
    featured: {
      slug: "cataclub",
      uses: [
        "FastAPI", "Celery", "SQLAlchemy", "Pydantic", "Next.js", "React", "Tailwind CSS", "GSAP + Lenis", "PostgreSQL", "Alembic", "Redis", "Cloudinary", "Playwright", "Vitest", "pytest", "Ruff", "Docker Compose", "Caddy", "GitHub Actions", "Prometheus", "TypeScript", "Python", "SQL",
      ],
      summary: {
        en: "Runs a table tennis club: members, payments, attendance and ranking.",
        es: "Lleva un club de tenis de mesa: socios, pagos, asistencia y ranking.",
      },
      preview: {
        src: "cataclub",
        width: 1440,
        height: 900,
        alt: {
          en: "Values section of the CATA CLUB website",
          es: "Sección de valores del sitio de CATA CLUB",
        },
      },
    },
    description: {
      en: "Management system for Loja's table tennis club: memberships, payment validation, attendance and ranking, plus a public site and a members' portal.",
      es: "Sistema de gestión del club de tenis de mesa de Loja: membresías, validación de pagos, asistencia y ranking, más un sitio público y un portal de socios.",
    },
    context: { en: "Client project", es: "Proyecto de cliente" },
    status: {
      en: "Live client system · custom domain",
      es: "Sistema de cliente en vivo · dominio propio",
    },
    tags: ["Next.js", "FastAPI", "PostgreSQL", "Celery", "Docker"],
    highlights: {
      en: [
        "Staff validate payments and take attendance; overdue members lose access after a grace period.",
        "Public site plus a private members' portal with login.",
        "Runs in production on its own domain with versioned releases per deploy.",
      ],
      es: [
        "El personal valida pagos y toma asistencia; los socios en mora pierden acceso tras un período de gracia.",
        "Sitio público más un portal privado de socios con inicio de sesión.",
        "En producción con dominio propio y versiones numeradas por cada despliegue.",
      ],
    },
  },
  {
    title: "El Horno del Pingüino",
    category: "production",
    proof: "client-live",
    image: "/pixel/project-horno-pixel.png",
    demoUrl: "https://elhornodelpinguino.com/",
    featured: {
      slug: "elhornodelpinguino",
      uses: [
        "Next.js API", "Astro", "Next.js", "React", "Tailwind CSS", "GSAP + Lenis", "PostgreSQL", "Prisma", "Cloudinary", "Playwright", "Vitest", "Cloudflare", "TypeScript", "SQL",
      ],
      summary: {
        en: "An artisanal bakery's shop, with a panel the owners run themselves.",
        es: "La tienda de una pastelería artesanal, con un panel que los dueños manejan solos.",
      },
      aliases: ["horno"],
      preview: {
        src: "horno",
        width: 1440,
        height: 900,
        alt: {
          en: "Preview of the El Horno del Pingüino website",
          es: "Vista previa del sitio de El Horno del Pingüino",
        },
      },
    },
    description: {
      en: "Artisanal bakery in Loja: a storefront with catalog, business orders, FAQ and a single WhatsApp ordering flow, plus an admin panel where the owners keep products, banners and FAQ up to date themselves.",
      es: "Pastelería artesanal de Loja: tienda con catálogo, pedidos para negocios, FAQ y un único flujo de pedido por WhatsApp, más un panel de administración donde los dueños mantienen productos, banners y preguntas frecuentes sin depender de mí.",
    },
    context: {
      en: "Client project",
      es: "Proyecto de cliente",
    },
    status: {
      en: "Live client site · custom domain",
      es: "Sitio de cliente en vivo · dominio propio",
    },
    tags: ["Astro", "Next.js", "Prisma", "PostgreSQL", "WhatsApp CTA"],
    highlights: {
      en: [
        "Built the full responsive storefront: catalog, flavors, bulk orders, FAQ and a three-step ordering guide.",
        "The catalog comes from a Next.js + Prisma admin panel; a nightly rebuild publishes the owners' changes with no code edits.",
        "Every section funnels into one WhatsApp CTA, matching how the business closes sales.",
      ],
      es: [
        "Construí la tienda completa y responsive: catálogo, sabores, pedidos al por mayor, FAQ y guía de pedido en tres pasos.",
        "El catálogo sale de un panel de administración en Next.js + Prisma; una reconstrucción nocturna publica los cambios de los dueños sin tocar código.",
        "Cada sección desemboca en un único CTA de WhatsApp, que es como el negocio cierra ventas.",
      ],
    },
  },
  {
    title: "ASO Computación",
    category: "production",
    proof: "org-live",
    demoUrl: "https://aso-computacion-landing.pages.dev/",
    sourceUrl: "https://github.com/aso-computacion-unl/aso-computacion-landing",
    extraSource: {
      url: "https://github.com/aso-computacion-unl/aso-computacion-admin",
      label: { en: "admin panel → github", es: "panel de administración → github" },
    },
    featured: {
      slug: "aso",
      uses: [
        "Next.js API", "Astro", "Next.js", "React", "Tailwind CSS", "GSAP + Lenis", "PostgreSQL", "Prisma", "Cloudinary", "Playwright", "Vitest", "axe", "Cloudflare", "Sentry", "TypeScript", "SQL",
      ],
      summary: {
        en: "The Computer Science students' association site, edited by its own board.",
        es: "El sitio de la asociación de estudiantes de Computación, editado por su propia directiva.",
      },
      preview: {
        src: "aso",
        width: 1440,
        height: 900,
        alt: {
          en: "Student forum section of the ASO Computación website, with sample threads",
          es: "Sección del foro de estudiantes en el sitio de ASO Computación, con hilos de ejemplo",
        },
      },
    },
    description: {
      en: "Public site and admin panel for the Computer Science student association at Universidad Nacional de Loja. The board edits events, news and FAQ in the panel, and the static site rebuilds itself.",
      es: "Sitio público y panel de administración de la asociación de estudiantes de Computación de la Universidad Nacional de Loja. La directiva edita eventos, noticias y preguntas frecuentes en el panel, y el sitio estático se reconstruye solo.",
    },
    context: {
      en: "Student association · public source",
      es: "Asociación estudiantil · código público",
    },
    status: {
      en: "Live site of a student association",
      es: "Sitio en vivo de una asociación estudiantil",
    },
    tags: ["Astro", "Next.js", "Prisma", "PostgreSQL", "GSAP"],
    highlights: {
      en: [
        "The board publishes, schedules and reorders content without touching code.",
        "If the panel is down, the build fails on purpose and the previous site stays online.",
        "The panel also hosts event registration and the student forum.",
      ],
      es: [
        "La directiva publica, programa y reordena el contenido sin tocar código.",
        "Si el panel no responde, la construcción falla a propósito y el sitio anterior sigue en línea.",
        "El panel también aloja las inscripciones a eventos y el foro de estudiantes.",
      ],
    },
  },
  {
    title: "Van Gogh Gallery",
    category: "client",
    proof: "upcoming",
    demoUrl: "https://van-gogh-gallery.aepadillaespinoza.workers.dev/",
    featured: {
      slug: "vangogh",
      uses: [
        "Astro", "GSAP + Lenis", "WebGL2", "Playwright", "Cloudflare", "TypeScript",
      ],
      summary: {
        en: "One-of-a-kind pieces by an artist from Loja, under a painted sky that moves.",
        es: "Obras únicas de una artista de Loja, bajo un cielo pintado que se mueve.",
      },
      preview: {
        src: "vangogh",
        width: 1440,
        height: 900,
        alt: {
          en: "Home page of the Van Gogh Gallery preview, with a drawing framed under a swirling night sky",
          es: "Portada de la vista previa de Van Gogh Gallery, con un dibujo enmarcado bajo un cielo nocturno que gira",
        },
      },
    },
    description: {
      en: "Showcase site for an artist from Loja: one-of-a-kind paintings and drawings under an animated night sky. Buyers arrange each purchase with her over WhatsApp.",
      es: "Sitio vitrina para una artista de Loja: pinturas y dibujos únicos bajo un cielo nocturno animado. Cada compra se acuerda con ella por WhatsApp.",
    },
    context: { en: "Site for a local artist", es: "Sitio para una artista local" },
    status: {
      en: "Preview in development · some artworks are samples",
      es: "Vista previa en desarrollo · algunas obras son de ejemplo",
    },
    tags: ["Astro", "GSAP", "WebGL2", "Playwright"],
    highlights: {
      en: [
        "The home sky is painted in WebGL2 and moves with the pointer.",
        "Devices that can't run it get a simpler canvas sky instead.",
        "Motion comes in three levels: full, light and still.",
      ],
      es: [
        "El cielo de la portada está pintado en WebGL2 y se mueve con el puntero.",
        "Los equipos que no pueden con él reciben un cielo más simple en canvas.",
        "El movimiento tiene tres niveles: completo, liviano y quieto.",
      ],
    },
  },
  {
    title: "Jarvis ESP32",
    category: "academic",
    proof: "open-source",
    sourceUrl: "https://github.com/Jaimewww/jarvis-esp32",
    featured: {
      slug: "jarvis",
      uses: [
        "Gentle Shell", "ODD", "FastAPI", "WebSocket", "pytest", "GitHub Actions", "Textual", "Python",
      ],
      summary: {
        en: "A desktop voice assistant, seen from its terminal interface.",
        es: "Un asistente de voz de escritorio, visto desde su interfaz de terminal.",
      },
      preview: {
        src: "jarvis",
        width: 1440,
        height: 900,
        alt: {
          en: "Jarvis terminal interface: the agent shows WORKING, the voice device shows Listening, and a sample conversation turns the volume up and opens Firefox. Real interface, connected to test servers",
          es: "Interfaz de terminal de Jarvis: el agente aparece en WORKING, el dispositivo de voz en Listening, y una conversación de ejemplo sube el volumen y abre Firefox. Interfaz real, conectada a servidores de prueba",
        },
      },
    },
    description: {
      en: "Desktop voice assistant built as a team: an ESP32-S3 is meant to listen for “Jarvis” while the PC thinks and acts. The backend contract and the terminal UI exist today; the firmware does not yet.",
      es: "Asistente de voz de escritorio hecho en equipo: un ESP32-S3 escuchará «Jarvis» mientras la PC piensa y actúa. Hoy existen el contrato del backend y la interfaz de terminal; el firmware todavía no.",
    },
    context: { en: "Team project · public source", es: "Proyecto en equipo · código público" },
    status: {
      en: "In development · sample conversation, no hardware yet",
      es: "En desarrollo · conversación de ejemplo, todavía sin hardware",
    },
    tags: ["Python", "FastAPI", "Textual", "WebSocket", "ESP32-S3"],
    highlights: {
      en: [
        "Terminal UI connected to the agent daemon and to the backend.",
        "A device simulator runs a full voice turn without the board.",
        "CI runs the backend and host tests plus type checks on every pull request.",
      ],
      es: [
        "Interfaz de terminal conectada al daemon del agente y al backend.",
        "Un simulador del dispositivo hace un turno de voz completo sin la placa.",
        "La CI corre las pruebas del backend y del host y el chequeo de tipos en cada pull request.",
      ],
    },
  },
  {
    title: "YOLO Complexity Lab",
    category: "production",
    proof: "open-source",
    image: "/pixel/project-yolo-pixel.png",
    sourceUrl: "https://github.com/AlejandroTatum/yolo-complexity-lab",
    featured: {
      slug: "yololab",
      uses: [
        "Ultralytics YOLO", "PyTorch", "OpenCV", "Streamlit", "GitHub Actions", "Python",
      ],
      summary: {
        en: "Three object detectors, one image, and how long each one takes.",
        es: "Tres detectores de objetos, una imagen y cuánto tarda cada uno.",
      },
      aliases: ["yolo"],
      preview: {
        src: "yololab",
        width: 1200,
        height: 750,
        alt: {
          en: "YOLO Complexity Lab benchmark charts: latency, FPS and GFLOPs for Faster R-CNN, SSDLite and YOLO11n",
          es: "Gráficas del benchmark de YOLO Complexity Lab: latencia, FPS y GFLOPs de Faster R-CNN, SSDLite y YOLO11n",
        },
      },
    },
    description: {
      en: "Computer-vision lab that benchmarks YOLO11n against Faster R-CNN and SSDLite on the same input — latency, FPS, GFLOPs, parameters — with a live webcam mode and custom weights.",
      es: "Laboratorio de visión por computador que compara YOLO11n con Faster R-CNN y SSDLite sobre la misma entrada — latencia, FPS, GFLOPs y parámetros — con webcam en vivo y pesos propios.",
    },
    context: {
      en: "Public source",
      es: "Código público",
    },
    status: {
      en: "Public code · the hosted demo is offline for now",
      es: "Código público · la demo alojada está fuera de línea por ahora",
    },
    tags: ["Python", "PyTorch", "Streamlit", "YOLO11", "Benchmarking"],
    highlights: {
      en: [
        "Live webcam mode: per-frame latency, FPS and detections through YOLO11n.",
        "Two-stage vs one-stage vs YOLO benchmark with mean/p95 latency, a winners chart and CSV export.",
        "Deployed on Streamlit Cloud with GitHub Actions CI.",
      ],
      es: [
        "Modo webcam en vivo: latencia, FPS y detecciones por frame con YOLO11n.",
        "Benchmark two-stage vs one-stage vs YOLO con latencia media/p95, gráfico de ganadores y exportación CSV.",
        "Desplegado en Streamlit Cloud con CI en GitHub Actions.",
      ],
    },
  },
  {
    title: "academic-report-kit",
    category: "academic",
    proof: "open-source",
    image: "/pixel/project-reports-pixel.png",
    sourceUrl: "https://github.com/AlejandroTatum/academic-report-kit",
    description: {
      en: "Command-line tools and agent skills that turn a teacher's guide and your material into a formatted university report, in PDF or DOCX, with verified references and a check of every requirement.",
      es: "Herramientas de línea de comandos y skills para agentes que convierten la guía del docente y tu material en un informe universitario con formato, en PDF o DOCX, con referencias verificadas y un control de cada requisito.",
    },
    context: { en: "Public source", es: "Código público" },
    status: { en: "Source and setup documented", es: "Código y configuración documentados" },
    tags: ["Python", "LaTeX", "DOCX", "WeasyPrint", "Agent skills"],
    highlights: {
      en: [
        "Finds sources in Crossref and OpenAlex and writes the BibTeX entry from the record.",
        "Checks every reference and reports retracted works.",
        "Turns the guide and the rubric into a list of requirements to verify.",
      ],
      es: [
        "Busca fuentes en Crossref y OpenAlex y escribe la entrada BibTeX desde el registro.",
        "Revisa cada referencia y avisa si un trabajo fue retractado.",
        "Convierte la guía y la rúbrica en una lista de requisitos por verificar.",
      ],
    },
  },
  {
    title: "AlejandroTatum.github.io",
    category: "academic",
    proof: "open-source",
    image: "/pixel/project-portfolio-pixel.png",
    sourceUrl: "https://github.com/AlejandroTatum/AlejandroTatum.github.io",
    description: {
      en: "Bilingual portfolio with a terminal-style dev-mode UI: one typed content model for EN/ES, GSAP ScrollTrigger and Lenis motion with reduced-motion support, static export to GitHub Pages.",
      es: "Portafolio bilingüe con interfaz \"modo dev\" estilo terminal: un modelo de contenido tipado para EN/ES, animación con GSAP ScrollTrigger y Lenis respetando reduced-motion, exportación estática a GitHub Pages.",
    },
    context: { en: "Public full-stack project", es: "Proyecto full-stack público" },
    status: { en: "Source and deployment documented", es: "Código y despliegue documentados" },
    tags: ["Next.js", "TypeScript", "React", "Tailwind CSS", "GitHub Pages"],
    highlights: {
      en: [
        "Supports English and Spanish content from one typed content model.",
        "Uses a responsive interface with accessible semantic sections.",
        "Builds and deploys as a static site through GitHub Pages.",
      ],
      es: [
        "Ofrece contenido en inglés y español desde un modelo de contenido tipado.",
        "Usa una interfaz adaptable con secciones semánticas accesibles.",
        "Se compila y despliega como sitio estático mediante GitHub Pages.",
      ],
    },
  },
  {
    title: "hospital-appointment-inventory",
    category: "academic",
    proof: "open-source",
    sourceUrl: "https://github.com/AlejandroTatum/hospital-appointment-inventory",
    university: true,
    description: {
      en: "Documented Java CLI that models appointment, patient and inventory workflows over hospital-style CSV datasets.",
      es: "CLI documentada en Java que modela flujos de citas, pacientes e inventario sobre datasets CSV de contexto hospitalario.",
    },
    context: { en: "Public Java project", es: "Proyecto Java público" },
    status: { en: "Source and CLI demo documented", es: "Código y demo CLI documentados" },
    tags: [
      "Java 21",
      "Maven",
      "Apache Commons CSV",
      "JUnit 5",
      "Data Structures",
      "Search Algorithms",
      "Sorting Algorithms",
    ],
    highlights: {
      en: [
        "Loads and processes hospital-style CSV datasets.",
        "Compares sorting and search strategies over practical scenarios.",
        "Includes a documented CLI demo and Maven Wrapper setup.",
      ],
      es: [
        "Carga y procesa datasets CSV con contexto hospitalario.",
        "Compara estrategias de ordenamiento y búsqueda en escenarios prácticos.",
        "Incluye demo CLI documentada y configuración con Maven Wrapper.",
      ],
    },
  },
  {
    title: "siged",
    category: "academic",
    proof: "open-source",
    sourceUrl: "https://github.com/AlejandroTatum/siged",
    university: true,
    description: {
      en: "Coursework implementation of a SIGED-style school management system: Django backend and React client, built against a real reference system.",
      es: "Implementación de curso de un sistema de gestión escolar estilo SIGED: backend en Django y cliente en React, construido sobre un sistema de referencia real.",
    },
    context: { en: "Public academic project", es: "Proyecto académico público" },
    status: { en: "Source and setup documented", es: "Código y configuración documentados" },
    tags: ["Django", "React", "Python", "Education Management"],
    highlights: {
      en: [
        "Implements an education management domain following a SIGED-style reference system.",
        "Separates a Django backend from a React client interface.",
        "Built as graded coursework against a real reference system.",
      ],
      es: [
        "Implementa un dominio de gestión educativa siguiendo un sistema de referencia estilo SIGED.",
        "Separa un backend en Django de una interfaz cliente en React.",
        "Construido como trabajo de curso evaluado sobre un sistema de referencia real.",
      ],
    },
  },
  {
    title: "hmm-speech-recognition-research",
    category: "academic",
    proof: "open-source",
    sourceUrl: "https://github.com/AlejandroTatum/hmm-speech-recognition-research",
    university: true,
    description: {
      en: "Literature review of HMM-based speech recognition and its evolution toward hybrid and deep models, typeset as a reproducible LaTeX document.",
      es: "Revisión bibliográfica del reconocimiento de voz basado en HMM y su evolución hacia modelos híbridos y profundos, compuesta como documento LaTeX reproducible.",
    },
    context: { en: "Public academic research", es: "Investigación académica pública" },
    status: {
      en: "Research document and references documented",
      es: "Documento de investigación y referencias documentados",
    },
    tags: ["Research", "HMM", "Speech Recognition", "LaTeX"],
    highlights: {
      en: [
        "Reviews the foundations of Hidden Markov Models for speech recognition.",
        "Traces the evolution from classic HMM pipelines to hybrid and deep models.",
        "Typeset as a reproducible LaTeX research document.",
      ],
      es: [
        "Revisa los fundamentos de los Modelos Ocultos de Markov para reconocimiento de voz.",
        "Traza la evolución desde pipelines HMM clásicos hacia modelos híbridos y profundos.",
        "Compuesto como documento de investigación reproducible en LaTeX.",
      ],
    },
  },
  {
    title: "search-algorithms-java",
    category: "academic",
    proof: "open-source",
    sourceUrl: "https://github.com/AlejandroTatum/search-algorithms-java",
    university: true,
    description: {
      en: "Java academic project implementing sequential and binary search over arrays and linked lists using CSV datasets.",
      es: "Proyecto académico en Java que implementa búsqueda secuencial y binaria sobre arreglos y listas enlazadas usando datasets CSV.",
    },
    context: { en: "Public Java academic project", es: "Proyecto académico Java público" },
    status: { en: "Source and setup documented", es: "Código y configuración documentados" },
    tags: ["Java", "Data Structures", "Search Algorithms", "CSV"],
    highlights: {
      en: [
        "Implements sequential and binary search over arrays and linked lists.",
        "Loads CSV datasets to compare search behavior on real data.",
        "Structured as a documented academic exercise.",
      ],
      es: [
        "Implementa búsqueda secuencial y binaria sobre arreglos y listas enlazadas.",
        "Carga datasets CSV para comparar el comportamiento de búsqueda con datos reales.",
        "Estructurado como un ejercicio académico documentado.",
      ],
    },
  },
];

export type FeaturedProject = Project & { featured: ProjectFeature };

export const featuredProjects = projects.filter((p): p is FeaturedProject => Boolean(p.featured));
export const archivedProjects = projects.filter((p) => !p.featured);

/** Singular/plural wording per proof tier, in the order the summary lists
    them. "open-source" stays out: it claims nothing live. */
const PROOF_LABELS: Array<{ proof: ProjectProof; one: Record<Locale, string>; many: Record<Locale, string> }> = [
  {
    proof: "client-live",
    one: { en: "client site live", es: "sitio de cliente en vivo" },
    many: { en: "client sites live", es: "sitios de cliente en vivo" },
  },
  {
    proof: "org-live",
    one: { en: "organization site live", es: "sitio de organización en vivo" },
    many: { en: "organization sites live", es: "sitios de organización en vivo" },
  },
  {
    proof: "public-demo",
    one: { en: "public demo", es: "demo pública" },
    many: { en: "public demos", es: "demos públicas" },
  },
  {
    proof: "upcoming",
    one: { en: "site in development", es: "sitio en desarrollo" },
    many: { en: "sites in development", es: "sitios en desarrollo" },
  },
];

/** "2 client sites live", "1 public demo"… — the one source for the hero
    status line, the about stats and the shell's `projects`. Tiers with no
    project are left out. */
export function proofSummary(locale: Locale): string[] {
  return PROOF_LABELS.flatMap(({ proof, one, many }) => {
    const count = projects.filter((p) => p.proof === proof).length;
    return count > 0 ? [`${count} ${(count === 1 ? one : many)[locale]}`] : [];
  });
}
