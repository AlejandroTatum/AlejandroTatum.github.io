"use client";

import { useEffect, useRef } from "react";
import { bayer, hash } from "./noise";
import { pack } from "./palette";
import { followPoint } from "@/lib/followPoint";

/** CSS pixels per drawn pixel, more only where the painting would not reach across. */
const PIXEL = 3;
const FRAME_MS = 1000 / 30;
/** With nothing moving, only stars, windows and clouds change, and slowly. */
const IDLE_FRAME_MS = 1000 / 8;
/** Spare width for layers to slide without showing an end. */
const MARGIN = 14;

const SKY = (["0", "n", "b", "1", "2", "p"] as const).map(pack);
const STAR = ["#639fad", "#9ccfd8", "#e0def4"];

/** The painted layers (scripts/wallpaper/paint.py) are this wide; the city gate stands here. */
const PAINTED_WIDTH = 1280;
const GATE = 0.63;

/** Far to near. `lift` is the height of a layer's foot on the last workspace, `sink` how much
    lower it starts on the first one (as a share of the screen), `drift` its travel with the pointer. */
const LAYERS = [
  { name: "far", lift: 0.2, sink: 0.16, drift: 2 },
  { name: "mid", lift: 0.115, sink: 0.24, drift: 4 },
  { name: "town", lift: -0.02, sink: 0.36, drift: 7 },
  { name: "near", lift: -0.12, sink: 0.34, drift: 12 },
] as const;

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

type Painting = { layers: HTMLImageElement[]; clouds: HTMLImageElement; lights: [number, number][] };

async function loadPainting(): Promise<Painting> {
  const picture = async (name: string) => {
    const image = new Image();
    image.src = `/wallpaper/${name}.png`;
    await image.decode();
    return image;
  };
  const [clouds, lights, ...layers] = await Promise.all([
    picture("clouds"),
    fetch("/wallpaper/lights.json").then((response) => response.json() as Promise<[number, number][]>),
    ...LAYERS.map(({ name }) => picture(name)),
  ]);
  return { layers, clouds, lights };
}

type Sky = { canvas: HTMLCanvasElement; stars: { x: number; y: number; phase: number; big: boolean }[] };

/** Paints the sky once per size: a dithered dusk, the Milky Way and a cratered moon. */
function createSky(width: number, height: number): Sky {
  const horizon = height * 0.86;
  const moonX = Math.round(width * 0.8);
  const moonY = Math.round(height * (width < height ? 0.15 : 0.2));
  const moonR = Math.max(9, Math.round(Math.min(width, height) * 0.05));
  /** Distance to the middle of the Milky Way, which leans across the sky. */
  const river = (x: number, y: number) => Math.abs((x - width * 0.34) * 0.5 + (y - height * 0.3)) / (height * 0.2);
  const cloudy = (x: number, y: number) => {
    const at = (size: number, salt: number) => {
      const [cx, cy] = [Math.floor(x / size), Math.floor(y / size)];
      const smooth = (t: number) => t * t * (3 - 2 * t);
      const [tx, ty] = [smooth(x / size - cx), smooth(y / size - cy)];
      const corner = (dx: number, dy: number) => hash(cx + dx + salt, cy + dy);
      return (corner(0, 0) * (1 - tx) + corner(1, 0) * tx) * (1 - ty) + (corner(0, 1) * (1 - tx) + corner(1, 1) * tx) * ty;
    };
    return at(46, 5) * 0.55 + at(19, 90) * 0.3 + at(8, 170) * 0.15;
  };

  const canvas = layer(width, height, (out) => {
    for (let y = 0, at = 0; y < height; y++) {
      const depth = Math.min(y / horizon, 1) ** 1.9 * (SKY.length - 1.1);
      for (let x = 0; x < width; x++, at++) {
        const dx = x - moonX;
        const dy = y - moonY;
        const far = Math.hypot(dx, dy);
        const milk = Math.max(0, 1 - river(x, y)) * (cloudy(x, y) * 3.4 - 0.7);
        const halo = Math.max(0, 1 - far / (moonR * 6)) ** 2 * 2.2;
        const level = Math.min(depth + halo + Math.max(0, milk), SKY.length - 1);
        out[at] = SKY[Math.min(SKY.length - 1, Math.floor(level + bayer(x, y)))];
        if (far < moonR) {
          // A gibbous moon: lit from the right, seas and craters on its face.
          const lit = dx * 0.86 - dy * 0.34 + moonR * 0.62;
          const sea = cloudy(dx * 2.6 + 400, dy * 2.6 + 400);
          const tone = lit / moonR + bayer(x, y) * 0.35 - (sea > 0.56 ? 0.5 : 0);
          out[at] = pack(tone > 0.75 ? "t" : tone > 0.3 ? "u" : tone > 0 ? "g" : "d");
        }
      }
    }
  });

  const stars = Array.from({ length: Math.round((width * horizon) / 210) }, (_, n) => ({
    x: Math.floor(hash(n, 71) * width),
    y: Math.floor(hash(n, 72) ** 1.25 * horizon),
    phase: hash(n, 73) * 6.28,
    big: hash(n, 74) > 0.965,
  })).filter(({ x, y }, n) => Math.hypot(x - moonX, y - moonY) > moonR * 1.7 && hash(n, 75) < 0.62 + 0.6 * Math.max(0, 1 - river(x, y)));

  return { canvas, stars };
}

