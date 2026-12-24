"use client";

import { useEffect, useRef } from "react";
import { projects } from "@/data/projects";
import { STACK_TREE } from "@/components/proto/sections";
import { siteConfig } from "@/lib/constants";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

const SESSION_ITEM = "portfolio-boot-seen";
const LINE_SECONDS = 0.09;

/** Live counts, so the session log never drifts from the actual content. */
const LINES = [
  `mounted ~/projects · ${projects.length} entries`,
  `loaded ~/stack · ${STACK_TREE.length} branches`,
  `linked ${siteConfig.github.replace(/^https?:\/\//, "")}`,
  "locale es / en",
  "started workspaces 0-5",
];

function sessionIsOpen(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_ITEM) === "1";
  } catch {
    return false;
  }
}

function rememberSession(): void {
  try {
    window.sessionStorage.setItem(SESSION_ITEM, "1");
  } catch {
    // Storage can be disabled: the session start just plays again.
  }
}

/**
 * A short session start (under a second) that hands off to the desktop. Any
 * input skips it. Repeat visits and reduced motion go straight to the desktop.
 */
export function BootOverlay({ onDone }: { onDone: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        rememberSession();
        onDone();
      };

      if (prefersReducedMotion() || sessionIsOpen()) {
        finish();
        return;
      }

      const lines = gsap.utils.toArray<HTMLElement>(".boot-line", overlay);
      const tl = gsap.timeline({ onComplete: finish });
      tl.set(lines, { visibility: "visible", stagger: LINE_SECONDS }, 0.1);
      tl.to(overlay, { autoAlpha: 0, duration: 0.12, ease: "power1.out" }, "+=0.2");

      const skip = () => {
        tl.kill();
        finish();
      };
      const events = ["keydown", "pointerdown", "wheel"] as const;
      events.forEach((name) => window.addEventListener(name, skip, { once: true, passive: true }));
      return () => events.forEach((name) => window.removeEventListener(name, skip));
    },
    { scope: overlayRef },
  );

  // Hold the page still while the session starts.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div ref={overlayRef} className="proto-boot" aria-hidden="true">
      <div className="proto-boot-inner">
        <p className="proto-boot-title">
          <span className="arch-glyph">{""}</span> alejandro@portfolio
        </p>
        {LINES.map((line) => (
          <p key={line} className="boot-line">
            <span className="boot-ok">ok</span> {line}
          </p>
        ))}
      </div>
    </div>
  );
}
