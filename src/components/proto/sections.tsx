"use client";

import { useRef } from "react";
import { FaJava } from "react-icons/fa6";
import {
  FiActivity,
  FiArchive,
  FiBookOpen,
  FiBox,
  FiCheckSquare,
  FiCpu,
  FiDatabase,
  FiEye,
  FiGitBranch,
  FiLayers,
  FiPlay,
  FiRadio,
  FiShare2,
  FiTerminal,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";
import {
  SiArchlinux,
  SiAstro,
  SiCaddy,
  SiCelery,
  SiCloudflare,
  SiCloudinary,
  SiCplusplus,
  SiDocker,
  SiEspressif,
  SiExpo,
  SiFastapi,
  SiGithubactions,
  SiGo,
  SiNextdotjs,
  SiOpencv,
  SiPostgresql,
  SiPrisma,
  SiPrometheus,
  SiPydantic,
  SiPytest,
  SiPython,
  SiPytorch,
  SiReact,
  SiRedis,
  SiRuff,
  SiSentry,
  SiStreamlit,
  SiTailwindcss,
  SiTypescript,
  SiVitest,
} from "react-icons/si";
import type { IconType } from "react-icons";
import { prefersReducedMotion, useGSAP } from "@/lib/gsap";
import type { Locale } from "@/lib/i18n";
import { bindTerminalReveals, typeInto } from "@/components/proto/terminal";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { ContactPrompt } from "@/components/proto/ContactPrompt";
import { SHELL_HELP_ROWS } from "@/components/proto/commands";
import { useProtoContext } from "@/components/proto/ProtoContext";

/* ------------------------------------------------------------------ */
/* shared bits                                                         */
/* ------------------------------------------------------------------ */

const uiCopy = {
  en: {
    bootCmd: "./lights-on",
    heroCmd: "whoami --verbose",
    heroHeadline: "From a business problem to a system in production.",
    ctaProjects: "./view-projects",
    ctaContact: "./contact",
    flagLabel: "Flag of Ecuador (pixel art)",
    roomTitle: "room.blend — lit live, touch things",
    roomLabel:
      "Pixel-art room at night: a desk with two monitors, an arched window with the moon and a cat asleep on a round rug. The light follows the pointer.",
    room: {
      trophy: "Cata Club →",
      penguin: "El Horno del Pingüino →",
      cake: "El Horno del Pingüino →",
      pennant: "ASO Computación →",
      painting: "Van Gogh Gallery →",
      jarvis: "Jarvis ESP32 →",
      cat: "cat 0.98 · YOLO Lab →",
      portrait: "about me →",
      shelf: "stack →",
      screens: "terminal →",
      window: "contact →",
      lamp: "on / off",
    },
    aboutCmd: "cat about.md",
    aboutTitle: "about.md — read-only",
    stackCmd: "open ~/stack",
    stackComment: "# visual mode",
    projectsCmd: "ls ~/featured",
    openShort: "open site",
    moreLabel: "more about it",
    previousProject: "previous project",
    nextProject: "next project",
    stackUsedIn: "in use at",
    stackTitle: "stack branches",
    gentleName: "ODD + Gentle Shell",
    gentleComment: "how I build every day: agents do, evidence proves, I decide",
    liveTag: "— live",
    previewTag: "— preview",
    demoTag: "— demo",
    sourceLink: "source → github",
    archiveHint: (count: number) => `${count} more projects, for the curious.`,
    archiveDir: ".archive/",
    contactCmd: "contact --interactive",
    contactTitle: "visitor@alejandro:~ — live prompt",
    terminalCmd: "ssh guest@alejandro",
    terminalComment: "# interactive",
    terminalTitle: "guest@alejandro — live shell",
    guideTitle: "commands — cheat sheet",
    footerNote: "next.js · gsap · lenis · canvas",
  },
  es: {
    bootCmd: "./encender-luces",
    heroCmd: "whoami --verbose",
    heroHeadline: "De un problema de negocio a un sistema en producción.",
    ctaProjects: "./ver-proyectos",
    ctaContact: "./contacto",
    flagLabel: "Bandera del Ecuador (pixel art)",
    roomTitle: "cuarto.blend — luz en vivo, toca las cosas",
    roomLabel:
      "Cuarto en pixel art de noche: un escritorio con dos monitores, una ventana en arco con la luna y un gato dormido sobre una alfombra redonda. La luz sigue al puntero.",
    room: {
      trophy: "Cata Club →",
      penguin: "El Horno del Pingüino →",
      cake: "El Horno del Pingüino →",
      pennant: "ASO Computación →",
      painting: "Van Gogh Gallery →",
      jarvis: "Jarvis ESP32 →",
      cat: "gato 0.98 · YOLO Lab →",
      portrait: "sobre mí →",
      shelf: "stack →",
      screens: "terminal →",
      window: "contacto →",
      lamp: "prender / apagar",
    },
    aboutCmd: "cat sobre-mi.md",
    aboutTitle: "sobre-mi.md — solo lectura",
    stackCmd: "open ~/stack",
    stackComment: "# modo visual",
    projectsCmd: "ls ~/destacados",
    openShort: "abrir sitio",
    moreLabel: "más detalles",
    previousProject: "proyecto anterior",
    nextProject: "proyecto siguiente",
    stackUsedIn: "en uso en",
    stackTitle: "ramas del stack",
    gentleName: "ODD + Gentle Shell",
    gentleComment: "así construyo cada día: los agentes hacen, la evidencia prueba, yo decido",
    liveTag: "— en vivo",
    previewTag: "— vista previa",
    demoTag: "— demo",
    sourceLink: "código → github",
    archiveHint: (count: number) => `${count} proyectos más, para los curiosos.`,
    archiveDir: ".archive/",
    contactCmd: "contacto --interactivo",
    contactTitle: "visitante@alejandro:~ — prompt en vivo",
    terminalCmd: "ssh guest@alejandro",
    terminalComment: "# interactiva",
    terminalTitle: "guest@alejandro — shell en vivo",
    guideTitle: "comandos — guía rápida",
    footerNote: "next.js · gsap · lenis · canvas",
  },
} as const;

/** Ecuador tricolor in pixel-art form. The simplified coat of arms — condor
    over the oval with sky and Chimborazo — is what separates it from
    Colombia's plain tricolor. */
function EcuadorFlag({
  className = "proto-flag",
  label,
}: {
  className?: string;
  label: string;
}) {
  const GOLD = "#FCD116";
  const SKY = "#8FBEE8";
  const SNOW = "#EDF3F8";
  const GREEN = "#3E8948";
  const DARK = "#3B2F2F";

  // Emblem cells on a 12×8 pixel grid (each cell renders 2×2 viewBox units).
  const emblem: Array<[number, number, string]> = [
    // condor perched on top of the oval
    [5, 1, DARK],
    [6, 1, DARK],
    [4, 2, DARK],
    [7, 2, DARK],
    // oval ring
    [5, 2, GOLD],
    [6, 2, GOLD],
    [4, 3, GOLD],
    [7, 3, GOLD],
    [4, 4, GOLD],
    [7, 4, GOLD],
    [5, 5, GOLD],
    [6, 5, GOLD],
    // interior: sky, snowcap and the green mountain
    [5, 3, SKY],
    [6, 3, SNOW],
    [5, 4, GREEN],
    [6, 4, GREEN],
  ];

  return (
    <svg viewBox="0 0 24 16" className={className} role="img" aria-label={label}>
      <rect width="24" height="8" fill="#FFDD00" />
      <rect y="8" width="24" height="4" fill="#034EA2" />
      <rect y="12" width="24" height="4" fill="#ED1C24" />
      {emblem.map(([x, y, fill]) => (
        <rect key={`${x}-${y}`} x={x * 2} y={y * 2} width="2" height="2" fill={fill} />
      ))}
    </svg>
  );
}

/** A terminal command line. Sections pass `heading` so the line doubles as
    the section's `h2` — same pixels, real document outline (h1 hero → h2
    per section). The hero keeps a plain div because its h1 is the heading. */
function CommandLine({ cmd, comment, heading = false }: { cmd: string; comment?: string; heading?: boolean }) {
  const commentRef = useRef<HTMLSpanElement>(null);
  const retypingRef = useRef(false);

  const retypeComment = () => {
    const el = commentRef.current;
    if (!el || !comment || retypingRef.current || prefersReducedMotion()) return;
    if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches) return;
    retypingRef.current = true;
    typeInto(el, comment, 0.4).eventCallback("onComplete", () => {
      retypingRef.current = false;
    });
  };

  const line = (
    <>
      <span className="cmd-prompt" aria-hidden="true">
        $
      </span>
      <span className="cmd-text" data-typed data-typed-text={cmd}>
        {cmd}
      </span>
      {comment ? (
        <span className="cmd-comment" ref={commentRef}>
          {comment}
        </span>
      ) : null}
    </>
  );

  if (heading) {
    return <h2 className="cmd-line" onMouseEnter={retypeComment}>{line}</h2>;
  }
  return <div className="cmd-line" onMouseEnter={retypeComment}>{line}</div>;
}

