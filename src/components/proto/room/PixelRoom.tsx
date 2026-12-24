"use client";

import { useEffect, useRef } from "react";
import {
  aimLight, createRoom, followLight, renderRoom, restLight, ROOM_HEIGHT, ROOM_WIDTH, type Point,
} from "./scene";

const FRAME_MS = 1000 / 30;

/** Alejandro's room at night, relit by the pointer. One still frame under reduced motion. */
export function PixelRoom({ label, className }: { label: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const room = createRoom();
    const image = context.createImageData(ROOM_WIDTH, ROOM_HEIGHT);
    const pixels = new Uint32Array(image.data.buffer);
    const light = restLight(0);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /** Pointer in viewport pixels, so that scrolling keeps it over the right spot. */
    let pointer: Point | null = null;
    let onScreen = false;
    let request = 0;
    let last = 0;
    let time = 0;

    const paint = () => {
      renderRoom(room, pixels, light, time);
      context.putImageData(image, 0, 0);
    };

    const frame = (now: number) => {
      request = requestAnimationFrame(frame);
      // A little slack, or a 60 Hz display would drop to 20 fps.
      if (now - last < FRAME_MS - 4) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt;
      let target = restLight(time);
      if (pointer) {
        const box = canvas.getBoundingClientRect();
        target = aimLight(room, {
          x: ((pointer.x - box.left) / box.width) * ROOM_WIDTH,
          y: ((pointer.y - box.top) / box.height) * ROOM_HEIGHT,
        });
      }
      followLight(light, target, dt);
      paint();
    };

    const update = () => {
      cancelAnimationFrame(request);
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

    paint();
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      listeners.abort();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      width={ROOM_WIDTH}
      height={ROOM_HEIGHT}
      className={className}
      style={{ display: "block", width: "100%", height: "auto", imageRendering: "pixelated" }}
    />
  );
}
