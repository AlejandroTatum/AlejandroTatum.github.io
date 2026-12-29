"use client";

import { useEffect } from "react";
import { scrollCue } from "@/components/loja/engine/scroll-cue";

/** Plays each recording only while it is on screen, guides the scroll, and shows the whole card when the keyboard enters it. */
export function Films() {
  useEffect(() => {
    const films = document.querySelectorAll("video");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const film = target as HTMLVideoElement;
        // A refused play (low power mode) leaves the poster, which is enough.
        if (isIntersecting && !still.matches) film.play().catch(() => {});
        else film.pause();
      }
    }, { threshold: 0.15 });
    films.forEach((film) => seen.observe(film));

    const focus = ({ target }: FocusEvent) => {
      const slot = (target as HTMLElement).closest<HTMLElement>(".slot");
      const sheet = slot?.firstElementChild;
      if (!slot || !sheet || !(target as HTMLElement).matches(":focus-visible") || getComputedStyle(sheet).position !== "sticky") return;
      const main = getComputedStyle(slot);
      const rise = slot.previousElementSibling ? Number(main.getPropertyValue("--rise")) : 0;
      const top = slot.offsetTop + rise * sheet.clientHeight;
      if (scrollY < top || scrollY > top + Number(main.getPropertyValue("--rest")) * sheet.clientHeight) scrollTo({ top: top + 2 });
    };
    document.addEventListener("focusin", focus);
    const stopCue = scrollCue();
    return () => {
      seen.disconnect();
      document.removeEventListener("focusin", focus);
      stopCue?.();
    };
  }, []);
  return null;
}
