"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FaGitAlt, FaGithub, FaHtml5, FaJava, FaLinux } from "react-icons/fa6";
import {
  FiCheckSquare,
  FiCloud,
  FiCpu,
  FiDatabase,
  FiFilePlus,
  FiFileText,
  FiGlobe,
  FiLayers,
  FiMail,
  FiPlay,
  FiServer,
  FiTerminal,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";
import {
  SiAstro,
  SiCaddy,
  SiCelery,
  SiDjango,
  SiDocker,
  SiElixir,
  SiFastapi,
  SiGithubactions,
  SiNextdotjs,
  SiOpencv,
  SiPlotly,
  SiPostgresql,
  SiPrisma,
  SiPytest,
  SiPython,
  SiPytorch,
  SiReact,
  SiRedis,
  SiStreamlit,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import type { IconType } from "react-icons";
import { prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { copy, type Locale } from "@/lib/i18n";
import {
  archivedProjects,
  featuredProjects,
  projects,
  proofSummary,
  type FeaturedProject,
  type Project,
  type ProjectProof,
} from "@/data/projects";
import { siteConfig } from "@/lib/constants";
import { bindTerminalReveals, typeInto } from "@/components/proto/terminal";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { NightView } from "@/components/proto/room/NightView";
import { ContactPrompt } from "@/components/proto/ContactPrompt";
import { SHELL_HELP_ROWS } from "@/components/proto/commands";
import { LojaClock } from "@/components/proto/LojaClock";
import { GithubSignal } from "@/components/proto/GithubSignal";
import { useProtoContext } from "@/components/proto/ProtoContext";

/* ------------------------------------------------------------------ */
/* shared bits                                                         */
/* ------------------------------------------------------------------ */

/** Display host for a project link, derived from the data URL so the link
    and its visible label can never drift apart. */
function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

const uiCopy = {
  en: {
    heroCmd: "whoami --verbose",
    heroComment: "# profile",
    heroHeadline: "From a business problem to a system in production.",
    heroShort:
      "I design, build and run the whole piece: API, database, frontend and deployment.",
    ctaProjects: "./view-projects",
    ctaContact: "./contact",
    portraitTitle: "alejandro.png — pixel viewer",
    flagLabel: "Flag of Ecuador (pixel art)",
    sysinfo: [
      { key: "stack", value: "FastAPI · Next.js · PostgreSQL · Docker" },
      { key: "ai", value: "LLM · agents · YOLO" },
      { key: "base", value: "Ecuador · remote · US hours" },
    ],
    roomTitle: "room.canvas — drawn in code",
    roomLabel:
      "Pixel-art room at night: a desk with two monitors, an arched window with the moon and a cat asleep on a round rug. The light follows the pointer.",
    roomHint: "move your pointer or finger: the light follows",
    roomSpots: [
      { spot: "shelf", href: "#stack", label: "bookshelf → stack" },
      { spot: "screens", href: "#terminal", label: "monitors → terminal" },
      { spot: "poster", href: "#about", label: "poster → about" },
      { spot: "window", href: "#contact", label: "window → contact" },
      { spot: "penguin", href: "#project-elhornodelpinguino", label: "penguin → its bakery" },
    ],
    roomCat: "prrr",
    roomKeys: [
      ["o", "overview"],
      ["?", "shortcuts"],
      ["⌘K", "commands"],
    ],
    heroStatusOnline: "online",
    heroStatusCommit: (relative: string) => `last commit: ${relative}`,
    aboutCmd: "cat about.md",
    aboutComment: "# trajectory",
    aboutTitle: "about.md — read-only",
    clockTitle: "clock",
    statsTitle: "trajectory",
    statsCmd: "wc -l ~/trajectory/*",
    aboutLede: "Computer Science student at Universidad Nacional de Loja (Ecuador).",
    aboutChips: ["es native · en b1"],
    stackCmd: "open ~/stack",
    stackComment: "# visual mode",
    stackTitle: "stack — capability explorer",
    stackToggle: "ls",
    stackCollapse: "cd ..",
    gentleName: "gentle-ai",
    gentleComment: "spec-driven dev workflow I use daily",
    projectsCmd: "ls ~/featured",
    projectsComment: "# client work first",
    projectsTitle: "featured — selected work",
    openSite: "open",
    openShort: "open site",
    liveTag: "— live",
    previewTag: "— preview",
    demoTag: "— demo",
    openSourceTag: "open source",
    sourceLink: "source → github",
    uniBadge: "university work",
    archiveHint: (count: number) => `# ${count} more entries — for the curious`,
    revealLabel: "ls -a ~/projects",
    hideLabel: "ls ~/projects",
    archiveDir: ".archive/",
    contactCmd: "contact --interactive",
    contactComment: "# write me",
    contactTitle: "visitor@alejandro:~ — live prompt",
    terminalCmd: "ssh guest@alejandro",
    terminalComment: "# interactive",
    terminalTitle: "guest@alejandro — live shell",
    guideTitle: "commands — cheat sheet",
    guideHint: "type them in the shell →",
    footerNote: "next.js · gsap · lenis · canvas",
  },
  es: {
    heroCmd: "whoami --verbose",
    heroComment: "# perfil",
    heroHeadline: "De un problema de negocio a un sistema en producción.",
    heroShort:
      "Diseño, construyo y opero la pieza completa: API, base de datos, frontend y despliegue.",
    ctaProjects: "./ver-proyectos",
    ctaContact: "./contacto",
    portraitTitle: "alejandro.png — visor de píxeles",
    flagLabel: "Bandera del Ecuador (pixel art)",
    sysinfo: [
      { key: "stack", value: "FastAPI · Next.js · PostgreSQL · Docker" },
      { key: "ia", value: "LLM · agentes · YOLO" },
      { key: "base", value: "Ecuador · remoto · horario EE. UU." },
    ],
    roomTitle: "cuarto.canvas — dibujado en código",
    roomLabel:
      "Cuarto en pixel art de noche: un escritorio con dos monitores, una ventana en arco con la luna y un gato dormido sobre una alfombra redonda. La luz sigue al puntero.",
    roomHint: "mueve el puntero o el dedo: la luz lo sigue",
    roomSpots: [
      { spot: "shelf", href: "#stack", label: "librero → stack" },
      { spot: "screens", href: "#terminal", label: "monitores → terminal" },
      { spot: "poster", href: "#about", label: "póster → sobre-mi" },
      { spot: "window", href: "#contact", label: "ventana → contacto" },
      { spot: "penguin", href: "#project-elhornodelpinguino", label: "pingüino → su horno" },
    ],
    roomCat: "prrr",
    roomKeys: [
      ["o", "vista general"],
      ["?", "atajos"],
      ["⌘K", "comandos"],
    ],
    heroStatusOnline: "en línea",
    heroStatusCommit: (relative: string) => `último commit: ${relative}`,
    aboutCmd: "cat sobre-mi.md",
    aboutComment: "# trayectoria",
    aboutTitle: "sobre-mi.md — solo lectura",
    clockTitle: "reloj",
    statsTitle: "trayectoria",
    statsCmd: "wc -l ~/trayectoria/*",
    aboutLede: "Estudiante de Computación en la Universidad Nacional de Loja (Ecuador).",
    aboutChips: ["es nativo · en b1"],
    stackCmd: "open ~/stack",
    stackComment: "# modo visual",
    stackTitle: "stack — explorador de capacidades",
    stackToggle: "ls",
    stackCollapse: "cd ..",
    gentleName: "gentle-ai",
    gentleComment: "flujo spec-driven que uso a diario",
    projectsCmd: "ls ~/destacados",
    projectsComment: "# trabajo de cliente primero",
    projectsTitle: "destacados — selección",
    openSite: "abrir",
    openShort: "abrir sitio",
    liveTag: "— en vivo",
    previewTag: "— vista previa",
    demoTag: "— demo",
    openSourceTag: "código abierto",
    sourceLink: "código → github",
    uniBadge: "trabajo universitario",
    archiveHint: (count: number) => `# ${count} entradas más — para los curiosos`,
    revealLabel: "ls -a ~/proyectos",
    hideLabel: "ls ~/proyectos",
    archiveDir: ".archive/",
    contactCmd: "contacto --interactivo",
    contactComment: "# escríbeme",
    contactTitle: "visitante@alejandro:~ — prompt en vivo",
    terminalCmd: "ssh guest@alejandro",
    terminalComment: "# interactiva",
    terminalTitle: "guest@alejandro — shell en vivo",
    guideTitle: "comandos — guía rápida",
    guideHint: "escríbelos en la shell →",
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
/* 1 · cat about.md — the portrait beside the trajectory               */
/* ------------------------------------------------------------------ */

const GLOG_ROWS: Array<{ icon: IconType; color: string }> = [
  { icon: FiServer, color: "var(--iris)" },
  { icon: FiCpu, color: "var(--foam)" },
  { icon: FiMail, color: "var(--text)" },
];

function AboutSection({ locale }: { locale: Locale }) {
  const t = copy[locale].about;
  const ui = uiCopy[locale];
  const sectionRef = useSectionReveals(locale);

  const stats = [
    `${projects.length} ${locale === "en" ? "projects" : "proyectos"}`,
    `${STACK_TREE[1].items.length} ${locale === "en" ? "languages" : "lenguajes"}`,
    ...proofSummary(locale),
  ];

  return (
    <section ref={sectionRef} id="about" data-proto-section tabIndex={-1} className="workspace ws-about">
      <TerminalWindow
        animated
        className="about-portrait"
        title={
          <>
            {ui.portraitTitle}
            <EcuadorFlag className="proto-flag" label={ui.flagLabel} />
          </>
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/pixel/alejandro-pixel-portrait-900.png"
          srcSet="/pixel/alejandro-pixel-portrait-480.png 480w, /pixel/alejandro-pixel-portrait-900.png 900w, /pixel/alejandro-pixel-portrait-1400.png 1400w"
          sizes="(max-width: 999px) 92vw, 560px"
          width={900}
          height={672}
          loading="lazy"
          decoding="async"
          alt={copy[locale].hero.heroImageAlt}
        />
      </TerminalWindow>
      <TerminalWindow title={ui.aboutTitle} animated>
        <div className="tui-body about-body">
          <CommandLine cmd={ui.aboutCmd} comment={ui.aboutComment} heading />
          <p className="proto-about-lede">{ui.aboutLede}</p>
          <div className="proto-glog">
            {t.timeline.map((item, index) => {
              const meta = GLOG_ROWS[index % GLOG_ROWS.length];
              const NodeIcon = meta.icon;
              return (
                <div key={item.title} className="glog-row">
                  <span className="glog-rail" aria-hidden="true">
                    <span className="glog-node" style={{ "--node": meta.color } as CSSProperties}>
                      <NodeIcon />
                    </span>
                    {index < t.timeline.length - 1 ? <span className="glog-line" /> : null}
                  </span>
                  <div>
                    <span className="glog-title">{item.title}</span>
                    <span className="glog-detail">{item.detail}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="proto-proj-tags">
            {ui.aboutChips.map((chip) => (
              <span key={chip} className="proto-tag">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </TerminalWindow>
      <TerminalWindow title={ui.clockTitle} animated>
        <LojaClock locale={locale} />
      </TerminalWindow>
      <TerminalWindow title={ui.statsTitle} animated>
        <div className="tui-body about-stats">
          <p className="about-stats-cmd">{ui.statsCmd}</p>
          <ul>
            {stats.map((stat) => {
              const [count, ...words] = stat.split(" ");
              return (
                <li key={stat}>
                  <span>{count}</span> {words.join(" ")}
                </li>
              );
            })}
          </ul>
          <GithubSignal locale={locale} />
        </div>
      </TerminalWindow>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2 · open ~/stack — visual capability explorer                       */
/* ------------------------------------------------------------------ */

const STACK_ICONS: Record<string, IconType> = {
  // automation-ai
  "AI Agents": FiCpu,
  "Report Automation": FiFileText,
  "Document Generation": FiFilePlus,
  "Validation Workflows": FiCheckSquare,
  // languages
  Python: SiPython,
  TypeScript: SiTypescript,
  JavaScript: FiFileText,
  Elixir: SiElixir,
  Java: FaJava,
  SQL: FiDatabase,
  // frontend
  "Next.js": SiNextdotjs,
  React: SiReact,
  Astro: SiAstro,
  "Tailwind CSS": SiTailwindcss,
  "GSAP + Lenis": FiZap,
  "HTML + CSS": FaHtml5,
  // backend
  FastAPI: SiFastapi,
  Django: SiDjango,
  DRF: FiLayers,
  Phoenix: FiCloud,
  LiveView: FiZap,
  Celery: SiCelery,
  // data
  PostgreSQL: SiPostgresql,
  SQLAlchemy: FiLayers,
  Alembic: FiTrendingUp,
  Prisma: SiPrisma,
  Ecto: FiDatabase,
  Redis: SiRedis,
  // computer vision
  PyTorch: SiPytorch,
  "Ultralytics YOLO": FiCpu,
  OpenCV: SiOpencv,
  Streamlit: SiStreamlit,
  Plotly: SiPlotly,
  // quality
  Playwright: FiPlay,
  Vitest: FiCheckSquare,
  pytest: SiPytest,
  // devops
  Git: FaGitAlt,
  GitHub: FaGithub,
  Docker: SiDocker,
  "Docker Compose": FiLayers,
  Caddy: SiCaddy,
  "GitHub Actions": SiGithubactions,
  "GitHub Pages": FiGlobe,
  Linux: FaLinux,
};

/**
 * Capability tree derived from the actual apps in ~/devwork/apps — every tile
 * is backed by real code (cata_club, horno, siged, app-inventario, yolo-lab,
 * academic-report-flow, this portfolio). Design-phase experiments stay
 * out on purpose.
 */
const STACK_TREE: Array<{ slug: string; subtitle: Record<Locale, string>; items: string[] }> = [
  {
    slug: "automation-ai",
    subtitle: { en: "workflows, agents and document systems", es: "flujos, agentes y sistemas documentales" },
    items: ["AI Agents", "Report Automation", "Document Generation", "Validation Workflows"],
  },
  {
    slug: "languages",
    subtitle: { en: "typed, scripted and functional", es: "tipados, scripting y funcional" },
    items: ["Python", "TypeScript", "JavaScript", "Elixir", "Java", "SQL"],
  },
  {
    slug: "frontend",
    subtitle: { en: "interfaces and full-stack apps", es: "interfaces y apps full-stack" },
    items: ["Next.js", "React", "Astro", "Tailwind CSS", "GSAP + Lenis", "HTML + CSS"],
  },
  {
    slug: "backend",
    subtitle: { en: "APIs, async jobs and services", es: "APIs, tareas asíncronas y servicios" },
    items: ["FastAPI", "Django", "DRF", "Phoenix", "LiveView", "Celery"],
  },
  {
    slug: "data",
    subtitle: { en: "persistence, migrations and queues", es: "persistencia, migraciones y colas" },
    items: ["PostgreSQL", "SQLAlchemy", "Alembic", "Prisma", "Ecto", "Redis"],
  },
  {
    slug: "computer-vision",
    subtitle: { en: "detection, benchmarking and visual apps", es: "detección, benchmarking y apps visuales" },
    items: ["PyTorch", "Ultralytics YOLO", "OpenCV", "Streamlit", "Plotly"],
  },
  {
    slug: "quality",
    subtitle: { en: "e2e, unit and integration tests", es: "tests e2e, unitarios y de integración" },
    items: ["Playwright", "Vitest", "pytest"],
  },
  {
    slug: "devops",
    subtitle: { en: "ship, serve and deploy", es: "desplegar, servir y publicar" },
    items: ["Git", "GitHub", "Docker", "Docker Compose", "Caddy", "GitHub Actions", "GitHub Pages", "Linux"],
  },
];

const GROUP_COLORS = ["var(--iris)", "var(--foam)"];

/** Every group can be folded behind a per-group `ls` / `cd ..` toggle,
    mirroring the archive pattern. Below 768px only the first groups start
    expanded; wider viewports start with everything open. */
const MOBILE_EXPANDED_COUNT = 3;
const ALL_SLUGS = STACK_TREE.map((group) => group.slug);
const MOBILE_DEFAULT_SLUGS = ALL_SLUGS.slice(0, MOBILE_EXPANDED_COUNT);
const MOBILE_QUERY = "(max-width: 767px)";

function StackSection({ locale }: { locale: Locale }) {
  const ui = uiCopy[locale];
  const sectionRef = useSectionReveals(locale);
  // Server and initial client render both expand everything — matches ≥768px
  // behavior exactly, so there is no hydration mismatch. The effect below
  // narrows it down once we know the real viewport.
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => new Set(ALL_SLUGS));

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const applyDefault = (isMobile: boolean) => {
      setExpandedGroups(new Set(isMobile ? MOBILE_DEFAULT_SLUGS : ALL_SLUGS));
    };
    applyDefault(mql.matches);
    const onChange = (event: MediaQueryListEvent) => applyDefault(event.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const toggleGroup = (slug: string) => {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <section ref={sectionRef} id="stack" data-proto-section tabIndex={-1} className="workspace ws-stack">
      <TerminalWindow title={ui.stackTitle} animated className="ws-strip">
        <div className="tui-body ws-strip-body">
          <CommandLine cmd={ui.stackCmd} comment={ui.stackComment} heading />
          <p className="stack-core">
            <FiZap aria-hidden="true" />
            <strong>{ui.gentleName}</strong> <span>{ui.gentleComment}</span>
          </p>
        </div>
      </TerminalWindow>

      {STACK_TREE.map((group, groupIndex) => {
        const isExpanded = expandedGroups.has(group.slug);
        return (
          <TerminalWindow
            key={group.slug}
            animated
            className={`stack-${group.slug}`}
            title={
              <>
                <span className="tree-dir">{group.slug}/</span>
                <button
                  type="button"
                  className="proto-chip-btn stack-toggle"
                  onClick={() => toggleGroup(group.slug)}
                  aria-expanded={isExpanded}
                  aria-label={`${isExpanded ? ui.stackCollapse : ui.stackToggle} ${group.slug}`}
                >
                  {isExpanded ? ui.stackCollapse : ui.stackToggle}
                </button>
              </>
            }
          >
            <div
              className="tui-body stack-group"
              style={{ "--grp": GROUP_COLORS[groupIndex % GROUP_COLORS.length] } as CSSProperties}
            >
              <p className="stack-subtitle"># {group.subtitle[locale]}</p>
              {isExpanded ? (
                <ul className="stack-items">
                  {group.items.map((item) => {
                    const Icon = STACK_ICONS[item] ?? FiTerminal;
                    return (
                      <li key={item}>
                        <Icon aria-hidden="true" />
                        {item}
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </TerminalWindow>
        );
      })}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3 · ls ~/featured — featured cards + hidden .archive                 */
/* ------------------------------------------------------------------ */

function ProjectRow({ project, locale, dim }: { project: Project; locale: Locale; dim?: boolean }) {
  const t = copy[locale].projects;
  const ui = uiCopy[locale];
  return (
    <article className={dim ? "proto-proj is-dim" : "proto-proj"}>
      <div className="proto-proj-head">
        <h3 className="proto-proj-name">{project.title}</h3>
        {project.university ? <span className="proto-uni-badge">{ui.uniBadge}</span> : null}
        {project.context[locale] ? <span className="proto-proj-ctx">{project.context[locale]}</span> : null}
      </div>
      <p className="proto-proj-desc">{project.description[locale]}</p>
      <span className="proto-proj-status">{project.status[locale]}</span>
      {project.tags.length > 0 ? (
        <div className="proto-proj-tags">
          {project.tags.map((tag) => (
            <span key={tag} className="proto-tag">
              {tag}
            </span>
          ))}
        </div>
      ) : null}
      {project.demoUrl || project.sourceUrl ? (
        <div className="proto-proj-links">
          {project.demoUrl ? (
            <a className="text-link" href={project.demoUrl} target="_blank" rel="noreferrer">
              {t.liveDemo}
            </a>
          ) : null}
          {project.sourceUrl ? (
            <a className="text-link" href={project.sourceUrl} target="_blank" rel="noreferrer">
              {t.sourceCode}
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

/** What the preview's title bar claims about a link, per proof tier. */
const PROOF_TAG = {
  "client-live": "liveTag",
  "org-live": "liveTag",
  upcoming: "previewTag",
  "public-demo": "demoTag",
  "open-source": null,
} as const satisfies Record<ProjectProof, string | null>;

function FeaturedCard({ project, locale }: { project: FeaturedProject; locale: Locale }) {
  const ui = uiCopy[locale];
  const { slug, preview, panel } = project.featured;
  const host = project.demoUrl ? hostOf(project.demoUrl) : project.title;
  const tagKey = PROOF_TAG[project.proof];
  const isLive = tagKey === "liveTag";
  // Systems running for a client get the big tiles.
  const isLarge = project.proof === "client-live";

  return (
    <article id={`project-${slug}`} className={isLarge ? "proj-tile is-large" : "proj-tile"}>
      <TerminalWindow
        animated
        title={
          <>
            <span className="tui-title-text">{host}</span>
            {tagKey ? <span>{ui[tagKey]}</span> : null}
          </>
        }
      >
        {preview ? (
          <div className="proj-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/previews/${preview.src}-900.png`}
              srcSet={`/previews/${preview.src}-900.png 900w, /previews/${preview.src}.png ${preview.width}w`}
              sizes={isLarge ? "(max-width: 999px) 92vw, 700px" : "(max-width: 699px) 92vw, (max-width: 1199px) 46vw, 350px"}
              width={preview.width}
              height={preview.height}
              loading="lazy"
              decoding="async"
              alt={preview.alt[locale]}
            />
          </div>
        ) : (
          <dl className="proj-panel">
            {panel[locale].map((row) => (
              <div key={row.name}>
                <dt>{row.name}</dt>
                <dd>{row.detail}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="tui-body proj-body">
          <div className="proto-proj-head">
            <h3 className="proto-proj-name">{project.title}</h3>
            <span className="proto-proj-ctx">{project.context[locale]}</span>
          </div>
          <p className="proto-proj-desc">{project.description[locale]}</p>
          <p className={isLive ? "proto-proj-status is-live" : "proto-proj-status"}>
            {isLive ? <span className="proto-live-dot" aria-hidden="true" /> : null}
            {project.status[locale]}
          </p>
          <div className="proto-proj-tags">
            {project.tags.map((tag) => (
              <span key={tag} className="proto-tag">
                {tag}
              </span>
            ))}
            {project.sourceUrl ? <span className="proto-tag is-open">{ui.openSourceTag}</span> : null}
          </div>
          <div className="proj-links">
            {project.demoUrl ? (
              <a className="btn" href={project.demoUrl} target="_blank" rel="noreferrer">
                {isLarge ? `${ui.openSite} ${host}` : ui.openShort} ↗
              </a>
            ) : null}
            {project.sourceUrl ? (
              <a className="text-link" href={project.sourceUrl} target="_blank" rel="noreferrer">
                {ui.sourceLink}
              </a>
            ) : null}
            {project.sourceUrl && project.extraSource ? (
              <a className="text-link" href={project.extraSource.url} target="_blank" rel="noreferrer">
                {project.extraSource.label[locale]}
              </a>
            ) : null}
          </div>
        </div>
      </TerminalWindow>
    </article>
  );
}

function ProjectsSection({ locale }: { locale: Locale }) {
  const ui = uiCopy[locale];
  const sectionRef = useSectionReveals(locale);
  const [showArchive, setShowArchive] = useState(false);

  return (
    <section ref={sectionRef} id="projects" data-proto-section tabIndex={-1} className="workspace ws-projects">
      <TerminalWindow title={ui.projectsTitle} animated className="ws-strip">
        <div className="tui-body ws-strip-body">
          <CommandLine cmd={ui.projectsCmd} comment={ui.projectsComment} heading />
          <p className="ws-strip-note">{proofSummary(locale).join(" · ")}</p>
        </div>
      </TerminalWindow>

      {featuredProjects.map((project) => (
        <FeaturedCard key={project.featured.slug} project={project} locale={locale} />
      ))}

      <TerminalWindow title={`~/projects/${ui.archiveDir}`} animated className="ws-strip">
        <div className="tui-body">
          <div className="archive-toggle">
            <button
              type="button"
              className="btn"
              onClick={() => setShowArchive((current) => !current)}
              aria-expanded={showArchive}
            >
              {showArchive ? ui.hideLabel : ui.revealLabel}
            </button>
            <span className="ws-strip-note">{ui.archiveHint(archivedProjects.length)}</span>
          </div>
          {showArchive ? (
            <div className="archive-list">
              {archivedProjects.map((project) => (
                <ProjectRow key={project.title} project={project} locale={locale} dim />
              ))}
            </div>
          ) : null}
        </div>
      </TerminalWindow>
    </section>
  );
}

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
      <TerminalWindow title={ui.guideTitle} animated>
        <div className="tui-body">
          <CommandLine cmd={ui.terminalCmd} comment={ui.terminalComment} heading />
          <div className="proto-guide-list">
            {GUIDE_COMMANDS.map((command) => (
              <button
                key={command.id}
                type="button"
                className="proto-guide-row"
                onClick={() => runShellCommand?.(command.label[locale])}
              >
                <span className="proto-guide-cmd">{command.label[locale]}</span>
                <span className="proto-guide-desc">{command.hint[locale]}</span>
              </button>
            ))}
          </div>
          <p className="ws-strip-note"># {ui.guideHint}</p>
        </div>
      </TerminalWindow>
      <TerminalWindow title={ui.terminalTitle} animated className="shell-window">
        <div className="tui-body proto-term-body">
          <ContactPrompt locale={locale} />
        </div>
      </TerminalWindow>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 5 · contact --interactive                                           */
/* ------------------------------------------------------------------ */

function ContactSection({ locale }: { locale: Locale }) {
  const t = copy[locale].contact;
  const ui = uiCopy[locale];
  const sectionRef = useSectionReveals(locale);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  // Clear the pending "copied ✓" reset when the section unmounts (locale
  // swap remounts the tree).
  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    },
    [],
  );

  const copyEmail = () => {
    navigator.clipboard
      ?.writeText(siteConfig.email)
      .then(() => {
        setCopied(true);
        if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        // Clipboard can be unavailable (permissions, insecure context) —
        // the mailto link beside it stays the primary contact path.
      });
  };

  return (
    <section ref={sectionRef} id="contact" data-proto-section tabIndex={-1} className="workspace ws-contact">
      <NightView className="night-view" />
      <TerminalWindow title={ui.contactTitle} animated>
        <div className="tui-body">
          <CommandLine cmd={ui.contactCmd} comment={ui.contactComment} heading />
          <p className="contact-desc">{t.description}</p>
          <div className="proto-contact-rows">
            {/* Same row visual as the other contacts, but the email itself is the
                mailto link and a copy chip sits beside it — clipboard writes must
                not be nested inside the anchor. */}
            <div className="proto-contact-row">
              <span className="cmd-name">mail</span>
              <a className="cmd-value" href={siteConfig.emailHref}>
                {siteConfig.email}
              </a>
              <button
                type="button"
                className="proto-chip-btn"
                onClick={copyEmail}
              >
                {copied ? t.actions.copied : t.actions.copyEmail}
              </button>
            </div>
            <a className="proto-contact-row" href={siteConfig.github} target="_blank" rel="noreferrer">
              <span className="cmd-name">github</span>
              <span className="cmd-value">github.com/AlejandroTatum</span>
            </a>
            <a className="proto-contact-row" href={siteConfig.linkedin} target="_blank" rel="noreferrer">
              <span className="cmd-name">linkedin</span>
              <span className="cmd-value">in/alejandro-emanuel-padilla-espinoza</span>
            </a>
          </div>
        </div>
      </TerminalWindow>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export {
  CommandLine,
  AboutSection,
  StackSection,
  ProjectsSection,
  TerminalSection,
  ContactSection,
  uiCopy,
  STACK_TREE,
};
