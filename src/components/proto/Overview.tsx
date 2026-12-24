"use client";

import { useEffect, useRef, useState } from "react";
import { PROTO_SECTIONS } from "@/components/proto/Chrome";
import { openOverviewZoom, type OverviewZoom } from "@/components/proto/overviewZoom";
import { useProtoContext } from "@/components/proto/ProtoContext";
import { setScrollLocked } from "@/components/providers/SmoothScrollProvider";
import type { Locale } from "@/lib/i18n";

const overviewCopy = {
  en: { title: "workspace overview", hint: "arrows move · enter opens · esc goes back" },
  es: { title: "vista general de los workspaces", hint: "flechas mueven · enter entra · esc vuelve" },
} as const;

/** niri's overview: every section zooms out into a grid and you jump into one. */
export function Overview() {
  const { overviewOpen, closeOverview, activeSection, locale } = useProtoContext();
  if (!overviewOpen) return null;
  const active = Math.max(PROTO_SECTIONS.findIndex((section) => section.id === activeSection), 0);
  return <OverviewGrid initial={active} locale={locale} onClosed={closeOverview} />;
}

type OverviewGridProps = { initial: number; locale: Locale; onClosed: () => void };

function OverviewGrid({ initial, locale, onClosed }: OverviewGridProps) {
  const t = overviewCopy[locale];
  // Where the visitor came from: fixed while the overview is open.
  const [origin] = useState(initial);
  const [selected, setSelected] = useState(initial);
  const [leaving, setLeaving] = useState(false);
  const cellRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<OverviewZoom | null>(null);
  const landingRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const cells = cellRefs.current.filter((cell): cell is HTMLButtonElement => cell !== null);
    if (!dialog) return;

    const cameFrom = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const zoom = openOverviewZoom(cells, origin);
    zoomRef.current = zoom;
    setScrollLocked(true);
    cells[origin]?.focus({ preventScroll: true });

    const hold = (event: Event) => event.preventDefault();
    dialog.addEventListener("wheel", hold, { passive: false });
    dialog.addEventListener("touchmove", hold, { passive: false });
    // The thumbnails are measured once, so a new viewport size ends the overview.
    window.addEventListener("resize", onClosed);

    return () => {
      dialog.removeEventListener("wheel", hold);
      dialog.removeEventListener("touchmove", hold);
      window.removeEventListener("resize", onClosed);
      zoom?.restore();
      setScrollLocked(false);
      (landingRef.current ?? cameFrom)?.focus({ preventScroll: true });
    };
  }, [origin, onClosed]);

  const enter = (index: number) => {
    if (leaving) return;
    setLeaving(true);
    const { id } = PROTO_SECTIONS[index];
    if (index !== origin) {
      landingRef.current = document.getElementById(id);
      window.history.replaceState(null, "", `#${id}`);
    }
    zoomRef.current?.enter(index, onClosed);
  };

  const select = (index: number) => {
    const next = Math.min(Math.max(index, 0), PROTO_SECTIONS.length - 1);
    setSelected(next);
    cellRefs.current[next]?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tops = cellRefs.current.map((cell) => cell?.offsetTop);
    const columns = tops.filter((top) => top === tops[0]).length;
    const count = PROTO_SECTIONS.length;
    const left = () => select(selected - 1);
    const right = () => select(selected + 1);
    const up = () => selected >= columns && select(selected - columns);
    const down = () => selected + columns < count && select(selected + columns);
    const back = () => enter(origin);
    const moves: Record<string, () => void> = {
      ArrowLeft: left,
      h: left,
      ArrowRight: right,
      l: right,
      ArrowUp: up,
      k: up,
      ArrowDown: down,
      j: down,
      Tab: () => select((selected + (event.shiftKey ? count - 1 : 1)) % count),
      Escape: back,
      o: back,
    };
    const move = /^[0-5]$/.test(event.key) ? () => enter(Number(event.key)) : moves[event.key];
    if (!move) return;
    event.preventDefault();
    // The page's own hotkeys must not see the key that just closed this.
    event.stopPropagation();
    move();
  };

  return (
    <div
      ref={dialogRef}
      className="overview"
      data-leaving={leaving ? "" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (!(event.target as Element).closest("button")) enter(origin);
      }}
    >
      <div className="overview-grid">
        {PROTO_SECTIONS.map((section, index) => (
          <button
            key={section.id}
            ref={(el) => {
              cellRefs.current[index] = el;
            }}
            type="button"
            className="overview-cell"
            data-selected={selected === index ? "" : undefined}
            tabIndex={selected === index ? 0 : -1}
            onPointerMove={() => {
              if (selected !== index) select(index);
            }}
            onClick={() => enter(index)}
          >
            <span className="overview-label">
              <span className="overview-index">{index}</span>
              {section.label[locale]}
            </span>
          </button>
        ))}
      </div>
      <p className="overview-hint" aria-hidden="true">
        {t.hint}
      </p>
    </div>
  );
}
