"use client";

import { useEffect, useRef } from "react";
import { bayer, hash } from "./noise";
import { pack, type ColorKey } from "./palette";

/** CSS pixels per drawn pixel. */
const PIXEL = 4;
const FRAME_MS = 1000 / 30;
/** With nothing moving, only the stars change, and slowly. */
const IDLE_FRAME_MS = 1000 / 8;
/** Extra drawing on each side, for layers to slide without showing an end. */
const MARGIN = 14;

const SKY = (["0", "n", "b", "1", "2", "p"] as const).map(pack);
const STAR = ["#639fad", "#9ccfd8", "#e0def4"];
const LIGHTS = (["k", "w", "y", "y"] as const).map(pack);

type Ridge = {
  body: ColorKey; moonlit: ColorKey; mist: ColorKey;
  crest: number; rise: number; width: number; seed: number;
  /** Sideways travel with the pointer, and how far below it starts on the first workspace. */
  drift: number; sink: number;
};

/** Far to near: closer mountains are darker, lower and move more. */
const RIDGES: readonly Ridge[] = [
  { body: "d", moonlit: "7", mist: "2", crest: 0.62, rise: 0.34, width: 74, seed: 11, drift: 2, sink: 0.2 },
  { body: "h", moonlit: "o", mist: "6", crest: 0.77, rise: 0.25, width: 52, seed: 23, drift: 5, sink: 0.34 },
  { body: "0", moonlit: "s", mist: "n", crest: 0.9, rise: 0.13, width: 38, seed: 37, drift: 10, sink: 0.5 },
];

/** Jagged 0..1 profile: straight slopes between random peaks, with smaller ones on top. */
function profile(x: number, width: number, seed: number): number {
  const slope = (size: number, salt: number) => {
    const cell = Math.floor(x / size);
    const t = x / size - cell;
    return hash(cell, salt) * (1 - t) + hash(cell + 1, salt) * t;
  };
  return slope(width, seed) * 0.7 + slope(width / 4, seed + 1) * 0.22 + slope(width / 13, seed + 2) * 0.08;
}

const crestAt = (ridge: Ridge, x: number, height: number) =>
  Math.round((ridge.crest - profile(x, ridge.width, ridge.seed) * ridge.rise) * height);

/** Runs `draw` over a fresh canvas of raw pixels. */
function layer(width: number, height: number, draw: (out: Uint32Array) => void): HTMLCanvasElement {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const image = context.createImageData(width, height);
  draw(new Uint32Array(image.data.buffer));
  context.putImageData(image, 0, 0);
  return canvas;
}

type Scene = {
  sky: HTMLCanvasElement;
  ridges: HTMLCanvasElement[];
  stars: { x: number; y: number; phase: number }[];
};

/** Paints the night once, one canvas per depth: sky and moon, then each ridge. */
function createScene(width: number, height: number): Scene {
  const horizon = height * 0.8;
  const moonX = Math.round(width * 0.8);
  const moonY = Math.round(height * (width < height ? 0.15 : 0.2));
  const moonR = Math.max(7, Math.round(height * 0.05));

  const sky = layer(width, height, (out) => {
    for (let y = 0, at = 0; y < height; y++) {
      const depth = Math.min(y / horizon, 1) ** 1.6 * (SKY.length - 1.2);
      for (let x = 0; x < width; x++, at++) {
        const dx = x - moonX;
        const dy = y - moonY;
        const far = Math.hypot(dx, dy);
        const level = Math.min(depth + Math.max(0, 1 - far / (moonR * 5)) * 1.5, SKY.length - 1);
        out[at] = SKY[Math.min(SKY.length - 1, Math.floor(level + bayer(x, y)))];
        if (far < moonR && Math.hypot(dx - moonR * 0.45, dy + moonR * 0.25) > moonR * 0.86) out[at] = pack("t");
      }
    }
  });

  const wide = width + MARGIN * 2;
  const ridges = RIDGES.map((ridge, depth) =>
    layer(wide, height, (out) => {
      const [body, moonlit, mist] = [ridge.body, ridge.moonlit, ridge.mist].map(pack);
      for (let x = 0; x < wide; x++) {
        const crest = crestAt(ridge, x, height);
        // Slopes that fall towards the moon catch its light, fading downhill.
        const reach = Math.max(0, crestAt(ridge, x + 3, height) - crestAt(ridge, x - 3, height) + 1.5) * 4;
        for (let y = Math.max(0, crest); y < height; y++) {
          const dither = bayer(x, y);
          const haze = (y / height - ridge.crest) * 7;
          out[y * wide + x] = 1 - (y - crest) / reach > dither ? moonlit : haze > dither ? mist : body;
        }
      }
      if (depth !== 1) return;
      // The town sleeps in the valley, on the middle ridge.
      for (let n = 0; n < wide * 1.6; n++) {
        const x = Math.floor(((hash(n, 91) + hash(n, 92)) / 2) * wide);
        const y = Math.floor(height * (0.785 + hash(n, 93) ** 0.7 * 0.12));
        if (y >= crestAt(ridge, x, height) + 2) out[y * wide + x] = LIGHTS[Math.floor(hash(n, 94) * LIGHTS.length)];
      }
    }));

  const stars = Array.from({ length: Math.round((width * horizon) / 260) }, (_, n) => ({
    x: Math.floor(hash(n, 71) * width),
    y: Math.floor(hash(n, 72) ** 1.3 * horizon),
    phase: hash(n, 73) * 6.28,
  })).filter(({ x, y }) => Math.hypot(x - moonX, y - moonY) > moonR * 1.6);

  return { sky, ridges, stars };
}