/** Shared scroll-reveal wiring for the below-the-fold sections. */
function useSectionReveals(locale: Locale) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      return bindTerminalReveals(section);
    },
    { scope: sectionRef, dependencies: [locale], revertOnUpdate: true },
  );

  return sectionRef;
}

/* ------------------------------------------------------------------ */
/* 2 · open ~/stack — visual capability explorer                       */
/* ------------------------------------------------------------------ */

const STACK_ICONS: Record<string, IconType> = {
  "Gentle Shell": FiTerminal,
  ODD: FiCheckSquare,
  Engram: FiArchive,
  Subagents: FiGitBranch,
  "Agent Skills": FiBookOpen,
  MCP: FiShare2,
  TypeScript: SiTypescript,
  Python: SiPython,
  SQL: FiDatabase,
  Go: SiGo,
  "C++": SiCplusplus,
  Java: FaJava,
  "Next.js": SiNextdotjs,
  React: SiReact,
  Astro: SiAstro,
  "Tailwind CSS": SiTailwindcss,
  "GSAP + Lenis": FiZap,
  WebGL2: FiBox,
  "React Native": SiExpo,
  FastAPI: SiFastapi,
  Celery: SiCelery,
  SQLAlchemy: FiLayers,
  Pydantic: SiPydantic,
  WebSocket: FiRadio,
  "Next.js API": SiNextdotjs,
  PostgreSQL: SiPostgresql,
  Prisma: SiPrisma,
  Alembic: FiTrendingUp,
  Redis: SiRedis,
  Cloudinary: SiCloudinary,
  "Ultralytics YOLO": FiCpu,
  PyTorch: SiPytorch,
  OpenCV: SiOpencv,
  Streamlit: SiStreamlit,
  ESP32: SiEspressif,
  Textual: FiTerminal,
  SimPy: FiActivity,
  Playwright: FiPlay,
  Vitest: SiVitest,
  pytest: SiPytest,
  axe: FiEye,
  Ruff: SiRuff,
  "Docker Compose": SiDocker,
  Caddy: SiCaddy,
  "GitHub Actions": SiGithubactions,
  Cloudflare: SiCloudflare,
  Sentry: SiSentry,
  Prometheus: SiPrometheus,
  "Arch Linux": SiArchlinux,
};

