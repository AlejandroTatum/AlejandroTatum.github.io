import { NORMALS, type Actor, type Room, type Surface, type Thing } from "./load";
import { BAYER, hash } from "./noise";
import { glow, type ColorKey } from "./palette";

export { loadRoom, parseRoom, type Room, type Thing } from "./load";

export interface Point { x: number; y: number }
export interface Light { x: number; y: number; z: number }

/** NORMALS flattened: the frame loop reads them a hundred thousand times. */
const FACING = Float32Array.from(NORMALS.flat());

/** The room's canvas, known before the room itself has arrived. */
export const ROOM_WIDTH = 480;
export const ROOM_HEIGHT = 360;

// ---- the light that follows the pointer ------------------------------------------------------

/** Where a pointer at canvas pixel (x, y) puts the light: just off the surface under it. */
export function aimLight(room: Room, pointer: Point): Light {
  let { x, y } = pointer;
  // Outside the room, walk towards its middle until there is something to light.
  for (let step = 0; step < 60; step++) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    const at = py * ROOM_WIDTH + px;
    if (px >= 0 && py >= 0 && px < ROOM_WIDTH && py < ROOM_HEIGHT && room.inks[at] !== 0) {
      const [nx, ny, nz] = NORMALS[room.normal[at]];
      return { x: room.wx[at] + nx * 20, y: room.wy[at] + ny * 20, z: room.wz[at] + nz * 20 };
    }
    x += (ROOM_WIDTH / 2 - x) * 0.08;
    y += (ROOM_HEIGHT * 0.55 - y) * 0.08;
  }
  return restLight(0);
}

/** With nobody pointing, the light stays by the lamp and drifts very slowly. */
export function restLight(time: number): Light {
  return { x: 100 + Math.sin(time * 0.17) * 9, y: 40 + Math.sin(time * 0.11 + 1) * 7, z: 40 };
}

/** Exponential approach: independent of the frame rate and unable to overshoot. */
export function followLight(light: Light, target: Light, dt: number): void {
  const k = 1 - Math.exp(-dt * 4.5);
  light.x += (target.x - light.x) * k;
  light.y += (target.y - light.y) * k;
  light.z += (target.z - light.z) * k;
}

// ---- small life ------------------------------------------------------------------------------

const CODE: ColorKey[] = ["i", "f", "r", "u", "y", "u", "f"];

/** One pixel of a window full of code, `scroll` lines down. */
function codeAt(u: number, v: number, seed: number, scroll: number): ColorKey {
  if (v & 1) return "b";
  const line = (v >> 1) + scroll;
  if (hash(line, seed) < 0.14) return "b";
  const c = u - Math.floor(hash(line, seed + 1) * 3) * 2;
  if (c < 0 || c > 4 + Math.floor(hash(line, seed + 2) * 20)) return "b";
  const word = Math.floor(c / 4);
  if (c % 4 === 3 && hash(line * 7 + word, seed) > 0.3) return "b";
  return CODE[Math.floor(hash(line * 5 + word, seed + 3) * CODE.length)];
}

const SCREEN = { width: 56, height: 37 };

/** Tiled desktop: a bar with pills over windows with one pixel gaps. */
function screenAt(monitor: number, u: number, v: number, time: number): ColorKey {
  if (v < 2) return u < 4 ? "r" : (u > 4 && u < 14) || (u > 22 && u < 33) || u > 46 ? "q" : "n";
  const split = monitor === 0 ? 33 : 20;
  const onLeft = u < split;
  const stacked = onLeft === (monitor === 1);
  const upper = v < 20;
  const x0 = onLeft ? 0 : split + 1;
  const x1 = onLeft ? split - 1 : SCREEN.width - 1;
  const y0 = stacked && !upper ? 21 : 3;
  const y1 = stacked && upper ? 19 : SCREEN.height - 1;
  if (u < x0 || u > x1 || v < y0 || v > y1) return "n";
  if (u === x0 || u === x1 || v === y0 || v === y1) return monitor === 0 && onLeft ? "r" : "o";
  const iu = u - x0 - 2;
  const iv = v - y0 - 2;
  if (iu < 0 || u > x1 - 2 || iv < 0 || iv > y1 - y0 - 4) return "b";
  if (monitor === 0) return codeAt(iu, iv, onLeft ? 3 : upper ? 17 : 29, onLeft ? Math.floor(time / 1.6) : 0);
  if (!onLeft) return codeAt(iu, iv, 41, Math.floor(time / 2.7 + 0.5));
  if (!upper) return codeAt(iu, iv, 53, 0);
  const load = 3 + 4 * (1 + Math.sin(time * 0.9 + iu * 0.7) * Math.cos(time * 0.4 + iu));
  return iu % 2 === 0 && 12 - iv < load ? (12 - iv > 7 ? "f" : "p") : "b";
}

