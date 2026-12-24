"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AboutSection } from "@/components/proto/AboutSection";
import { BootOverlay, type Entrance } from "@/components/proto/BootOverlay";
import { Chrome, PROTO_SECTIONS } from "@/components/proto/Chrome";
import { CommandPalette } from "@/components/proto/CommandPalette";
import { ContactSection } from "@/components/proto/ContactSection";
import { HeroSection } from "@/components/proto/HeroSection";
import { ProjectsSection } from "@/components/proto/ProjectsSection";
import { StackSection } from "@/components/proto/StackSection";
import { Wallpaper } from "@/components/proto/room/Wallpaper";
import { Overview } from "@/components/proto/Overview";
import { ProtoProvider, useProtoContext } from "@/components/proto/ProtoContext";
import { ShortcutsOverlay } from "@/components/proto/ShortcutsOverlay";
import {
  TerminalSection,
  uiCopy,
} from "@/components/proto/sections";
import { useProtoHotkeys } from "@/components/proto/useProtoHotkeys";
import { useWindowFocus } from "@/components/proto/useWindowFocus";
import { useKonami } from "@/components/proto/useKonami";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import {
  localeStore,
  persistLocale,
  readLocaleFromSearch,
  readPersistedLocale,
  syncLocaleQuery,
  type Locale,
} from "@/lib/i18n";

/** Workspaces fill the screen, so a jump lands flush, and it is quick like niri. */
const WORKSPACE_JUMP = { offset: 0, duration: 0.6 };

function ProtoHotkeysAndOverlay({ booted, locale }: { booted: boolean; locale: Locale }) {
  const { shortcutsOpen, closeShortcuts } = useProtoHotkeys(booted);
  useKonami(booted);
  return <ShortcutsOverlay open={shortcutsOpen} onClose={closeShortcuts} locale={locale} />;
}

type ChromeConnectedProps = {
  locale: Locale;
  active: string;
  crtOn: boolean;
  onToggleLocale: () => void;
  onToggleCrt: () => void;
  onActiveChange: (id: string) => void;
};

/** Wires the shared context's palette, overview and overdrive into Chrome. */
function ChromeConnected(props: ChromeConnectedProps) {
  const { openPalette, openOverview, overdrive } = useProtoContext();
  return <Chrome {...props} onOpenPalette={openPalette} onOpenOverview={openOverview} overdrive={overdrive} />;
}

export default function ProtoPage() {
  // Spanish first: it is Alejandro's native language and the primary audience.
  // useSyncExternalStore keeps the server snapshot at "es" (no hydration
  // mismatch) while the client snapshot picks up deep links and the stored
  // choice right after mount.
  const locale = useSyncExternalStore(localeStore.subscribe, localeStore.get, localeStore.getServerSnapshot);
  const [entrance, setEntrance] = useState<Entrance | null>(null);
  const booted = entrance !== null;
  const [crtOn, setCrtOn] = useState(false);
  const [overdrive, setOverdrive] = useState(false);
  const [active, setActive] = useState(PROTO_SECTIONS[0].id);
  const ui = uiCopy[locale];
  useWindowFocus(active, locale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Language bootstrap: a ?lang= deep link wins over the persisted choice,
  // which wins over the Spanish default.
  useEffect(() => {
    const fromQuery = readLocaleFromSearch(window.location.search);
    const next = fromQuery ?? readPersistedLocale();
    if (next) {
      localeStore.set(next);
      persistLocale(next);
    }
  }, []);

  const toggleLocale = () => {
    const next: Locale = locale === "en" ? "es" : "en";
    localeStore.set(next);
    persistLocale(next);
    syncLocaleQuery(next);
  };

  const toggleCrt = () => setCrtOn((current) => !current);

  const toggleOverdrive = () => setOverdrive((current) => !current);

  return (
    <SmoothScrollProvider jump={WORKSPACE_JUMP}>
      <ProtoProvider
        locale={locale}
        toggleLocale={toggleLocale}
        crtOn={crtOn}
        toggleCrt={toggleCrt}
        overdrive={overdrive}
        toggleOverdrive={toggleOverdrive}
        activeSection={active}
      >
        <div className={overdrive ? "proto-root is-overdrive" : "proto-root"}>
          {!booted ? <BootOverlay locale={locale} onDone={setEntrance} /> : null}
          <Wallpaper className="wallpaper" />
          <div className={crtOn ? "proto-scanlines" : "proto-scanlines is-off"} aria-hidden="true" />
          <ChromeConnected
            locale={locale}
            active={active}
            crtOn={crtOn}
            onToggleLocale={toggleLocale}
            onToggleCrt={toggleCrt}
            onActiveChange={setActive}
          />
          <ProtoHotkeysAndOverlay booted={booted} locale={locale} />
          <CommandPalette />
          <Overview />

          {/* Remounting on locale swap re-arms every ScrollTrigger reveal. */}
          <main className="proto-main" key={locale}>
            <HeroSection locale={locale} entrance={entrance} />
            <AboutSection locale={locale} />
            <StackSection locale={locale} />
            <ProjectsSection locale={locale} />
            <TerminalSection locale={locale} />
            <ContactSection locale={locale} />

            <footer className="proto-footer">
              <span>© 2026 alejandro padilla</span>
              <span>{ui.footerNote}</span>
            </footer>
          </main>
        </div>
      </ProtoProvider>
    </SmoothScrollProvider>
  );
}