/**
 * What his repositories depend on today (read from their manifests and compose
 * files on 2026-12-24), plus the way he works with agents. The `uses` list of
 * each featured project in projects.ts ties an item to the work it is in.
 */
const STACK_TREE: Array<{ slug: string; subtitle: Record<Locale, string>; items: string[] }> = [
  {
    slug: "agents",
    subtitle: {
      en: "Organic Driven Development in Gentle Shell: agents explore, build and verify with evidence. I decide.",
      es: "Organic Driven Development en Gentle Shell: los agentes exploran, construyen y verifican con evidencia. Yo decido.",
    },
    items: ["Gentle Shell", "ODD", "Engram", "Subagents", "Agent Skills", "MCP"],
  },
  {
    slug: "backend",
    subtitle: { en: "APIs, background jobs and live connections", es: "APIs, tareas en segundo plano y conexiones en vivo" },
    items: ["FastAPI", "Celery", "SQLAlchemy", "Pydantic", "Next.js API", "WebSocket"],
  },
  {
    slug: "frontend",
    subtitle: { en: "Sites, panels and apps people enjoy using", es: "Sitios, paneles y apps que da gusto usar" },
    items: ["Next.js", "React", "Astro", "Tailwind CSS", "GSAP + Lenis", "WebGL2", "React Native"],
  },
  {
    slug: "data",
    subtitle: { en: "Models, migrations, queues and files", es: "Modelos, migraciones, colas y archivos" },
    items: ["PostgreSQL", "Prisma", "Alembic", "Redis", "Cloudinary"],
  },
  {
    slug: "quality",
    subtitle: { en: "What works today keeps working tomorrow", es: "Lo que hoy funciona sigue funcionando mañana" },
    items: ["Playwright", "Vitest", "pytest", "axe", "Ruff"],
  },
  {
    slug: "operations",
    subtitle: { en: "Shipping it, watching it and keeping it up", es: "Publicarlo, vigilarlo y mantenerlo en pie" },
    items: ["Docker Compose", "Caddy", "GitHub Actions", "Cloudflare", "Sentry", "Prometheus", "Arch Linux"],
  },
  {
    slug: "lab",
    subtitle: { en: "Vision, hardware, terminals and simulation", es: "Visión, hardware, terminales y simulación" },
    items: ["Ultralytics YOLO", "PyTorch", "OpenCV", "Streamlit", "ESP32", "Textual", "SimPy"],
  },
  {
    slug: "languages",
    subtitle: { en: "The ones these projects are written in", es: "Con los que están escritos estos proyectos" },
    items: ["TypeScript", "Python", "SQL", "Go", "Java", "C++"],
  },
];

