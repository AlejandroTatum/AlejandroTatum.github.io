/**
 * World axes: x runs down the right wall, y down the left wall, z up. One unit is one pixel of
 * screen width; the projection is the classic 2:1 isometric.
 */
export const ROOM_WIDTH = 320;
export const ROOM_HEIGHT = 240;
export const PIXELS = ROOM_WIDTH * ROOM_HEIGHT;
export const OX = 160;
export const OY = 90;
export const FLOOR = 144;
export const WALL = 84;
export const EMPTY = 0xffff;

export type Vec = readonly [number, number, number];
export type Box = readonly [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];

export const TOP = 0;
export const RIGHT = 1;
export const LEFT = 2;
export const FRONT = 3;
export const NORMALS: readonly Vec[] = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0.58, 0.58, 0.58]];

/** Sprites are small and round: they take light evenly from every side. */
export const FRONT_FACING = 0.5;

/** Ordered 4x4 Bayer thresholds, 0..1. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
export const bayer = (px: number, py: number) => BAYER[(py & 3) * 4 + (px & 3)];

/** Deterministic 0..1 noise from two integers. */
export function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ---- layout ----------------------------------------------------------------------------------

export const DESK: Box = [14, 118, 2, 38, 27, 31];
export const DRAWERS: Box = [92, 116, 4, 36, 0, 27];
export const MONITORS: readonly Box[] = [[20, 60, 11, 14, 38, 64], [63, 103, 11, 14, 38, 64]];
export const SHELF: Box = [0, 17, 94, 134, 0, 72];
export const CHAIR = { x: 50, y: 50 };
export const CHAIR_BACK: Box = [CHAIR.x, CHAIR.x + 3, CHAIR.y, CHAIR.y + 22, 24, 48];
export const CHAIR_SEAT: Box = [CHAIR.x, CHAIR.x + 23, CHAIR.y, CHAIR.y + 22, 16, 20];
export const CRATE: Box = [116, 136, 58, 78, 0, 13];
export const RUG = { x: 88, y: 98, r: 37 };
export const CAT_AT: Vec = [90, 100, 0];
export const LAMP_AT: Vec = [110, 14, 31];
/** What blocks the lamp and the moon. */
export const SOLIDS: readonly Box[] = [DESK, DRAWERS, ...MONITORS, SHELF, CHAIR_BACK, CHAIR_SEAT, CRATE];

export const LAMP_LIGHT: Vec = [106, 20, 46];
export const SCREEN_LIGHT: Vec = [62, 24, 50];

export const WINDOW = { y: 58, half: 19, sill: 32, spring: 56 };

/** Distance inside the arched window outline, negative outside. */
export function windowInset(y: number, z: number): number {
  const dy = Math.abs(y - WINDOW.y);
  if (z < WINDOW.spring) return Math.min(WINDOW.half - dy, z - WINDOW.sill);
  return WINDOW.half - Math.hypot(dy, z - WINDOW.spring);
}

/** Glass, as opposed to the frame and its cross bars. */
export function windowGlass(y: number, z: number): boolean {
  return windowInset(y, z) >= 3 && Math.abs(y - WINDOW.y) >= 1 && Math.abs(z - WINDOW.spring) >= 1;
}
