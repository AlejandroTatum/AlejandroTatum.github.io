import { jumpTo } from "@/components/providers/SmoothScrollProvider";
import { settleReveals } from "@/components/proto/terminal";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const DURATION = 0.32;
/** Critically damped feel: fast out, no overshoot. */
const EASE = "power3.out";

export type OverviewZoom = {
  /** Zooms into a workspace, then calls back once the page is itself again. */
  enter: (index: number, onDone: () => void) => void;
  /** Puts the page back at once. Safe to call twice. */
  restore: () => void;
};

/**
 * Zooms the real sections out into `cells` (FLIP): they leave the flow while
 * the page keeps its height, so the scroll position survives underneath. The
 * active workspace keeps showing the part that was on screen, which makes
 * leaving through it a pure zoom.
 */
export function openOverviewZoom(cells: HTMLElement[], activeIndex: number): OverviewZoom | null {
  const main = document.querySelector<HTMLElement>(".proto-main");
  if (!main) return null;
  const topbar = document.querySelector<HTMLElement>(".bar");
  const sections = gsap.utils.toArray<HTMLElement>("[data-proto-section]", main);

  // Windows that never came on screen would leave their thumbnail empty.
  settleReveals();

  let scroll = window.scrollY;
  let front = activeIndex;
  let restored = false;
  let timeline: gsap.core.Timeline | null = null;

  const boxes = sections.map((section) => {
    const { left, top, width, height } = section.getBoundingClientRect();
    return { left, top: top + scroll, width, height };
  });
  const thumbs = cells.map((cell) => cell.getBoundingClientRect());

  const clip = (top: number, bottom: number, radius: number) =>
    `inset(${top}px 0px ${bottom}px 0px round ${radius}px)`;

  const onPage = (index: number) => ({
    x: boxes[index].left,
    y: boxes[index].top - scroll,
    scale: 1,
    clipPath: clip(0, 0, 0),
  });

  const inCell = (index: number) => {
    const box = boxes[index];
    const thumb = thumbs[index];
    const scale = thumb.width / box.width;
    const hidden = Math.max(0, box.height - thumb.height / scale);
    const offset = index === front ? gsap.utils.clamp(0, hidden, scroll - box.top) : 0;
    return {
      x: thumb.left,
      y: thumb.top - offset * scale,
      scale,
      clipPath: clip(offset, hidden - offset, 8 / scale),
    };
  };

  const moveTo = (frame: typeof inCell, onDone?: () => void) => {
    timeline?.kill();
    if (prefersReducedMotion()) {
      sections.forEach((section, index) => gsap.set(section, frame(index)));
      onDone?.();
      return;
    }
    const tl = gsap.timeline({ onComplete: onDone });
    sections.forEach((section, index) => {
      tl.to(section, { ...frame(index), duration: DURATION, ease: EASE }, 0);
    });
    timeline = tl;
  };

  const raise = (index: number) =>
    sections.forEach((section, i) => gsap.set(section, { zIndex: i === index ? 61 : 60 }));

  main.style.height = `${main.offsetHeight}px`;
  main.dataset.overview = "";
  main.inert = true;
  if (topbar) topbar.inert = true;
  sections.forEach((section, index) => {
    const { width, height } = boxes[index];
    gsap.set(section, { position: "fixed", left: 0, top: 0, width, height, transformOrigin: "0 0", ...onPage(index) });
  });
  raise(front);
  moveTo(inCell);

  const restore = () => {
    if (restored) return;
    restored = true;
    timeline?.kill();
    gsap.set(sections, { clearProps: "position,left,top,width,height,zIndex,transform,transformOrigin,clipPath" });
    main.style.height = "";
    delete main.dataset.overview;
    main.inert = false;
    if (topbar) topbar.inert = false;
    jumpTo(scroll);
    // The scroll spy sat out while the sections were off their places.
    window.dispatchEvent(new Event("scroll"));
  };

  return {
    restore,
    enter: (index, onDone) => {
      if (index !== activeIndex) {
        scroll = Math.min(boxes[index].top, document.documentElement.scrollHeight - window.innerHeight);
      }
      front = index;
      raise(index);
      moveTo(onPage, () => {
        restore();
        onDone();
      });
    },
  };
}
