import type { Room } from "./build";
import {
  BAYER, EMPTY, FRONT, FRONT_FACING, hash, LAMP_LIGHT, NORMALS, OX, OY, RIGHT, ROOM_HEIGHT, ROOM_WIDTH, TOP,
} from "./geometry";
import { glow, type ColorKey } from "./palette";
import { CAT, CAT_INHALED } from "./sprites";

export { createRoom, type Room } from "./build";
export { ROOM_HEIGHT, ROOM_WIDTH } from "./geometry";

export interface Point { x: number; y: number }
export interface Light { x: number; y: number; z: number }

// ---- the light that follows the pointer ------------------------------------------------------

/** Where a pointer at canvas pixel (x, y) puts the light: just off the surface under it. */
export function aimLight(room: Room, pointer: Point): Light {
  let { x, y } = pointer;
  // Outside the room, walk towards its middle until there is something to light.
  for (let step = 0; step < 60; step++) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    const at = py * ROOM_WIDTH + px;
    if (px >= 0 && py >= 0 && px < ROOM_WIDTH && py < ROOM_HEIGHT && room.inks[at] !== EMPTY) {
      const n = NORMALS[room.normal[at]];
      return { x: room.wx[at] + n[0] * 20, y: room.wy[at] + n[1] * 20, z: room.wz[at] + n[2] * 20 };
    }
    x += (ROOM_WIDTH / 2 - x) * 0.08;
    y += (ROOM_HEIGHT * 0.55 - y) * 0.08;
  }
  return restLight(0);
}

/** With nobody pointing, the light stays by the lamp and drifts very slowly. */
export function restLight(time: number): Light {
  return { x: 100 + Math.sin(time * 0.17) * 9, y: 40 + Math.sin(time * 0.11 + 1) * 7, z: 48 };
}

/** Exponential approach: independent of the frame rate and unable to overshoot. */
export function followLight(light: Light, target: Light, dt: number): void {
  const k = 1 - Math.exp(-dt * 7);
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
  if (c < 0 || c > 4 + Math.floor(hash(line, seed + 2) * 13)) return "b";
  const word = Math.floor(c / 4);
  if (c % 4 === 3 && hash(line * 7 + word, seed) > 0.3) return "b";
  return CODE[Math.floor(hash(line * 5 + word, seed + 3) * CODE.length)];
}

/** Tiled desktop, 36x22: a bar with pills over windows with one pixel gaps. */
function screenAt(monitor: number, u: number, v: number, time: number): ColorKey {
  if (v === 0) return u < 2 ? "r" : u < 9 || (u > 14 && u < 21) || u > 29 ? "q" : "n";
  const split = monitor === 0 ? 21 : 13;
  const onLeft = u < split;
  const stacked = onLeft === (monitor === 1);
  const upper = v < 12;
  const x0 = onLeft ? 0 : split + 1;
  const x1 = onLeft ? split - 1 : 35;
  const y0 = stacked && !upper ? 13 : 2;
  const y1 = stacked && upper ? 11 : 21;
  if (u < x0 || u > x1 || v < y0 || v > y1) return "n";
  if (u === x0 || u === x1 || v === y0 || v === y1) return monitor === 0 && onLeft ? "r" : "o";
  const iu = u - x0 - 2;
  const iv = v - y0 - 2;
  if (iu < 0 || u > x1 - 2 || iv < 0) return "b";
  if (monitor === 0) return codeAt(iu, iv, onLeft ? 3 : upper ? 17 : 29, onLeft ? Math.floor(time / 2.4) : 0);
  if (!onLeft) return codeAt(iu, iv, 41, Math.floor(time / 3.7 + 0.5));
  if (!upper) return codeAt(iu, iv, 53, 0);
  const load = 2 + 2.5 * (1 + Math.sin(time * 0.4 + iu * 0.9));
  return iu % 2 === 0 && 7 - iv < load ? "p" : "b";
}

const LED_COLORS = { love: ["4", "5", "l"], leaf: ["p", "F", "f"], gold: ["e", "k", "w"] } as const;

