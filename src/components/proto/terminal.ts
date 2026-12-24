import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Shared motion helpers for the desktop. The callers skip them under
 * `prefers-reduced-motion: reduce`, so server-rendered text stays intact.
 */

/** Crisply typed text: characters resolve in steps, like a real terminal. */
export function typeInto(el: HTMLElement, text: string, duration = 0.8): gsap.core.Tween {
  const proxy = { count: 0 };
  return gsap.to(proxy, {
    count: text.length,
    duration: Math.max(duration, 0.25),
    ease: `steps(${Math.max(text.length, 4)})`,
    onUpdate() {
      el.textContent = text.slice(0, Math.round(proxy.count));
    },
    onComplete() {
      el.textContent = text;
    },
  });
}

/** Windows rise into place in sequence, decelerating without a bounce. */
export function openWindows(windows: Element[]): gsap.core.Tween {
  return gsap.fromTo(
    windows,
    { scale: 0.9, y: 36, autoAlpha: 0 },
    {
      scale: 1,
      y: 0,
      autoAlpha: 1,
      duration: 0.55,
      ease: "power4.out",
      stagger: 0.08,
      clearProps: "transform,opacity,visibility",
    },
  );
}

const SETTLE_EVENT = "proto:settle";

/** Shows every window that has not opened yet, at once. */
export function settleReveals(): void {
  window.dispatchEvent(new Event(SETTLE_EVENT));
}

/**
 * Binds a workspace's entrance: windows open as they come on screen and the
 * `[data-typed]` command line inside them types itself. Observes the elements
 * instead of measuring them, because the page changes height after mount.
 * Returns a cleanup that restores the original text (for locale swaps).
 */
export function bindTerminalReveals(section: HTMLElement): () => void {
  if (prefersReducedMotion()) return () => {};

  const pending = new Set<Element>(section.querySelectorAll("[data-window]"));
  const commands = Array.from(section.querySelectorAll<HTMLElement>("[data-typed]"));
  gsap.set([...pending], { autoAlpha: 0 });

  const observer = new IntersectionObserver(
    (entries) => {
      const arriving = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      if (arriving.length === 0) return;
      arriving.forEach((el) => {
        observer.unobserve(el);
        pending.delete(el);
        const command = el.querySelector<HTMLElement>("[data-typed]");
        const text = command?.dataset.typedText;
        if (command && text) typeInto(command, text, text.length * 0.022);
      });
      openWindows(arriving);
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  pending.forEach((el) => observer.observe(el));

  const settle = () => {
    if (pending.size === 0) return;
    observer.disconnect();
    gsap.set([...pending], { clearProps: "opacity,visibility" });
    pending.clear();
  };
  window.addEventListener(SETTLE_EVENT, settle);

  return () => {
    window.removeEventListener(SETTLE_EVENT, settle);
    settle();
    commands.forEach((el) => {
      el.textContent = el.dataset.typedText ?? el.textContent;
    });
  };
}
