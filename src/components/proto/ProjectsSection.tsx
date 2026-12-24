"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { centerColumn, COLUMN_EVENT } from "@/components/proto/columns";
import { CommandLine, uiCopy, useSectionReveals } from "@/components/proto/sections";
import { focusWindow } from "@/components/proto/useWindowFocus";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { archivedProjects, featuredProjects, type FeaturedProject, type ProjectProof } from "@/data/projects";
import type { Locale } from "@/lib/i18n";

/** What the title strip claims about a link, per proof tier. */
const PROOF_TAG = {
  "client-live": "liveTag",
  "org-live": "liveTag",
  upcoming: "previewTag",
  "public-demo": "demoTag",
  "open-source": null,
} as const satisfies Record<ProjectProof, string | null>;

type ProjectColumnProps = { project: FeaturedProject; index: number; away: boolean; locale: Locale };

function ProjectColumn({ project, index, away, locale }: ProjectColumnProps) {
  const ui = uiCopy[locale];
  const { slug, preview, summary } = project.featured;
  const host = project.demoUrl ? new URL(project.demoUrl).host : project.title;
  const tagKey = PROOF_TAG[project.proof];
  const isLive = tagKey === "liveTag";

  return (
    <article id={`project-${slug}`} className={`column brand-${slug}`} data-away={away ? "" : undefined}>
      <TerminalWindow
        title={
          <>
            <span className="tui-title-text">{host}</span>
            {tagKey ? <span>{ui[tagKey]}</span> : null}
          </>
        }
      >
        <div className="column-body">
          <div className="column-shot">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/previews/${preview.src}-900.png`}
              srcSet={`/previews/${preview.src}-900.png 900w, /previews/${preview.src}.png ${preview.width}w`}
              sizes="(max-width: 999px) 88vw, 760px"
              width={preview.width}
              height={preview.height}
              loading="lazy"
              decoding="async"
              alt={preview.alt[locale]}
            />
          </div>
          <div className="column-text">
            <p className="column-count" aria-hidden="true">
              {index + 1}
              <span>/{featuredProjects.length}</span>
            </p>
            <h3 className="wordmark" aria-label={project.title}>
              {project.title.split(" ").map((word, at) => (
                <span key={at} aria-hidden="true">
                  {Array.from(word, (letter, n) => (
                    <i key={n} style={{ "--n": at * 4 + n } as CSSProperties}>
                      {letter}
                    </i>
                  ))}
                </span>
              ))}
            </h3>
            <p className="column-summary">{summary[locale]}</p>
            <p className={isLive ? "proto-proj-status is-live" : "proto-proj-status"}>
              {isLive ? <span className="proto-live-dot" aria-hidden="true" /> : null}
              {project.status[locale]}
            </p>
            <details>
              <summary>{ui.moreLabel}</summary>
              <p>{project.description[locale]}</p>
              <p className="column-tags">{project.tags.join(" · ")}</p>
            </details>
            <div className="proj-links">
              {project.demoUrl ? (
                <a className="btn is-primary" href={project.demoUrl} target="_blank" rel="noreferrer">
                  {ui.openShort} ↗
                </a>
              ) : null}
              {project.sourceUrl ? (
                <a className={project.demoUrl ? "text-link" : "btn"} href={project.sourceUrl} target="_blank" rel="noreferrer">
                  {ui.sourceLink}
                </a>
              ) : null}
              {project.extraSource ? (
                <a className="text-link" href={project.extraSource.url} target="_blank" rel="noreferrer">
                  {project.extraSource.label[locale]}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </TerminalWindow>
    </article>
  );
}

function ArchiveColumn({ away, locale }: { away: boolean; locale: Locale }) {
  const ui = uiCopy[locale];
  return (
    <article id="project-archive" className="column" data-away={away ? "" : undefined}>
      <TerminalWindow title={`~/projects/${ui.archiveDir}`}>
        <div className="tui-body">
          <p className="column-summary">{ui.archiveHint(archivedProjects.length)}</p>
          <ul className="archive-list">
            {archivedProjects.map(({ title, context, sourceUrl, demoUrl }) => {
              const href = sourceUrl ?? demoUrl;
              return (
                <li key={title}>
                  {href ? (
                    <a className="text-link" href={href} target="_blank" rel="noreferrer">
                      {title}
                    </a>
                  ) : (
                    <span>{title}</span>
                  )}
                  <span>{context[locale]}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </TerminalWindow>
    </article>
  );
}

/**
 * Workspace 3: niri's scrollable tiling. Projects are columns on one long
 * strip, one in view at a time, reached by swiping, the tabs, the arrows,
 * h / l or `open <project>`.
 */
export function ProjectsSection({ locale }: { locale: Locale }) {
  const ui = uiCopy[locale];
  const sectionRef = useSectionReveals(locale);
  const stripRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const tabs = [...featuredProjects.map(({ title }) => title), ui.archiveDir];

  // The column nearest to the middle of the strip is the current one.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = strip.scrollLeft + strip.clientWidth / 2;
      const distances = Array.from(strip.children, (column) => {
        const { offsetLeft, offsetWidth } = column as HTMLElement;
        return Math.abs(offsetLeft + offsetWidth / 2 - middle);
      });
      setCurrent(distances.indexOf(Math.min(...distances)));
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    strip.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      strip.removeEventListener("scroll", schedule);
    };
  }, []);

  // Keep the current tab in sight on narrow screens, and move the focus ring along.
  useEffect(() => {
    if (sectionRef.current?.querySelector("[data-focused]")) {
      focusWindow(stripRef.current?.children[current]?.querySelector(".tui-window"));
    }
    const list = tabsRef.current;
    const tab = list?.children[current] as HTMLElement | undefined;
    if (list && tab) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [current, sectionRef]);

  // A mouse can drag the strip too; fingers already swipe it.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    let from: { x: number; left: number } | null = null;
    let moved = false;
    const press = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || (event.target as Element).closest("a, button, summary, p, h3")) return;
      from = { x: event.clientX, left: strip.scrollLeft };
      moved = false;
    };
    const drag = (event: PointerEvent) => {
      if (!from) return;
      if (Math.abs(event.clientX - from.x) > 6) moved = true;
      if (!moved) return;
      strip.dataset.dragging = "";
      strip.scrollLeft = from.left + from.x - event.clientX;
    };
    const drop = (event: PointerEvent) => {
      if (!from) return;
      const travelled = from.x - event.clientX;
      from = null;
      if (!moved) return;
      const middle = strip.scrollLeft + strip.clientWidth / 2 + Math.sign(travelled) * strip.clientWidth * 0.3;
      const columns = Array.from(strip.children) as HTMLElement[];
      const nearest = columns.reduce((best, column) =>
        Math.abs(column.offsetLeft + column.offsetWidth / 2 - middle) < Math.abs(best.offsetLeft + best.offsetWidth / 2 - middle) ? column : best);
      centerColumn(nearest);
      window.setTimeout(() => delete strip.dataset.dragging, 500);
    };
    const still = (event: Event) => event.preventDefault();
    strip.addEventListener("pointerdown", press);
    window.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", drop);
    strip.addEventListener("dragstart", still);
    return () => {
      strip.removeEventListener("pointerdown", press);
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", drop);
      strip.removeEventListener("dragstart", still);
    };
  }, []);

  const go = (index: number) => {
    const column = stripRef.current?.children[Math.min(Math.max(index, 0), tabs.length - 1)];
    if (column) centerColumn(column as HTMLElement);
  };

  useEffect(() => {
    const onStep = (event: Event) => go(current + (event as CustomEvent<number>).detail);
    window.addEventListener(COLUMN_EVENT, onStep);
    return () => window.removeEventListener(COLUMN_EVENT, onStep);
  });

  return (
    <section ref={sectionRef} id="projects" data-proto-section tabIndex={-1} className="workspace ws-projects">
      <div className="columns-head" data-window>
        <CommandLine cmd={ui.projectsCmd} heading />
        <div ref={tabsRef} className="columns-tabs">
          {tabs.map((title, index) => (
            <button
              key={title}
              type="button"
              className="ws-item"
              aria-current={index === current ? "true" : undefined}
              onClick={() => go(index)}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      <div className="columns-stage">
        <button
          type="button"
          className="columns-arrow is-left"
          onClick={() => go(current - 1)}
          disabled={current === 0}
          aria-label={ui.previousProject}
        >
          <FiChevronLeft aria-hidden="true" />
        </button>
        <div ref={stripRef} className="columns" data-window>
        {featuredProjects.map((project, index) => (
          <ProjectColumn key={project.featured.slug} project={project} index={index} away={index !== current} locale={locale} />
        ))}
        <ArchiveColumn away={current !== tabs.length - 1} locale={locale} />
        </div>
        <button
          type="button"
          className="columns-arrow is-right"
          onClick={() => go(current + 1)}
          disabled={current === tabs.length - 1}
          aria-label={ui.nextProject}
        >
          <FiChevronRight aria-hidden="true" />
        </button>
      </div>
      <p className="columns-dots" aria-hidden="true">
        {tabs.map((title, index) => (
          <i key={title} data-on={index === current ? "" : undefined} />
        ))}
      </p>
    </section>
  );
}