/** Rewrites the ink of the few things that move. All of it is slow, and nothing ever goes dark. */
function animate({ inks, screens, stars, leds, cat }: Room, time: number): void {
  for (const { at, monitor, u, v } of screens) inks[at] = glow(screenAt(monitor, u, v, time));
  for (const { at, phase } of stars) {
    const wave = Math.sin(time * 0.5 + phase);
    inks[at] = glow(wave > 0.35 ? "t" : wave > -0.5 ? "f" : "F");
  }
  for (const { at, color, phase } of leds) {
    const wave = Math.sin(time * 0.8 + phase);
    inks[at] = glow(LED_COLORS[color][wave > 0.4 ? 2 : wave > -0.4 ? 1 : 0]);
  }
  const { rows, inks: fur } = Math.sin(time * 1.5) > 0.1 ? CAT_INHALED : CAT;
  for (const { at, under, col, row } of cat) {
    const key = rows[row][col];
    inks[at] = key === "." ? under : fur[key];
  }
}

const MOTES = Array.from({ length: 22 }, (_, n) => ({
  x: hash(n, 1) * 130 + 8,
  y: hash(n, 2) * 120 + 8,
  z: hash(n, 3) * 60 + 8,
  phase: hash(n, 4) * 6.28,
}));

// ---- frame -----------------------------------------------------------------------------------

const RADIUS_SQUARED = 66 * 66;
const LEVELS_PER_UNIT = 3.6;

/** Composites one frame into `out`, a ROOM_WIDTH x ROOM_HEIGHT RGBA buffer. */
export function renderRoom(room: Room, out: Uint32Array, light: Light, time: number): void {
  animate(room, time);
  const { inks, wx, wy, wz, normal, warm, cool, lut } = room;
  const { x: lx, y: ly, z: lz } = light;

  for (let py = 0, at = 0; py < ROOM_HEIGHT; py++) {
    const row = (py & 3) * 4;
    for (let px = 0; px < ROOM_WIDTH; px++, at++) {
      const value = inks[at];
      if (value === EMPTY) continue;
      const n = normal[at];
      let w = warm[at];
      const dx = lx - wx[at];
      const dy = ly - wy[at];
      const dz = lz - wz[at];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < RADIUS_SQUARED) {
        const facing = n === FRONT ? FRONT_FACING : (n === TOP ? dz : n === RIGHT ? dx : dy) / Math.sqrt(d2 + 1);
        if (facing > -0.1) w += (1 - d2 / RADIUS_SQUARED) * (0.45 + 0.55 * facing);
      }
      const c = cool[at];
      const isWarm = w >= c;
      const amount = (isWarm ? w : c) * LEVELS_PER_UNIT;
      let level = 0;
      if (amount > 0) {
        // The dither only acts near each step, so the bands keep a clean middle. Sprites are too
        // small to carry it: they change level along a plain edge.
        level = amount | 0;
        const rest = amount - level;
        if (n === FRONT ? rest > 0.5 : (rest - 0.5) * 1.8 + 0.5 > BAYER[row + (px & 3)]) level++;
        if (level > 3) level = 3;
      }
      out[at] = lut[value * 8 + (isWarm ? 0 : 4) + level];
    }
  }

  // Dust shows only where a warm light catches it.
  const dust = lut[glow("w") * 8];
  for (const { x, y, z, phase } of MOTES) {
    const mx = x + Math.sin(time * 0.13 + phase) * 9;
    const my = y + Math.cos(time * 0.1 + phase * 2) * 9;
    const mz = z + Math.sin(time * 0.08 + phase * 3) * 8;
    const lit = Math.hypot(mx - lx, my - ly, mz - lz) < 42
      || Math.hypot(mx - LAMP_LIGHT[0], my - LAMP_LIGHT[1], mz - LAMP_LIGHT[2]) < 34;
    const at = Math.floor(OY + (mx + my) / 2 - mz) * ROOM_WIDTH + Math.floor(OX + mx - my);
    if (lit && inks[at] !== EMPTY) out[at] = dust;
  }
}
