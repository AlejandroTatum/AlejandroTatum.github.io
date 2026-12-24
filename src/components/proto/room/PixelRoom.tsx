"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import {
  aimLight, calm, followLight, loadRoom, renderRoom, restLight, ROOM_HEIGHT, ROOM_WIDTH, thingAt,
  type Point, type Room, type Thing,
} from "./scene";

const FRAME_MS = 1000 / 30;
/** Time for a poked thing to react before the page moves on. */
const REACTION_MS = 420;

/** What the visitor can do with a thing in the room. */
export type Spot = { label: string; onSelect?: () => void };
type Tip = { thing: Thing; x: number; y: number };

/** What is switched on, 0 to 1 each. The opening moves them from dark to lit. */
export type Lights = Record<"lamp" | "bulbs" | "screens", number>;

type PixelRoomProps = {
  label: string;
  className?: string;
  spots: Partial<Record<Thing, Spot>>;
  lights: RefObject<Lights>;
  /** The room has arrived and its first frame is drawn. */
  onReady: () => void;
};

/**
 * Alejandro's room at night, relit by the pointer. Its things react to the
 * pointer and lead somewhere; the lamp switches on and off. One still frame
 * under reduced motion, where the things still work.
 */
export function PixelRoom({ label, className, spots, lights, onReady }: PixelRoomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  const isSpot = useEffectEvent((thing: Thing) => thing in spots);
  const ready = useEffectEvent(onReady);
  const select = useEffectEvent((thing: Thing) => spots[thing]?.onSelect?.());

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let room: Room | null = null;
    const image = context.createImageData(ROOM_WIDTH, ROOM_HEIGHT);
    const pixels = new Uint32Array(image.data.buffer);
    const light = restLight(0);
    const mood = calm();
    const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Guayaquil" }).format(new Date()));
    mood.asleep = hour >= 22 || hour < 6;
    /** The visitor's switch, on top of what the opening allows. */
    let lampSwitch = 1;
    mood.lamp = lights.current.lamp;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /** Pointer in viewport pixels, so that scrolling keeps it over the right spot. */
    let pointer: Point | null = null;
    let onScreen = false;
    let request = 0;
    let last = 0;
    let time = 0;
    /** Milliseconds a frame takes here: slow devices draw fewer, so the page stays responsive. */
    let cost = 0;
    let leaving = 0;

    const toRoom = (point: Point): Point => {
      const box = canvas.getBoundingClientRect();
      return {
        x: ((point.x - box.left) / box.width) * ROOM_WIDTH,
        y: ((point.y - box.top) / box.height) * ROOM_HEIGHT,
      };
    };

    const paint = () => {
      if (!room) return;
      mood.bulbs = lights.current.bulbs;
      mood.screens = lights.current.screens;
      renderRoom(room, pixels, light, time, mood);
      context.putImageData(image, 0, 0);
    };

    /** Points at a thing, and hangs its label over its highest pixel. */
    const hover = (thing: Thing) => {
      if (!room || thing === mood.hover) return;
      mood.hover = thing;
      canvas.style.cursor = thing === "none" ? "" : "pointer";
      if (thing === "none") {
        setTip(null);
        return;
      }
      let left = ROOM_WIDTH;
      let right = 0;
      let top = ROOM_HEIGHT;
      for (let y = 0; y < ROOM_HEIGHT; y++) {
        for (let x = 0; x < ROOM_WIDTH; x++) {
          if (thingAt(room, { x, y }) !== thing) continue;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
        }
      }
      setTip({ thing, x: ((left + right) / 2 / ROOM_WIDTH) * 100, y: (top / ROOM_HEIGHT) * 100 });
    };

    const look = (event: PointerEvent) => {
      if (!room) return;
      const thing = thingAt(room, toRoom({ x: event.clientX, y: event.clientY }));
      hover(isSpot(thing) ? thing : "none");
      if (reducedMotion.matches) paint();
    };

    const poke = (event: MouseEvent) => {
      if (!room) return;
      const thing = thingAt(room, toRoom({ x: event.clientX, y: event.clientY }));
      if (!isSpot(thing)) return;
      mood.poked[thing] = time;
      if (thing === "lamp") {
        lampSwitch = 1 - lampSwitch;
        if (reducedMotion.matches) {
          mood.lamp = lampSwitch;
          paint();
        }
        return;
      }
      window.clearTimeout(leaving);
      leaving = window.setTimeout(() => select(thing), reducedMotion.matches ? 0 : REACTION_MS);
    };

    const frame = (now: number) => {
      if (!room) return;
      request = requestAnimationFrame(frame);
      // A little slack, or a 60 Hz display would drop to 20 fps.
      if (now - last < Math.max(FRAME_MS, cost * 3) - 4) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt;
      mood.lamp += (lampSwitch * lights.current.lamp - mood.lamp) * (1 - Math.exp(-dt * 12));
      followLight(light, pointer ? aimLight(room, toRoom(pointer)) : restLight(time), dt);
      const began = performance.now();
      paint();
      cost += (performance.now() - began - cost) * 0.1;
    };

    const update = () => {
      cancelAnimationFrame(request);
      if (!room) return;
      if (reducedMotion.matches) {
        time = 0;
        Object.assign(light, restLight(0));
        paint();
      } else if (onScreen && !document.hidden) {
        last = performance.now();
        request = requestAnimationFrame(frame);
      }
    };

    const follow = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
    };
    // Touch events, because the browser cancels pointer events as soon as a touch scrolls.
    const followTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) pointer = { x: touch.clientX, y: touch.clientY };
    };
    const release = () => {
      pointer = null;
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    const listeners = new AbortController();
    const passive = { passive: true, signal: listeners.signal };
    window.addEventListener("pointermove", follow, passive);
    window.addEventListener("touchstart", followTouch, passive);
    window.addEventListener("touchmove", followTouch, passive);
    window.addEventListener("touchend", release, passive);
    window.addEventListener("touchcancel", release, passive);
    document.documentElement.addEventListener("pointerleave", release, passive);
    document.addEventListener("visibilitychange", update, passive);
    reducedMotion.addEventListener("change", update, passive);
    canvas.addEventListener("pointermove", look, passive);
    canvas.addEventListener("pointerleave", () => hover("none"), passive);
    canvas.addEventListener("click", poke, passive);

    observer.observe(canvas);
    let mounted = true;
    loadRoom().then((loaded) => {
      if (!mounted) return;
      room = loaded;
      paint();
      canvas.dataset.ready = "";
      update();
      ready();
    }, () => {
      // Offline or blocked: the window stays dark and the rest of the page works.
    });

    return () => {
      mounted = false;
      cancelAnimationFrame(request);
      window.clearTimeout(leaving);
      observer.disconnect();
      listeners.abort();
    };
  }, [lights]);

  return (
    <div className={className}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        width={ROOM_WIDTH}
        height={ROOM_HEIGHT}
        style={{ display: "block", width: "100%", height: "auto", imageRendering: "pixelated" }}
      />
      {tip ? (
        <span className="room-tip" aria-hidden="true" style={{ left: `${tip.x}%`, top: `${tip.y}%` }}>
          {spots[tip.thing]?.label}
        </span>
      ) : null}
    </div>
  );
}