/** A shooting star crosses every so often: how far along it is, or null. */
function meteorAt(time: number): { n: number; along: number } | null {
  const every = 13;
  const lasts = 0.9;
  const since = (time + 9) % every;
  return since < lasts ? { n: Math.floor((time + 9) / every), along: since / lasts } : null;
}

/**
 * The night behind every window. Scrolling through the workspaces lowers the
 * gaze from the open sky to the town, each ridge at its own pace, and the
 * pointer shifts them sideways. One still frame per scroll under reduced motion.
 */
export function Wallpaper({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: Scene | null = null;
    let request = 0;
    let last = 0;
    let time = 0;
    /** Where the visitor looks sideways, -1 to 1, and the eased value drawn. */
    let target = 0;
    let look = 0;
    let gaze = 0;

    const progress = () => {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      return range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    };

    const paint = () => {
      if (!scene) return;
      const { width, height } = canvas;
      context.drawImage(scene.sky, 0, 0);
      for (const { x, y, phase } of scene.stars) {
        const wave = Math.sin(time * 0.6 + phase);
        context.fillStyle = STAR[wave > 0.5 ? 2 : wave > -0.4 ? 1 : 0];
        context.fillRect((x - Math.round(look) + width) % width, y, 1, 1);
      }
      const meteor = reducedMotion.matches ? null : meteorAt(time);
      if (meteor) {
        const x0 = width * (0.15 + hash(meteor.n, 5) * 0.5);
        const y0 = height * (0.05 + hash(meteor.n, 6) * 0.2);
        for (let tail = 0; tail < 14; tail++) {
          const step = meteor.along * 60 - tail;
          if (step < 0) break;
          context.fillStyle = STAR[tail < 3 ? 2 : tail < 8 ? 1 : 0];
          context.fillRect(Math.round(x0 + step), Math.round(y0 + step * 0.45), 1, 1);
        }
      }
      RIDGES.forEach((ridge, depth) => {
        const down = Math.round((1 - gaze) * ridge.sink * height);
        context.drawImage(scene!.ridges[depth], -MARGIN - Math.round(look * ridge.drift), down);
      });
    };

    const frame = (now: number) => {
      request = requestAnimationFrame(frame);
      const goal = progress();
      const moving = Math.abs(target - look) > 0.01 || Math.abs(goal - gaze) > 0.001 || meteorAt(time) !== null;
      if (now - last < (moving ? FRAME_MS : IDLE_FRAME_MS) - 4) return;
      const dt = Math.min((now - last) / 1000, IDLE_FRAME_MS / 1000);
      last = now;
      time += dt;
      look += (target - look) * (1 - Math.exp(-dt * 4));
      gaze += (goal - gaze) * (1 - Math.exp(-dt * 9));
      paint();
    };

    const update = () => {
      cancelAnimationFrame(request);
      if (reducedMotion.matches) {
        look = 0;
        gaze = progress();
        paint();
      } else if (!document.hidden) {
        last = performance.now();
        request = requestAnimationFrame(frame);
      }
    };

    const resizer = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / PIXEL));
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / PIXEL));
      scene = createScene(canvas.width, canvas.height);
      paint();
    });
    const listeners = new AbortController();
    const passive = { passive: true, signal: listeners.signal };
    window.addEventListener("pointermove", (event) => {
      target = (event.clientX / window.innerWidth) * 2 - 1;
    }, passive);
    window.addEventListener("scroll", () => {
      if (reducedMotion.matches) update();
    }, passive);
    document.addEventListener("visibilitychange", update, passive);
    reducedMotion.addEventListener("change", update, passive);
    resizer.observe(canvas);
    gaze = progress();
    update();

    return () => {
      cancelAnimationFrame(request);
      resizer.disconnect();
      listeners.abort();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
