import { useEffect, type RefObject } from "react";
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

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const area = name.getBoundingClientRect();
      const isNear = event.clientX > area.left - REACH && event.clientX < area.right + REACH
        && event.clientY > area.top - REACH && event.clientY < area.bottom + REACH;
      if (!isNear && !isLit) return;
      isLit = isNear;
      const boxes = letters.map((letter) => letter.getBoundingClientRect());
      letters.forEach((letter, n) => {
        const { left, top, width, height } = boxes[n];
        const far = Math.hypot(event.clientX - left - width / 2, event.clientY - top - height / 2);
        letter.style.setProperty("--lit", Math.max(0, 1 - far / REACH).toFixed(2));
      });
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, [scope]);
}
