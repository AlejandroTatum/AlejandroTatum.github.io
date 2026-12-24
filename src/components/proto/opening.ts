import type { Lights } from "@/components/proto/room/PixelRoom";
import { openWindows, typeInto } from "@/components/proto/terminal";
import { gsap } from "@/lib/gsap";

/** The room usually arrives sooner; without it the desktop opens anyway. */
const ROOM_WAIT_SECONDS = 1.8;

/** The name climbs out of its line, and then everything under it. */
function introduce(hero: HTMLElement, at: number, tl: gsap.core.Timeline): void {
  const command = hero.querySelector<HTMLElement>("[data-typed]");
  if (command) tl.add(typeInto(command, command.dataset.typedText ?? "", 0.45), at);
  tl.from(hero.querySelectorAll(".hero-name i"), {
    yPercent: 115, duration: 0.7, ease: "power4.out", stagger: 0.035, clearProps: "transform",
  }, at + 0.1);
  tl.from(hero.querySelectorAll("[data-line]"), {
    y: 16, autoAlpha: 0, duration: 0.55, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity,visibility",
  }, at + 0.5);
}

/** Lamp first, then the bulbs run along the walls and the monitors open. */
function lightUp(lights: Lights, at: number, tl: gsap.core.Timeline): void {
  tl.set(lights, { lamp: 1 }, at);
  tl.to(lights, { bulbs: 1, duration: 1.1, ease: "sine.inOut" }, at + 0.25);
  tl.to(lights, { screens: 1, duration: 0.5, ease: "power2.out" }, at + 0.85);
}

/** Repeat visits: the windows open and the lights come on together. */
export function playQuick(hero: HTMLElement, lights: Lights): gsap.core.Timeline {
  delete document.documentElement.dataset.opening;
  const tl = gsap.timeline();
  tl.add(openWindows(gsap.utils.toArray<HTMLElement>(".tui-window", hero)), 0);
  introduce(hero, 0.15, tl);
  lightUp(lights, 0.2, tl);
  return tl;
}

/**
 * First visit: the room floats alone in the night, dark. Its lights come on,
 * it takes its place in the tiling and the rest of the desktop opens around it.
 * Any input jumps to the end.
 */
export function playOpening(hero: HTMLElement, lights: Lights, roomReady: Promise<void>): { stop: () => void } {
  const root = document.documentElement;
  const room = hero.querySelector<HTMLElement>(".hero-room")!;
  const box = room.getBoundingClientRect();
  root.dataset.opening = "";

  const tl = gsap.timeline({ paused: true, onComplete: () => stop() });
  tl.from(room, { autoAlpha: 0, duration: 0.5, ease: "power1.out" }, 0);
  lightUp(lights, 0.4, tl);
  tl.fromTo(room.querySelector("canvas"),
    { filter: "brightness(0.55)" },
    { filter: "brightness(1)", duration: 1.2, ease: "sine.inOut", clearProps: "filter" }, 0.4);
  tl.from(room, {
    x: window.innerWidth / 2 - (box.left + box.width / 2),
    y: window.innerHeight / 2 - (box.top + box.height / 2),
    duration: 0.9,
    ease: "power3.inOut",
    clearProps: "transform",
  }, 1.4);
  // Halfway there the frame of its window appears.
  tl.call(() => root.setAttribute("data-opening", "tiling"), [], 1.75);
  tl.from(hero.querySelector(".hero-id"), {
    x: -56, autoAlpha: 0, duration: 0.6, ease: "power4.out", clearProps: "transform,opacity,visibility",
  }, 1.85);
  tl.from(document.querySelector(".bar"), { y: -64, duration: 0.6, ease: "power4.out", clearProps: "transform" }, 1.95);
  introduce(hero, 1.95, tl);

  const skip = () => tl.progress(1);
  const listeners = new AbortController();
  const { signal } = listeners;
  for (const name of ["keydown", "pointerdown", "wheel"]) window.addEventListener(name, skip, { passive: true, signal });

  const wait = gsap.delayedCall(ROOM_WAIT_SECONDS, () => tl.play());
  roomReady.then(() => {
    if (signal.aborted) return;
    wait.kill();
    tl.play();
  });

  function stop() {
    listeners.abort();
    wait.kill();
    delete root.dataset.opening;
  }
  return { stop };
}