const LED_COLORS = { love: ["4", "5", "l"], leaf: ["p", "F", "f"], gold: ["e", "k", "w"] } as const;

/** Two whirls in a night sky over a village, turning slowly. */
function paintAt(u: number, v: number, time: number): ColorKey {
  const cypress = u - 3 + Math.sin(v * 0.7 + time * 0.8) * 0.7;
  if (v > 7 && Math.abs(cypress) < (v - 7) * 0.13) return v & 1 ? "1" : "0";
  if (v > 23 + Math.sin(u * 0.5) * 1.5) return v > 25 && hash(u, v) > 0.86 ? "y" : (u + v) % 3 ? "1" : "2";
  for (const [x, y, size] of [[15, 5, 2.6], [5, 3, 1.4], [10, 19, 1.4], [17, 17, 1.6]]) {
    const far = Math.hypot(u - x, v - y);
    if (far < size) return "y";
    if (far < size + 1.6 && Math.sin(far * 3 - time * 1.5) > -0.3) return "w";
  }
  const whirl = (x: number, y: number, turn: number) => {
    const far = Math.hypot(u - x, (v - y) * 1.2);
    return Math.sin(far * 1.5 + Math.atan2(v - y, u - x) * turn - time * 1.1) / (1 + far * 0.06);
  };
  const wave = whirl(8, 11, 2) + whirl(16, 13, -2) * 0.7;
  return wave > 0.75 ? "f" : wave > 0.2 ? "F" : wave > -0.4 ? "p" : "2";
}

/** What the visitor is doing to the room. */
export interface Mood {
  /** The thing under the pointer. */
  hover: Thing;
  /** Desk lamp, 0 off to 1 on. */
  lamp: number;
  /** When each thing was last poked, on the room's clock. */
  poked: Partial<Record<Thing, number>>;
  /** Late at night in Loja the penguin sleeps, as in Alejandro's own terminal. */
  asleep: boolean;
}
export const calm = (): Mood => ({ hover: "none", lamp: 1, poked: {}, asleep: false });

const HOP_SECONDS = 0.8;
/** Two quick hops after a poke. */
function hop(mood: Mood, thing: Thing, time: number, height: number): number {
  const since = time - (mood.poked[thing] ?? -9);
  return since < HOP_SECONDS ? Math.round(Math.abs(Math.sin((since / HOP_SECONDS) * 2 * Math.PI)) * height) : 0;
}

/** Which drawing a thing shows now, and how many canvas pixels it is off the ground. */
function pose(name: string, time: number, mood: Mood): [frame: string, lift: number] {
  const busy = mood.hover === name;
  switch (name) {
    case "penguin": {
      const lift = hop(mood, "penguin", time, 11);
      if (busy) return [Math.floor(time * 3) % 2 ? "cheer" : "wave", lift];
      const breath = Math.sin(time * 1.4) > 0 ? 1 : 0;
      if (mood.asleep) return [`night${breath}`, lift];
      const glance = time % 12;
      if (glance > 10.2) return [glance < 11.1 ? "aside0" : "aside1", lift];
      return [`watch${breath}`, lift];
    }
    case "cat": {
      if (busy) return ["awake", hop(mood, "cat", time, 5)];
      if (time % 7.3 < 0.2) return ["ear", 0];
      const flick = time % 8.7;
      if (flick > 7.4) return [flick > 7.7 && flick < 8.4 ? "tail1" : "tail0", 0];
      return [`breath${Math.round((1 + Math.sin(time * 1.6)) * 1.5)}`, 0];
    }
    case "trophy":
      return ["still", hop(mood, "trophy", time, 7)];
    case "jarvis":
      return [String(Math.floor(time * (busy ? 16 : 5)) % 8), 0];
    case "plant": {
      const wind = Math.sin(time * 0.7) + Math.sin(time * 1.9) * 0.4;
      return [wind > 0.7 ? "right" : wind < -0.7 ? "left" : "still", 0];
    }
    case "lamp":
      return [mood.lamp > 0.5 ? "on" : "off", 0];
    default:
      return ["still", 0];
  }
}

const FIELDS = ["inks", "thing", "normal", "wx", "wy", "wz", "lamp", "string", "cool"] as const;
/** The highest any of them leaves the ground. */
const HEADROOM = 30;

function restore(room: Room, { left, top, width, height }: Actor): void {
  for (let row = Math.max(-HEADROOM, -top); row < height; row++) {
    const from = (top + row) * ROOM_WIDTH + left;
    for (const field of FIELDS) room[field].set(room.still[field].subarray(from, from + width), from);
  }
}

