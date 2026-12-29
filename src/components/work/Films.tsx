"use client";

import { useEffect } from "react";

/** Plays each recording only while it is on screen, and brings back a section that the next one covers when the keyboard enters it. */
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
      const sheet = (target as HTMLElement).closest<HTMLElement>(".sheet");
      if (!sheet || !(target as HTMLElement).matches(":focus-visible")) return;
      let top = 0;
      for (let el = sheet.previousElementSibling as HTMLElement | null; el; el = el.previousElementSibling as HTMLElement | null) top += el.offsetHeight;
      if (scrollY > top + 40) scrollTo({ top });
    };
    document.addEventListener("focusin", focus);
    return () => {
      seen.disconnect();
      document.removeEventListener("focusin", focus);
    };
  }, []);
  return null;
}
