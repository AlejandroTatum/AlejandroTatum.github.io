"use client";

import { useEffect, useRef } from "react";
import { PROTO_SECTIONS } from "@/components/proto/Chrome";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import type { Locale } from "@/lib/i18n";

const overlayCopy = {
  en: {
    title: "keyboard shortcuts",
    nav: "navigation",
    shell: "guest shell",
    close: "press esc or click outside to close",
    closeLabel: "close shortcuts",
    jk: "next / previous section",
    gg: "scroll to top",
    columns: "previous / next project",
    G: "scroll to bottom",
    overview: "overview of every workspace",
    palette: "open the command palette",
    escHint: "close this / the palette",
    history: "command history",
    tab: "complete a command",
  },
  es: {
    title: "atajos de teclado",
    nav: "navegación",
    shell: "shell de invitado",
    close: "presiona esc o haz clic afuera para cerrar",
    closeLabel: "cerrar atajos",
    jk: "sección siguiente / anterior",
    gg: "ir al inicio",
    columns: "proyecto anterior / siguiente",
    G: "ir al final",
    overview: "vista general de los workspaces",
    palette: "abrir la paleta de comandos",
    escHint: "cerrar esto o la paleta",
    history: "historial de comandos",
    tab: "completar un comando",
  },
} as const;

type ShortcutsOverlayProps = {
  open: boolean;
  onClose: () => void;
  locale: Locale;
};

/** "?" toggles this: a read-only cheat sheet for every keyboard shortcut. */
export function ShortcutsOverlay({ open, onClose, locale }: ShortcutsOverlayProps) {
  const t = overlayCopy[locale];
  const dialogRef = useRef<HTMLDivElement>(null);

  // Focus the dialog when it opens and return focus to whatever triggered it
  // when it closes, so keyboard and screen-reader users land inside the
  // dialog instead of being left behind on the page behind the backdrop.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    return () => previous?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div className="proto-shortcuts-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="proto-shortcuts"
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        onClick={(event) => event.stopPropagation()}
      >
        <TerminalWindow title={t.title}>
          <div className="tui-body">
            <button
              type="button"
              className="proto-chip-btn proto-cmdk-close proto-shortcuts-close"
              onClick={onClose}
              aria-label={t.closeLabel}
            >
              esc
            </button>
            <div className="proto-shortcuts-group">
              <span className="proto-shortcuts-label">{t.nav}</span>
              <div className="proto-shortcuts-rows">
                {PROTO_SECTIONS.map((section, index) => (
                  <div key={section.id} className="proto-shortcuts-row">
                    <span className="proto-shortcuts-key">{index}</span>
                    <span>{section.label[locale]}</span>
                  </div>
                ))}
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">j / k</span>
                  <span>{t.jk}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">h / l</span>
                  <span>{t.columns}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">g g</span>
                  <span>{t.gg}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">G</span>
                  <span>{t.G}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">o</span>
                  <span>{t.overview}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">⌘K</span>
                  <span>{t.palette}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">:</span>
                  <span>{t.palette}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">esc</span>
                  <span>{t.escHint}</span>
                </div>
              </div>
            </div>

            <div className="proto-shortcuts-group">
              <span className="proto-shortcuts-label">{t.shell}</span>
              <div className="proto-shortcuts-rows">
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">↑ ↓</span>
                  <span>{t.history}</span>
                </div>
                <div className="proto-shortcuts-row">
                  <span className="proto-shortcuts-key">tab</span>
                  <span>{t.tab}</span>
                </div>
              </div>
            </div>

            <p className="proto-shortcuts-close">{t.close}</p>
          </div>
        </TerminalWindow>
      </div>
    </div>
  );
}
