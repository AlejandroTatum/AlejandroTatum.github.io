import { useEffect, type RefObject } from "react";
import { followPoint } from "@/lib/followPoint";
import { prefersReducedMotion } from "@/lib/gsap";

/** How far the pointer's light reaches over the name, in pixels. */
const REACH = 130;

/** The light that follows the pointer round the room also warms the letters of the name. */
export function useLitLetters(scope: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const name = scope.current?.querySelector<HTMLElement>(".hero-name");
    if (!name || prefersReducedMotion()) return;
    const letters = Array.from(name.querySelectorAll("i"));
    let isLit = false;

    const listeners = new AbortController();
    followPoint(({ x, y }) => {
      const area = name.getBoundingClientRect();
      const isNear = x > area.left - REACH && x < area.right + REACH
        && y > area.top - REACH && y < area.bottom + REACH;
      if (!isNear && !isLit) return;
      isLit = isNear;
      const boxes = letters.map((letter) => letter.getBoundingClientRect());
      letters.forEach((letter, n) => {
        const { left, top, width, height } = boxes[n];
        const far = Math.hypot(x - left - width / 2, y - top - height / 2);
        letter.style.setProperty("--lit", Math.max(0, 1 - far / REACH).toFixed(2));
      });
    }, listeners.signal);
    return () => listeners.abort();
  }, [scope]);
}
