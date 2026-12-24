/** Ordered 4x4 Bayer thresholds, 0..1. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
export const bayer = (px: number, py: number) => BAYER[(py & 3) * 4 + (px & 3)];

/** Deterministic 0..1 noise from two integers. */
export function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