/* ------------------------------------------------------------------ */
/* 4 · ssh guest@alejandro — the interactive guest shell                */
/* ------------------------------------------------------------------ */

/** The cheat sheet reads straight off the shared curated overview — the
    same rows plain `help` prints — so it can never drift from the guest
    shell's real command set. */
const GUIDE_COMMANDS = SHELL_HELP_ROWS;

function TerminalSection({ locale }: { locale: Locale }) {
  const ui = uiCopy[locale];
  const sectionRef = useSectionReveals(locale);
  const { runShellCommand } = useProtoContext();

  return (
    <section ref={sectionRef} id="terminal" data-proto-section tabIndex={-1} className="workspace ws-terminal">
      <TerminalWindow title={ui.terminalTitle} animated className="shell-window">
        <div className="tui-body proto-term-body">
          <CommandLine cmd={ui.terminalCmd} comment={ui.terminalComment} heading />
          <ContactPrompt locale={locale} />
          <div className="shell-keys" role="group" aria-label={ui.guideTitle}>
            {GUIDE_COMMANDS.map((command) => (
              <button
                key={command.id}
                type="button"
                title={command.hint[locale]}
                onClick={() => runShellCommand?.(command.id === "help-open-project" ? "open cataclub" : command.label[locale])}
              >
                {command.id === "help-open-project" ? "open cataclub" : command.label[locale]}
              </button>
            ))}
          </div>
        </div>
      </TerminalWindow>
    </section>
  );
}

export {
  CommandLine,
  EcuadorFlag,
  useSectionReveals,
  STACK_ICONS,
  TerminalSection,
  uiCopy,
  STACK_TREE,
};
