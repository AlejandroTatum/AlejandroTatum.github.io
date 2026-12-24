"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { FiFilm, FiGrid, FiMaximize, FiX } from "react-icons/fi";
import { activeLinePx, isAtPageEnd, resolveActiveSection } from "@/components/proto/activeSection";
import { useLojaClock } from "@/components/proto/useLojaClock";
import type { Locale } from "@/lib/i18n";

export type ProtoSection = { id: string; label: Record<Locale, string> };

/** Sections in page order: each one is a workspace, numbered by its index. */
export const PROTO_SECTIONS: ProtoSection[] = [
  { id: "whoami", label: { en: "whoami", es: "quien-soy" } },
  { id: "about", label: { en: "about", es: "sobre-mi" } },
  { id: "stack", label: { en: "stack", es: "stack" } },
  { id: "projects", label: { en: "projects", es: "proyectos" } },
  { id: "terminal", label: { en: "terminal", es: "terminal" } },
  { id: "contact", label: { en: "contact", es: "contacto" } },
];

const barCopy = {
  en: {
    workspaces: "sections",
    commands: "commands (⌘K)",
    overview: "overview (o)",
    crt: "toggle CRT scanlines",
    fullscreen: "toggle fullscreen",
    close: "close dev mode — switch to the pixel site",
    language: "Cambiar a español",
  },
  es: {
    workspaces: "secciones",
    commands: "comandos (⌘K)",
    overview: "vista general (o)",
    crt: "alternar líneas CRT",
    fullscreen: "alternar pantalla completa",
    close: "cerrar modo dev — cambiar al sitio píxel",
    language: "Switch to English",
  },
} as const;

/** Toggles fullscreen on the document — shared by the bar button and the
    "fullscreen" command in the shared command registry. */
export function toggleFullscreen(): void {
  try {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen();
    }
  } catch {
    // Fullscreen can be unavailable (embedded webviews) — stay silent.
  }
}

/** Follows the scroll and reports the section under the reference line. A plain
    listener (not ScrollTrigger), so it also runs under reduced motion. */
function useScrollSpy(onActiveChange: (id: string) => void): void {
  useEffect(() => {
    let frame = 0;
    let lastId = "";
    const update = () => {
      frame = 0;
      // The overview holds the sections off their places.
      if (document.querySelector("[data-overview]")) return;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-proto-section]"));
      const boxes = sections.map((section) => section.getBoundingClientRect());
      const tops = boxes.map((box) => box.top);
      // Windows recede as their workspace scrolls away (see --leave in terminal.css).
      sections.forEach((section, index) => {
        const leave = Math.min(1, Math.max(0, 1 - boxes[index].bottom / window.innerHeight));
        section.style.setProperty("--leave", leave.toFixed(3));
      });
      const atEnd = isAtPageEnd(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
      const id = sections[resolveActiveSection(tops, activeLinePx(window.innerHeight), atEnd)]?.id ?? "";
      if (id && id !== lastId) {
        lastId = id;
        onActiveChange(id);
      }
    };
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [onActiveChange]);
}

/**
 * Workspaces 0-5. The rose pill is a second, inverted copy of the row revealed
 * through a clip: its leading edge travels faster than the trailing one, so it
 * stretches towards the next workspace like the terminal's cursor smear.
 */
function Workspaces({ locale, active }: { locale: Locale; active: string }) {
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef(0);

  useEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    const index = PROTO_SECTIONS.findIndex((section) => section.id === active);
    const link = nav?.querySelectorAll("a")[index];
    if (!nav || !pill || !link) return;

    const place = () => {
      pill.style.setProperty("--pill-left", `${link.offsetLeft}px`);
      pill.style.setProperty("--pill-right", `${nav.clientWidth - link.offsetLeft - link.offsetWidth}px`);
    };
    pill.dataset.toward = index < previousRef.current ? "left" : "right";
    previousRef.current = index;
    place();
    // Labels come and go with the viewport, and fonts swap in late.
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [active, locale]);

  return (
    <nav ref={navRef} className="ws" aria-label={barCopy[locale].workspaces}>
      {PROTO_SECTIONS.map((section, index) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="ws-item"
          aria-label={`${index} ${section.label[locale]}`}
          aria-current={active === section.id ? "true" : undefined}
        >
          {index}
          <span className="ws-label">{section.label[locale]}</span>
        </a>
      ))}
      <div ref={pillRef} className="ws-pill" aria-hidden="true">
        {PROTO_SECTIONS.map((section, index) => (
          <span key={section.id} className="ws-item">
            {index}
            <span className="ws-label">{section.label[locale]}</span>
          </span>
        ))}
      </div>
    </nav>
  );
}

function Clock({ locale }: { locale: Locale }) {
  const clock = useLojaClock(locale);
  return (
    <div className="bar-island bar-clock">
      {clock ? (
        <time dateTime={clock.iso}>
          <span className="bar-clock-date">{clock.date}</span> {clock.time} <span className="bar-clock-date">Loja</span>
        </time>
      ) : null}
    </div>
  );
}

type ChromeProps = {
  locale: Locale;
  active: string;
  crtOn: boolean;
  overdrive: boolean;
  onToggleLocale: () => void;
  onToggleCrt: () => void;
  onActiveChange: (id: string) => void;
  onOpenPalette: () => void;
  onOpenOverview: () => void;
};

/** The desktop bar: floating islands with the launcher and workspaces, the
    clock, and the controls — every one of them does something. */
export function Chrome({
  locale,
  active,
  crtOn,
  overdrive,
  onToggleLocale,
  onToggleCrt,
  onActiveChange,
  onOpenPalette,
  onOpenOverview,
}: ChromeProps) {
  const t = barCopy[locale];
  useScrollSpy(onActiveChange);

  return (
    <header className="bar">
      <div className="bar-island">
        <button type="button" className="bar-btn" onClick={onOpenPalette} title={t.commands} aria-label={t.commands}>
          <span className="arch-glyph" aria-hidden="true">
            {""}
          </span>
        </button>
        <Workspaces locale={locale} active={active} />
      </div>

      <Clock locale={locale} />

      <div className="bar-island bar-controls">
        {overdrive ? <span className="proto-overdrive-badge">OVERDRIVE</span> : null}
        <button type="button" className="bar-btn" onClick={onOpenOverview} title={t.overview} aria-label={t.overview}>
          <FiGrid aria-hidden="true" />
        </button>
        <button type="button" className="bar-btn bar-lang" onClick={onToggleLocale} aria-label={t.language}>
          <span data-on={locale === "en" ? "" : undefined}>en</span>
          <span data-on={locale === "es" ? "" : undefined}>es</span>
        </button>
        <button
          type="button"
          className="bar-btn is-wide-only"
          onClick={onToggleCrt}
          title={t.crt}
          aria-label={t.crt}
          aria-pressed={crtOn}
        >
          <FiFilm aria-hidden="true" />
        </button>
        <button
          type="button"
          className="bar-btn is-wide-only"
          onClick={toggleFullscreen}
          title={t.fullscreen}
          aria-label={t.fullscreen}
        >
          <FiMaximize aria-hidden="true" />
        </button>
        <Link className="bar-btn is-close" href="/pixel" title={t.close} aria-label={t.close}>
          <FiX aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
