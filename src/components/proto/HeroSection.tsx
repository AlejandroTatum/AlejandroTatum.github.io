"use client";

import { useRef } from "react";
import { FaLinkedinIn } from "react-icons/fa6";
import { SiGithub } from "react-icons/si";
import { useProtoContext } from "@/components/proto/ProtoContext";
import { PixelRoom, type Spot } from "@/components/proto/room/PixelRoom";
import type { Thing } from "@/components/proto/room/scene";
import { CommandLine, uiCopy } from "@/components/proto/sections";
import { openWindows, typeInto } from "@/components/proto/terminal";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { siteConfig } from "@/lib/constants";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { copy, type Locale } from "@/lib/i18n";

/** Module scope, so switching language (which remounts the hero) does not replay the intro. */
let introPlayed = false;

/** Workspace 0: who he is on the left, his room on the right. */
export function HeroSection({ locale, booted }: { locale: Locale; booted: boolean }) {
  const t = copy[locale].hero;
  const ui = uiCopy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const { openProject, scrollToSection } = useProtoContext();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || !booted || introPlayed || prefersReducedMotion()) return;
      introPlayed = true;

      openWindows(gsap.utils.toArray<HTMLElement>(".tui-window", section));
      const command = section.querySelector<HTMLElement>("[data-typed]");
      if (command) typeInto(command, command.dataset.typedText ?? "", 0.5);
      gsap.from(section.querySelectorAll("[data-line]"), {
        y: 14,
        autoAlpha: 0,
        duration: 0.5,
        ease: "power3.out",
        stagger: 0.07,
        delay: 0.25,
        clearProps: "transform,opacity,visibility",
      });
    },
    { scope: sectionRef, dependencies: [booted] },
  );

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
          <h1 className="hero-name" data-line>
            Alejandro <span>Padilla</span>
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
        <PixelRoom label={ui.roomLabel} spots={spots} className="hero-room-scene" />
      </TerminalWindow>
    </section>
  );
}
