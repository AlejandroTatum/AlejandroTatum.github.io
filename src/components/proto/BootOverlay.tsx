"use client";

import { useEffect, useRef } from "react";
import { uiCopy } from "@/components/proto/sections";
import { typeInto } from "@/components/proto/terminal";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import type { Locale } from "@/lib/i18n";

const SESSION_ITEM = "portfolio-boot-seen";

/** How the desktop comes in: the whole opening, only its windows, or already there. */
export type Entrance = "opening" | "quick" | "still";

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
    // Storage can be disabled: the opening just plays again.
  }
}

/**
 * The first beat of the opening: in the dark, one command that turns the lights
 * on. The hero takes over from there. Any input skips it, repeat visits go
 * straight to the windows and reduced motion to the finished desktop.
 */
export function BootOverlay({ locale, onDone }: { locale: Locale; onDone: (entrance: Entrance) => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const command = uiCopy[locale].bootCmd;

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      const typed = overlay?.querySelector<HTMLElement>(".boot-cmd");
      if (!overlay || !typed) return;

      let done = false;
      const finish = (entrance: Entrance) => {
        if (done) return;
        done = true;
        rememberSession();
        onDone(entrance);
      };

      if (prefersReducedMotion()) return finish("still");
      if (sessionIsOpen()) return finish("quick");

      const tl = gsap.timeline({ onComplete: () => finish("opening") });
      tl.set(typed, { visibility: "visible" }, 0.1);
      tl.add(typeInto(typed, command, 0.4), 0.1);
      tl.to(overlay, { autoAlpha: 0, duration: 0.25, ease: "power1.out" }, "+=0.1");

      const skip = () => {
        tl.kill();
        finish("quick");
      };
      const events = ["keydown", "pointerdown", "wheel"] as const;
      events.forEach((name) => window.addEventListener(name, skip, { once: true, passive: true }));
      return () => events.forEach((name) => window.removeEventListener(name, skip));
    },
    { scope: overlayRef, dependencies: [command], revertOnUpdate: true },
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
      <p>
        <span className="boot-host">alejandro@portfolio</span> <span className="boot-dollar">$</span>{" "}
        <span className="boot-cmd">{command}</span>
      </p>
    </div>
  );
}
