"use client";

import { useEffect, useRef } from "react";
import { bayer, hash } from "./geometry";
import { pack, type ColorKey } from "./palette";

/** CSS pixels per drawn pixel. */
const PIXEL = 4;
const FRAME_MS = 1000 / 20;
/** With the pointer still, only the stars change, and slowly. */
const IDLE_FRAME_MS = 1000 / 4;

const SKY = (["0", "n", "b", "1", "2", "p"] as const).map(pack);
const STAR = (["F", "f", "t"] as const).map(pack);
const LIGHTS = (["k", "w", "y", "y"] as const).map(pack);

type Ridge = { body: ColorKey; moonlit: ColorKey; mist: ColorKey; crest: number; rise: number; width: number; seed: number; drift: number };

/** Far to near: closer mountains are darker, lower and move more with the pointer. */
const RIDGES: readonly Ridge[] = [
  { body: "d", moonlit: "7", mist: "2", crest: 0.62, rise: 0.34, width: 74, seed: 11, drift: 2 },
  { body: "h", moonlit: "o", mist: "6", crest: 0.77, rise: 0.25, width: 52, seed: 23, drift: 5 },
  { body: "0", moonlit: "s", mist: "n", crest: 0.9, rise: 0.13, width: 38, seed: 37, drift: 10 },
];
const TOWN_DRIFT = 7;
const SKY_DRIFT = 1;

/** Jagged 0..1 profile: straight slopes between random peaks, with smaller ones on top. */
function profile(x: number, width: number, seed: number): number {
  const slope = (size: number, salt: number) => {
    const cell = Math.floor(x / size);
    const t = x / size - cell;
    return hash(cell, salt) * (1 - t) + hash(cell + 1, salt) * t;
  };
  return slope(width, seed) * 0.7 + slope(width / 4, seed + 1) * 0.22 + slope(width / 13, seed + 2) * 0.08;
}

function crestAt(ridge: Ridge, x: number, height: number): number {
  return Math.round((ridge.crest - profile(x, ridge.width, ridge.seed) * ridge.rise) * height);
}

/** Draws the night outside: sky, moon, stars, three ridges and a town between them. */
function draw(out: Uint32Array, width: number, height: number, time: number, look: number): void {
  const horizon = height * 0.66;
  const moonX = Math.round(width * 0.8 - look * SKY_DRIFT);
  const moonY = Math.round(height * (width < height ? 0.15 : 0.22));
  const moonR = Math.max(7, Math.round(height * 0.055));

  for (let y = 0, at = 0; y < height; y++) {
    const depth = Math.min(y / horizon, 1) ** 1.6 * (SKY.length - 1.2);
    for (let x = 0; x < width; x++, at++) {
      const dx = x - moonX;
      const dy = y - moonY;
      const far = Math.hypot(dx, dy);
      const halo = Math.max(0, 1 - far / (moonR * 5)) * 1.5;
      const level = Math.min(depth + halo, SKY.length - 1);
      out[at] = SKY[Math.min(SKY.length - 1, Math.floor(level + bayer(x, y)))];
      if (far < moonR && Math.hypot(dx - moonR * 0.45, dy + moonR * 0.25) > moonR * 0.86) out[at] = STAR[2];
    }
  }

  const stars = Math.round((width * horizon) / 260);
  for (let n = 0; n < stars; n++) {
    const x = Math.floor(hash(n, 71) * width - look * SKY_DRIFT + width) % width;
    const y = Math.floor(hash(n, 72) ** 1.5 * horizon);
    if (Math.hypot(x - moonX, y - moonY) < moonR * 1.6) continue;
    const wave = Math.sin(time * 0.6 + hash(n, 73) * 6.28);
    out[y * width + x] = STAR[wave > 0.5 ? 2 : wave > -0.4 ? 1 : 0];
  }

  RIDGES.forEach((ridge, layer) => {
    const body = pack(ridge.body);
    const moonlit = pack(ridge.moonlit);
    const mist = pack(ridge.mist);
    const shift = Math.round(look * ridge.drift);
    const foot = ridge.crest * height;
    for (let x = 0; x < width; x++) {
      const crest = crestAt(ridge, x + shift, height);
      // Slopes that fall towards the moon catch its light, fading downhill.
      const facing = crestAt(ridge, x + shift + 3, height) - crestAt(ridge, x + shift - 3, height);
      const reach = Math.max(0, facing + 1.5) * 4;
      for (let y = Math.max(0, crest); y < height; y++) {
        const dither = bayer(x + shift, y);
        const lit = 1 - (y - crest) / reach;
        const haze = ((y - foot) / height) * 7;
        out[y * width + x] = lit > dither ? moonlit : haze > dither ? mist : body;
      }
    }
    // The town sits in the valley, in front of the middle ridge and behind the near one.
    if (layer !== 1) return;
    const townShift = Math.round(look * TOWN_DRIFT);
    for (let n = 0; n < width * 1.6; n++) {
      const spread = (hash(n, 91) + hash(n, 92)) / 2;
      const x = Math.floor(spread * width) - townShift;
      const y = Math.floor(height * (0.785 + hash(n, 93) ** 0.7 * 0.12));
      if (x >= 0 && x < width && y >= crestAt(ridge, x + shift, height) + 2) {
        out[y * width + x] = LIGHTS[Math.floor(hash(n, 94) * LIGHTS.length)];
      }
    }
  });
}

/** What the room's window looks at. Decorative; one still frame under reduced motion. */
export function NightView({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let image = context.createImageData(1, 1);
    let pixels = new Uint32Array(image.data.buffer);
    let onScreen = false;
    let request = 0;
    let last = 0;
    let time = 0;
    /** Where the visitor looks, -1 (left) to 1 (right), and the eased value drawn. */
    let target = 0;
    let look = 0;

    const paint = () => {
      draw(pixels, image.width, image.height, time, look);
      context.putImageData(image, 0, 0);
    };

    const frame = (now: number) => {
      request = requestAnimationFrame(frame);
      const moving = Math.abs(target - look) > 0.01;
      if (now - last < (moving ? FRAME_MS : IDLE_FRAME_MS) - 4) return;
      const dt = Math.min((now - last) / 1000, IDLE_FRAME_MS / 1000);
      last = now;
      time += dt;
      look += (target - look) * (1 - Math.exp(-dt * 4));
      paint();
    };

    const update = () => {
      cancelAnimationFrame(request);
      if (reducedMotion.matches) {
        time = 0;
        look = 0;
        paint();
      } else if (onScreen && !document.hidden) {
        last = performance.now();
        request = requestAnimationFrame(frame);
      }
    };

    const resizer = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / PIXEL));
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / PIXEL));
      image = context.createImageData(canvas.width, canvas.height);
      pixels = new Uint32Array(image.data.buffer);
      paint();
    });
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    const follow = (event: PointerEvent) => {
      target = (event.clientX / window.innerWidth) * 2 - 1;
    };
    const listeners = new AbortController();
    window.addEventListener("pointermove", follow, { passive: true, signal: listeners.signal });
    document.addEventListener("visibilitychange", update, { signal: listeners.signal });
    reducedMotion.addEventListener("change", update, { signal: listeners.signal });
    resizer.observe(canvas);
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(request);
      resizer.disconnect();
      observer.disconnect();
      listeners.abort();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
