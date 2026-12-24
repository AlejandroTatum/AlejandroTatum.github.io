"use client";

import { useRef, useState, type CSSProperties } from "react";
import { FaLinkedinIn } from "react-icons/fa6";
import { SiGithub } from "react-icons/si";
import type { Entrance } from "@/components/proto/BootOverlay";
import { playOpening, playQuick } from "@/components/proto/opening";
import { useProtoContext } from "@/components/proto/ProtoContext";
import { PixelRoom, type Lights, type Spot } from "@/components/proto/room/PixelRoom";
import type { Thing } from "@/components/proto/room/scene";
import { CommandLine, uiCopy } from "@/components/proto/sections";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { useLitLetters } from "@/components/proto/useLitLetters";
import { siteConfig } from "@/lib/constants";
import { prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { copy, type Locale } from "@/lib/i18n";

const NAME = ["Alejandro", "Padilla"];

/** Module scope, so switching language (which remounts the hero) does not replay the entrance. */
let entered = false;

/** Workspace 0: who he is on the left, his room on the right. */
export function HeroSection({ locale, entrance }: { locale: Locale; entrance: Entrance | null }) {
  const t = copy[locale].hero;
  const ui = uiCopy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const lights = useRef<Lights>({ lamp: 1, bulbs: 1, screens: 1 });
  const [room] = useState(() => {
    let resolve = () => {};
    const promise = new Promise<void>((done) => {
      resolve = done;
    });
    return { promise, resolve };
  });
  const { openProject, scrollToSection } = useProtoContext();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || entered || prefersReducedMotion()) return;
      if (!entrance) {
        // Behind the first beat of the opening there is only the night, and the room is dark.
        Object.assign(lights.current, { lamp: 0, bulbs: 0, screens: 0 });
        const { dataset } = document.documentElement;
        dataset.opening = "waiting";
        return () => {
          delete dataset.opening;
        };
      }
      entered = true;
      if (entrance === "quick") {
        playQuick(section, lights.current);
        return;
      }
      return playOpening(section, lights.current, room.promise).stop;
    },
    { scope: sectionRef, dependencies: [entrance] },
  );

  useLitLetters(sectionRef);

  // Every project has a thing in the room, and so do the other workspaces.
  const spots: Partial<Record<Thing, Spot>> = {
    trophy: { label: ui.room.trophy, onSelect: () => openProject("cataclub") },
    penguin: { label: ui.room.penguin, onSelect: () => openProject("elhornodelpinguino") },
    cake: { label: ui.room.cake, onSelect: () => openProject("elhornodelpinguino") },
    pennant: { label: ui.room.pennant, onSelect: () => openProject("aso") },
    painting: { label: ui.room.painting, onSelect: () => openProject("vangogh") },
    jarvis: { label: ui.room.jarvis, onSelect: () => openProject("jarvis") },
    cat: { label: ui.room.cat, onSelect: () => openProject("yololab") },
    portrait: { label: ui.room.portrait, onSelect: () => scrollToSection("about") },
    shelf: { label: ui.room.shelf, onSelect: () => scrollToSection("stack") },
    screens: { label: ui.room.screens, onSelect: () => scrollToSection("terminal") },
    window: { label: ui.room.window, onSelect: () => scrollToSection("contact") },
    lamp: { label: ui.room.lamp },
  };

  return (
    <section ref={sectionRef} id="whoami" data-proto-section tabIndex={-1} className="workspace ws-hero">
      <TerminalWindow title="alejandro@portfolio: ~" className="hero-id">
        <div className="tui-body hero-id-body">
          <CommandLine cmd={ui.heroCmd} />
          <h1 className="hero-name" aria-label={NAME.join(" ")}>
            {NAME.map((word, at) => (
              <span key={word} aria-hidden="true">
                {Array.from(word, (letter, n) => (
                  <i key={n} style={{ "--n": at * 3 + n } as CSSProperties}>
                    {letter}
                  </i>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero-role" data-line>
            {t.role}
          </p>
          <p className="hero-headline" data-line>
            {ui.heroHeadline}
          </p>
          <div className="hero-cta" data-line>
            <a className="btn is-primary" href="#projects">
              {ui.ctaProjects}
            </a>
            <a className="btn" href="#contact">
              {ui.ctaContact}
            </a>
          </div>
          <div className="hero-foot" data-line>
            <p>
              <span className="proto-live-dot" aria-hidden="true" />
              {t.status}
            </p>
            <a href={siteConfig.github} target="_blank" rel="noreferrer" aria-label={t.githubLabel}>
              <SiGithub aria-hidden="true" />
            </a>
            <a href={siteConfig.linkedin} target="_blank" rel="noreferrer" aria-label={t.linkedinLabel}>
              <FaLinkedinIn aria-hidden="true" />
            </a>
          </div>
        </div>
      </TerminalWindow>

      <TerminalWindow title={ui.roomTitle} className="hero-room">
        <PixelRoom
          label={ui.roomLabel}
          spots={spots}
          lights={lights}
          onReady={room.resolve}
          className="hero-room-scene"
        />
      </TerminalWindow>
    </section>
  );
}
