"use client";

import { useRef } from "react";
import { FaLinkedinIn } from "react-icons/fa6";
import { SiGithub } from "react-icons/si";
import { HeroStatusLine } from "@/components/proto/HeroStatusLine";
import { PixelRoom } from "@/components/proto/room/PixelRoom";
import { CommandLine, uiCopy } from "@/components/proto/sections";
import { openWindows, typeInto } from "@/components/proto/terminal";
import { TerminalWindow } from "@/components/proto/TerminalWindow";
import { proofSummary } from "@/data/projects";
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

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || !booted || introPlayed || prefersReducedMotion()) return;
      introPlayed = true;

      openWindows(gsap.utils.toArray<HTMLElement>(".tui-window", section));
      const command = section.querySelector<HTMLElement>("[data-typed]");
      if (command) typeInto(command, command.dataset.typedText ?? "", 0.5);
    },
    { scope: sectionRef, dependencies: [booted] },
  );

  return (
    <section ref={sectionRef} id="whoami" data-proto-section tabIndex={-1} className="workspace ws-hero">
      <TerminalWindow title="alejandro@portfolio: ~" className="hero-id">
        <div className="tui-body hero-id-body">
          <CommandLine cmd={ui.heroCmd} comment={ui.heroComment} />
          <h1 className="hero-name">
            Alejandro <span>Padilla</span>
          </h1>
          <p className="hero-role">{t.role}</p>
          <p className="hero-headline">{ui.heroHeadline}</p>
          <p className="hero-desc">{ui.heroShort}</p>
          <div className="hero-cta">
            <a className="btn is-primary" href="#projects">
              {ui.ctaProjects}
            </a>
            <a className="btn" href="#contact">
              {ui.ctaContact}
            </a>
            <a className="btn is-icon" href={siteConfig.github} target="_blank" rel="noreferrer" aria-label={t.githubLabel}>
              <SiGithub aria-hidden="true" />
            </a>
            <a
              className="btn is-icon"
              href={siteConfig.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label={t.linkedinLabel}
            >
              <FaLinkedinIn aria-hidden="true" />
            </a>
          </div>
          <dl className="hero-facts">
            {ui.sysinfo.map((row) => (
              <div key={row.key}>
                <dt>{row.key}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
            <div>
              <dt>{locale === "en" ? "status" : "estado"}</dt>
              <dd>
                {t.status}
                <span className="cursor-block" aria-hidden="true" />
              </dd>
            </div>
          </dl>
          <HeroStatusLine
            locale={locale}
            onlineLabel={ui.heroStatusOnline}
            commitLabel={ui.heroStatusCommit}
            productionLabel={proofSummary(locale).join(" · ")}
          />
        </div>
      </TerminalWindow>

      <TerminalWindow title={ui.roomTitle} className="hero-room">
        <div className="hero-room-scene">
          <PixelRoom label={ui.roomLabel} />
          {/* A pointer-only extra: the bar and the hotkeys reach the same places. */}
          <div aria-hidden="true">
            {ui.roomSpots.map(({ spot, href, label }) => (
              <a key={spot} href={href} className={`room-spot is-${spot}`} tabIndex={-1}>
                <span>{label}</span>
              </a>
            ))}
            <span className="room-spot is-cat">
              <span>{ui.roomCat}</span>
            </span>
          </div>
        </div>
        <p className="hero-room-foot">
          <span>{ui.roomHint}</span>
          <span className="hero-room-keys">
            {ui.roomKeys.map(([keycap, action]) => (
              <span key={keycap}>
                <kbd>{keycap}</kbd> {action}
              </span>
            ))}
          </span>
        </p>
      </TerminalWindow>
    </section>
  );
}
