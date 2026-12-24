import { prefersReducedMotion } from "@/lib/gsap";

/** Asks the projects strip to move by `detail` columns. */
export const COLUMN_EVENT = "proto:column";

/** Brings a project's column to the middle of its strip. */
export function centerColumn(column: HTMLElement): void {
  const strip = column.closest(".columns");
  strip?.scrollTo({
    left: column.offsetLeft - (strip.clientWidth - column.offsetWidth) / 2,
    behavior: prefersReducedMotion() ? "instant" : "smooth",
  });
}