/** A shooting star crosses every so often: how far along it is, or null. */
function meteorAt(time: number): { n: number; along: number } | null {
  const every = 13;
  const lasts = 0.9;
  const since = (time + 9) % every;
  return since < lasts ? { n: Math.floor((time + 9) / every), along: since / lasts } : null;
}

/**
 * The night over Loja behind every window. Scrolling through the workspaces
 * lowers the gaze from the open sky to the city gate, each range at its own
 * pace, and the pointer shifts them sideways. One still frame per scroll under
 * reduced motion.
 */
export function Wallpaper({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sky: Sky | null = null;
    let painting: Painting | null = null;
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
      if (!sky) return;
      const { width, height } = canvas;
      context.drawImage(sky.canvas, 0, 0);
      for (const { x, y, phase, big } of sky.stars) {
        const wave = Math.sin(time * 0.6 + phase);
        context.fillStyle = STAR[wave > 0.5 ? 2 : wave > -0.4 ? 1 : 0];
        const at = (x - Math.round(look) + width) % width;
        context.fillRect(at, y, 1, 1);
        if (big && wave > -0.2) {
          context.fillRect(at - 1, y, 3, 1);
          context.fillRect(at, y - 1, 1, 3);
        }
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
      if (!painting) return;
      const { layers, clouds, lights } = painting;
      const slide = Math.round(time * 0.9) % PAINTED_WIDTH;
      const cloudsY = Math.round(height * (0.36 + (1 - gaze) * 0.1));
      for (const x of [-slide, PAINTED_WIDTH - slide]) context.drawImage(clouds, x, cloudsY);

      // Narrow screens keep the city gate in view.
      const left = Math.min(Math.max(PAINTED_WIDTH * GATE - width * GATE, MARGIN), PAINTED_WIDTH - width - MARGIN);
      LAYERS.forEach(({ name, lift, sink, drift }, depth) => {
        const image = layers[depth];
        const x = -Math.round(left + look * drift);
        const foot = Math.round(height * (1 - lift + (1 - gaze) * sink));
        const y = foot - image.height;
        context.drawImage(image, x, y);
        if (name !== "town") return;
        lights.forEach(([lx, ly], n) => {
          if (Math.sin(time * 0.5 + n * 2.4) < 0.72) return;
          context.fillStyle = "#6b4748";
          context.fillRect(x + lx, y + ly, 2, 2);
        });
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
      const pixel = Math.max(PIXEL, Math.ceil(canvas.clientWidth / (PAINTED_WIDTH - MARGIN * 2)));
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth / pixel));
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight / pixel));
      sky = createSky(canvas.width, canvas.height);
      paint();
    });
    const listeners = new AbortController();
    const passive = { passive: true, signal: listeners.signal };
    followPoint(({ x }) => {
      target = (x / window.innerWidth) * 2 - 1;
    }, listeners.signal);
    window.addEventListener("scroll", () => {
      if (reducedMotion.matches) update();
    }, passive);
    document.addEventListener("visibilitychange", update, passive);
    reducedMotion.addEventListener("change", update, passive);
    resizer.observe(canvas);
    let mounted = true;
    loadPainting().then((loaded) => {
      if (!mounted) return;
      painting = loaded;
      paint();
    }, () => {
      // The sky alone is a complete background.
    });
    gaze = progress();
    update();

    return () => {
      mounted = false;
      cancelAnimationFrame(request);
      resizer.disconnect();
      listeners.abort();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