function draw(room: Room, { left, top, width, frames }: Actor, frame: string, lift: number): void {
  const drawing: Surface = frames[frame];
  for (let from = 0; from < drawing.inks.length; from++) {
    if (drawing.inks[from] === 0) continue;
    const at = (top - lift + Math.floor(from / width)) * ROOM_WIDTH + left + (from % width);
    for (const field of FIELDS) room[field][at] = drawing[field][from];
    room.wz[at] += lift / room.rise;
  }
}

const PICTURES_FPS = 10;

/** Screens, painting, stars and lights: many pixels that change slowly. */
function animatePictures(room: Room, time: number, mood: Mood): void {
  const beat = Math.floor(time * PICTURES_FPS);
  if (beat === room.beat) return;
  room.beat = beat;
  const { still } = room;
  const set = (at: number, value: number) => {
    still.inks[at] = value;
    room.inks[at] = value;
  };
  for (const [at, monitor, u, v] of room.screens) {
    set(at, glow(screenAt(monitor, Math.floor((u / 1001) * SCREEN.width), Math.floor((v / 1001) * SCREEN.height), time)));
  }
  const brush = time * (mood.hover === "painting" ? 3 : 1);
  for (const [at, u, v] of room.painting) set(at, glow(paintAt(u / 10, v / 10, brush)));
  for (const [at, phase] of room.stars) {
    const wave = Math.sin(time * 0.5 + phase);
    set(at, glow(wave > 0.35 ? "t" : wave > -0.5 ? "f" : "F"));
  }
  for (const [at, n] of room.leds) {
    const wave = Math.sin(time * 0.8 + n * 2.1);
    set(at, glow(LED_COLORS[(["love", "leaf", "gold"] as const)[n]][wave > 0.4 ? 2 : wave > -0.4 ? 1 : 0]));
  }
  for (const [at, n] of room.bulbs) {
    const wave = Math.sin(time * 0.9 + n * 1.7);
    set(at, glow(wave > 0.3 ? "t" : wave > -0.6 ? "y" : "w"));
  }
  for (const [at, degrees] of room.fans) {
    const wave = Math.sin((degrees / 180) * Math.PI + time * 2.2);
    set(at, glow(wave > 0.5 ? "i" : wave > -0.3 ? "8" : "7"));
  }
}

/** Moves everything that moves. All of it is slow until the visitor touches it. */
function animate(room: Room, time: number, mood: Mood): void {
  animatePictures(room, time, mood);
  const { actors } = room;
  for (const actor of actors) restore(room, actor);
  for (const actor of actors) draw(room, actor, ...pose(actor.name, time, mood));
}

/** The thing drawn at a canvas pixel. */
export function thingAt(room: Room, { x, y }: Point): Thing {
  if (x < 0 || y < 0 || x >= ROOM_WIDTH || y >= ROOM_HEIGHT) return "none";
  return room.things[room.thing[Math.floor(y) * ROOM_WIDTH + Math.floor(x)]];
}

const MOTES = Array.from({ length: 34 }, (_, n) => ({
  x: hash(n, 1) * 130 + 8,
  y: hash(n, 2) * 120 + 8,
  z: hash(n, 3) * 50 + 6,
  phase: hash(n, 4) * 6.28,
}));

// ---- frame -----------------------------------------------------------------------------------

const RADIUS_SQUARED = 84 * 84;
/** The pointer's light is a hint beside the lamp, never a spotlight. */
const POINTER_LIGHT = 0.6;
const LEVELS_PER_UNIT = 3.6;

