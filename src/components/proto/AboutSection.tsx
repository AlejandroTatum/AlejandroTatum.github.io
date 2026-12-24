"use client";

import type { CSSProperties } from "react";
import { GithubSignal } from "@/components/proto/GithubSignal";
import { useProtoContext } from "@/components/proto/ProtoContext";
import { CommandLine, EcuadorFlag, uiCopy, useSectionReveals } from "@/components/proto/sections";
import { SharedDay } from "@/components/proto/SharedDay";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { copy, type Locale } from "@/lib/i18n";

/** His own commits per project, counted from each repository's history on 2026-12-24. */
const TRAJECTORY: { since: string; name: string; commits: number; slug?: string }[] = [
  { since: "2026-05", name: "academic-report-kit", commits: 730 },
  { since: "2026-05", name: "El Horno del Pingüino", commits: 148, slug: "elhornodelpinguino" },
  { since: "2026-06", name: "Cata Club", commits: 1275, slug: "cataclub" },
  { since: "2026-10", name: "ASO Computación", commits: 319, slug: "aso" },
  { since: "2026-11", name: "Jarvis ESP32", commits: 270, slug: "jarvis" },
  { since: "2026-11", name: "Van Gogh Gallery", commits: 89, slug: "vangogh" },
];
const MOST = Math.max(...TRAJECTORY.map(({ commits }) => commits));

const aboutCopy = {
  en: {
    claim: "I design, build and run the whole piece.",
    detail:
      "API, database, frontend and deployment. I study Computer Science at Universidad Nacional de Loja while I keep two client systems live.",
    facts: ["Loja, Ecuador", "native Spanish · English B1", "remote"],
    howTitle: "how-i-work.md",
    how: "How we would work",
    steps: [
      ["Scope", "We agree on what goes in, and what does not, before any code."],
      ["Short deliveries", "You see each part working, not a report about it."],
      ["Tests", "What already works stays protected when something changes."],
      ["In production", "A documented deployment, and I stay to run it."],
    ],
    logTitle: "git log --all",
    log: "Where the hours went",
    logUnit: "my commits",
    dayTitle: "clock",
    month: (since: string) =>
      new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${since}-15`)),
  },
  es: {
    claim: "Diseño, construyo y opero la pieza completa.",
    detail:
      "API, base de datos, frontend y despliegue. Estudio Computación en la Universidad Nacional de Loja mientras mantengo en vivo dos sistemas de clientes.",
    facts: ["Loja, Ecuador", "español nativo · inglés B1", "remoto"],
    howTitle: "como-trabajo.md",
    how: "Cómo trabajaríamos",
    steps: [
      ["Alcance", "Acordamos qué entra, y qué no, antes de escribir código."],
      ["Entregas cortas", "Ves cada parte funcionando, no un informe sobre ella."],
      ["Pruebas", "Lo que ya funciona queda protegido cuando algo cambia."],
      ["En producción", "Despliegue documentado, y me quedo para operarlo."],
    ],
    logTitle: "git log --all",
    log: "En qué se fueron las horas",
    logUnit: "commits míos",
    dayTitle: "reloj",
    month: (since: string) =>
      new Intl.DateTimeFormat("es-EC", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${since}-15`)),
  },
} as const;

/** Workspace 1: who he is, how working with him goes, and the record behind it. */
export function AboutSection({ locale }: { locale: Locale }) {
  const ui = uiCopy[locale];
  const t = aboutCopy[locale];
  const sectionRef = useSectionReveals(locale);
  const { openProject } = useProtoContext();

  return (
    <section ref={sectionRef} id="about" data-proto-section tabIndex={-1} className="workspace ws-about">
      <TerminalWindow
        animated
        className="about-me"
        title={
          <>
            {ui.aboutTitle}
            <EcuadorFlag className="proto-flag" label={ui.flagLabel} />
          </>
        }
      >
        <div className="about-me-body">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pixel/alejandro-pixel-portrait-900.png"
            srcSet="/pixel/alejandro-pixel-portrait-480.png 480w, /pixel/alejandro-pixel-portrait-900.png 900w"
            sizes="(max-width: 999px) 92vw, 420px"
            width={900}
            height={672}
            loading="lazy"
            decoding="async"
            alt={copy[locale].hero.heroImageAlt}
          />
          <div>
            <CommandLine cmd={ui.aboutCmd} heading />
            <p className="about-claim">{t.claim}</p>
            <p className="about-detail">{t.detail}</p>
            <ul className="proto-proj-tags">
              {t.facts.map((fact) => (
                <li key={fact} className="proto-tag">
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </TerminalWindow>

      <TerminalWindow animated className="about-how" title={t.howTitle}>
        <div className="tui-body">
          <h3>{t.how}</h3>
          <ol className="about-steps">
            {t.steps.map(([name, detail]) => (
              <li key={name}>
                <strong>{name}</strong>
                <span>{detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </TerminalWindow>

      <TerminalWindow animated className="about-log" title={t.logTitle}>
        <div className="tui-body">
          <h3>
            {t.log} <span>{t.logUnit}</span>
          </h3>
          <ul className="about-bars">
            {TRAJECTORY.map(({ since, name, commits, slug }) => (
              <li key={name} style={{ "--share": commits / MOST } as CSSProperties}>
                <span>{t.month(since)}</span>
                {slug ? (
                  <button type="button" className="text-link" onClick={() => openProject(slug)}>
                    {name}
                  </button>
                ) : (
                  <span>{name}</span>
                )}
                <i aria-hidden="true" />
                <b>{new Intl.NumberFormat(locale === "es" ? "es-EC" : "en-US", { useGrouping: "always" }).format(commits)}</b>
              </li>
            ))}
          </ul>
          <GithubSignal locale={locale} />
        </div>
      </TerminalWindow>

      <TerminalWindow animated className="about-day" title={t.dayTitle}>
        <SharedDay locale={locale} />
      </TerminalWindow>
    </section>
  );
}