/** Composites one frame into `out`, a ROOM_WIDTH x ROOM_HEIGHT RGBA buffer. */
export function renderRoom(room: Room, out: Uint32Array, light: Light, time: number, mood: Mood = calm()): void {
  animate(room, time, mood);
  const { inks, wx, wy, wz, normal, lamp, string, cool, lut } = room;
  const { x: lx, y: ly, z: lz } = light;
  // Soft little bodies look dirty with a dither: they change tone along a clean edge.
  const penguin = room.things.indexOf("penguin");
  const { thing: owners } = room;

  for (let py = 0, at = 0; py < ROOM_HEIGHT; py++) {
    const row = (py & 3) * 4;
    for (let px = 0; px < ROOM_WIDTH; px++, at++) {
      const value = inks[at];
      if (value === 0) {
        out[at] = 0;
        continue;
      }
      let w = Math.max(lamp[at] * mood.lamp, string[at]);
      const dx = lx - wx[at];
      const dy = ly - wy[at];
      const dz = lz - wz[at];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < RADIUS_SQUARED) {
        const n = normal[at] * 3;
        const facing = (dx * FACING[n] + dy * FACING[n + 1] + dz * FACING[n + 2]) / Math.sqrt(d2 + 1);
        if (facing > -0.1) {
          const near = 1 - d2 / RADIUS_SQUARED;
          w += near * near * (0.45 + 0.55 * facing) * POINTER_LIGHT;
        }
      }
      const c = cool[at];
      const isWarm = w >= c;
      const amount = (isWarm ? w : c) * LEVELS_PER_UNIT;
      let level = 0;
      if (amount > 0) {
        // The dither only acts near each step, so the bands keep a clean middle.
        level = amount | 0;
        if (owners[at] === penguin ? amount - level > 0.5 : (amount - level - 0.5) * 2.2 + 0.5 > BAYER[row + (px & 3)]) level++;
        if (level > 3) level = 3;
      }
      out[at] = lut[value * 8 + (isWarm ? 0 : 4) + level];
    }
  }

  // Dust shows only where a warm light catches it.
  const dust = lut[glow("w") * 8];
  const [bx, by, bz] = room.lampLight;
  for (const { x, y, z, phase } of MOTES) {
    const mx = x + Math.sin(time * 0.13 + phase) * 9;
    const my = y + Math.cos(time * 0.1 + phase * 2) * 9;
    const mz = z + Math.sin(time * 0.08 + phase * 3) * 8;
    const lit = Math.hypot(mx - lx, my - ly, mz - lz) < 42
      || (mood.lamp > 0.5 && Math.hypot(mx - bx, my - by, mz - bz) < 34);
    const at = room.project(mx, my, mz);
    if (lit && inks[at]) out[at] = dust;
  }

  const dab = (px: number, py: number, color: ColorKey) => {
    out[py * ROOM_WIDTH + px] = lut[glow(color) * 8];
  };
  const spot = (name: string) => room.actors.find((actor) => actor.name === name) as Actor;

  const mug = spot("mug");
  for (let n = 0; n < 9; n++) {
    const age = (time * 0.3 + n / 9) % 1;
    const px = Math.round(mug.left + mug.width * 0.6 + Math.sin(age * 6 + n * 2) * (0.8 + age * 2.6));
    dab(px, Math.round(mug.top + 2 - age * 20), age < 0.4 ? "u" : age < 0.7 ? "g" : "q");
  }

  // The cup catches a glint now and then.
  const cup = spot("trophy");
  const glint = (time % 4.6) / 0.7;
  if (glint < 1 || mood.hover === "trophy") {
    const size = Math.round(Math.sin((glint % 1) * Math.PI) * 3);
    const [gx, gy] = [Math.round(cup.left + cup.width * 0.36), Math.round(cup.top + cup.height * 0.4)];
    for (let step = -size; step <= size; step++) {
      dab(gx + step, gy, "t");
      dab(gx, gy + step, "t");
    }
  }

  const cat = spot("cat");
  if (mood.hover === "cat") {
    // What YOLO sees: corners and a thin box.
    const [x0, y0, x1, y1] = [cat.left + 2, cat.top + 2, cat.left + cat.width - 3, cat.top + cat.height - 3];
    for (let px = x0; px <= x1; px++) {
      const corner = px < x0 + 9 || px > x1 - 9;
      if (corner || px % 4 < 2) for (const py of [y0, y1]) dab(px, py, corner ? "t" : "f");
    }
    for (let py = y0; py <= y1; py++) {
      const corner = py < y0 + 9 || py > y1 - 9;
      if (corner || py % 4 < 2) for (const px of [x0, x1]) dab(px, py, corner ? "t" : "f");
    }
    return;
  }
  for (let n = 0; n < 3; n++) {
    const age = (time * 0.2 + n / 3) % 1;
    const size = age < 0.4 ? 3 : 4;
    const px = Math.round(cat.left + 14 - age * 12 + Math.sin(age * 9) * 1.6);
    const py = Math.round(cat.top + 8 - age * 26);
    const color = age < 0.55 ? "t" : age < 0.8 ? "u" : "g";
    for (let step = 0; step < size; step++) {
      dab(px + step, py, color);
      dab(px + step, py + size - 1, color);
      dab(px + size - 1 - step, py + step, color);
    }
  }

  // Rose is focus here too: it rings whatever the pointer is on.
  const target = room.things.indexOf(mood.hover);
  if (target < 1) return;
  const { thing } = room;
  for (let at = ROOM_WIDTH; at < thing.length - ROOM_WIDTH; at++) {
    if (thing[at] !== target) continue;
    const edge = thing[at - 1] !== target || thing[at + 1] !== target
      || thing[at - ROOM_WIDTH] !== target || thing[at + ROOM_WIDTH] !== target;
    if (edge) out[at] = lut[glow("r") * 8];
  }
}
