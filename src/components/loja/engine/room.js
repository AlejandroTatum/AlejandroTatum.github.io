// Only what this page draws of the baked room. The home at /escritorio reads the whole of it in components/proto/room/.
const COLORS = {
  b: '#191724', m: '#1f1d2e', s: '#26233a', o: '#403d52', t: '#e0def4', u: '#908caa',
  r: '#ebbcba', i: '#c4a7e7', f: '#9ccfd8', y: '#f6c177', l: '#eb6f92', p: '#31748f',
  h: '#21202e', q: '#524f67', 0: '#100e18', n: '#15131f', d: '#322e45', g: '#6e6a86',
  a: '#2a2030', 9: '#362836', c: '#43303d', e: '#6b4748', k: '#a06f57', w: '#cc9666',
  1: '#1d2a38', 2: '#264b5f', F: '#639fad', 3: '#3a2536', 4: '#6b3a52', 5: '#a8516f',
  6: '#2d2742', 7: '#574a75', 8: '#8d78b2',
};
/** Shades 0-7 (dark to light): unlit, under warm light, under cool light. */
const RAMPS = {
  wall: ['0nbmsdoq', '0baacekw', '0bmsdqgF'], wood: ['0ba9ceek', '0nacekwy', '0bmsd2gF'],
  metal: ['0nbmsdoq', '0bsdqguu', '0bsd2pFf'], paper: ['msdoqgut', 'acekwrtt', 'sdqgFftt'],
  fur: ['0ddoqgut', '0doegurt', '0doqguft'], down: ['0doqgguu', '0oqggutt', '0oqggutf'],
  leaf: ['0n1122pF', '0112pFFf', '0112pFFf'], love: ['0a33445l', '0a3455lr', '0s36778i'],
  iris: ['0m667788', '0a6778ir', '066778if'], gold: ['0aceekkw', '0cekwyyy', '0acqgguu'],
  night: ['00nbmsdo', '0nbmsdqg', '0nbmsd2p'], cream: ['acekwwyt', 'ekwwyytt', 'sdqguutt'],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const HALF = Math.SQRT1_2, COS30 = Math.sqrt(3) / 2, FIELDS = 8;

export function hash(a, b) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const rgb = (key) => parseInt(COLORS[key].slice(1), 16);

/** Reads room.bin: planes of ink, thing, normal, depth (2), lamp, string, cool. */
export function parseRoom(buffer) {
  const length = new DataView(buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)));
  const bytes = new Uint8Array(buffer, 4 + length);
  const { width, height, scale, ox, oy } = head;
  let offset = 0;
  const read = (left, top, w, h) => {
    const size = w * h;
    const p = Array.from({ length: FIELDS }, (_, n) => bytes.subarray(offset + n * size, offset + (n + 1) * size));
    offset += FIELDS * size;
    const s = { left, top, width: w, height: h, ink: p[0].slice(), thing: p[1], normal: p[2], lamp: p[5], string: p[6], cool: p[7],
      wx: new Float32Array(size), wy: new Float32Array(size), wz: new Float32Array(size) };
    for (let at = 0; at < size; at++) {
      if (!s.ink[at]) continue;
      const across = ((left + (at % w) + 0.5 - ox) / scale) * HALF;
      const down = ((top + Math.floor(at / w) + 0.5 - oy) / scale) * HALF;
      const ahead = (p[3][at] + p[4][at] * 256) / head.depthUnit - head.far;
      s.wx[at] = across * HALF + down * 0.5 * HALF - ahead * COS30 * HALF;
      s.wy[at] = -(across * HALF - down * 0.5 * HALF + ahead * COS30 * HALF);
      s.wz[at] = -down * COS30 - ahead * 0.5;
    }
    return s;
  };
  const still = read(0, 0, width, height);
  const actors = Object.fromEntries(head.actors.map(({ name, frames, left, top, width: w, height: h }) =>
    [name, Object.fromEntries(frames.map((f) => [f, read(left, top, w, h)]))]));
  return { head, still, actors, things: head.things, moving: head.moving, inks: head.inks };
}

/** 0xRRGGBB of a pixel under the permanent lights. `lift` raises the light: 0 as baked. */
export function lit(room, s, at, lift = 0) {
  const [kind, value] = room.inks[s.ink[at] - 1];
  if (kind === 'glow') return rgb(value);
  const px = s.left + (at % s.width), py = s.top + Math.floor(at / s.width);
  const w = Math.max(s.lamp[at], s.string[at]) / 250 + lift, c = s.cool[at] / 250 + lift * 0.6;
  const warm = w >= c, amount = (warm ? w : c) * 3.6;
  let level = 0;
  if (amount > 0) {
    level = amount | 0;
    const rest = amount - level;
    if (s.thing[at] !== 0 ? rest > 0.5 : (rest - 0.5) * 2.2 + 0.5 > BAYER[(py & 3) * 4 + (px & 3)]) level++;
    if (level > 3) level = 3;
  }
  const ramp = RAMPS[kind];
  return rgb(level ? ramp[warm ? 1 : 2][Math.min(7, value + level)] : ramp[0][value]);
}

// ---- pictures that move ----------------------------------------------------------------------

const CODE = ['i', 'f', 'r', 'u', 'y', 'u', 'f'];
function codeAt(u, v, seed, scroll) {
  if (v & 1) return 'b';
  const line = (v >> 1) + scroll;
  if (hash(line, seed) < 0.14) return 'b';
  const c = u - Math.floor(hash(line, seed + 1) * 3) * 2;
  if (c < 0 || c > 4 + Math.floor(hash(line, seed + 2) * 20)) return 'b';
  const word = Math.floor(c / 4);
  if (c % 4 === 3 && hash(line * 7 + word, seed) > 0.3) return 'b';
  return CODE[Math.floor(hash(line * 5 + word, seed + 3) * CODE.length)];
}
const SCREEN = { width: 56, height: 37 };
export function screenAt(monitor, u, v, time) {
  if (v < 2) return u < 4 ? 'r' : (u > 4 && u < 14) || (u > 22 && u < 33) || u > 46 ? 'q' : 'n';
  const split = monitor === 0 ? 33 : 20, onLeft = u < split, stacked = onLeft === (monitor === 1), upper = v < 20;
  const x0 = onLeft ? 0 : split + 1, x1 = onLeft ? split - 1 : SCREEN.width - 1;
  const y0 = stacked && !upper ? 21 : 3, y1 = stacked && upper ? 19 : SCREEN.height - 1;
  if (u < x0 || u > x1 || v < y0 || v > y1) return 'n';
  if (u === x0 || u === x1 || v === y0 || v === y1) return monitor === 0 && onLeft ? 'r' : 'o';
  const iu = u - x0 - 2, iv = v - y0 - 2;
  if (iu < 0 || u > x1 - 2 || iv < 0 || iv > y1 - y0 - 4) return 'b';
  if (monitor === 0) return codeAt(iu, iv, onLeft ? 3 : upper ? 17 : 29, onLeft ? Math.floor(time / 1.6) : 0);
  if (!onLeft) return codeAt(iu, iv, 41, Math.floor(time / 2.7 + 0.5));
  if (!upper) return codeAt(iu, iv, 53, 0);
  const load = 3 + 4 * (1 + Math.sin(time * 0.9 + iu * 0.7) * Math.cos(time * 0.4 + iu));
  return iu % 2 === 0 && 12 - iv < load ? (12 - iv > 7 ? 'f' : 'p') : 'b';
}
export const SCREEN_SIZE = SCREEN;
/** Two whirls in a night sky over a village. */
export function paintAt(u, v, time) {
  const cypress = u - 3 + Math.sin(v * 0.7 + time * 0.8) * 0.7;
  if (v > 7 && Math.abs(cypress) < (v - 7) * 0.13) return v & 1 ? '1' : '0';
  if (v > 23 + Math.sin(u * 0.5) * 1.5) return v > 25 && hash(u, v) > 0.86 ? 'y' : (u + v) % 3 ? '1' : '2';
  for (const [x, y, size] of [[15, 5, 2.6], [5, 3, 1.4], [10, 19, 1.4], [17, 17, 1.6]]) {
    const far = Math.hypot(u - x, v - y);
    if (far < size) return 'y';
    if (far < size + 1.6 && Math.sin(far * 3 - time * 1.5) > -0.3) return 'w';
  }
  const whirl = (x, y, turn) => {
    const far = Math.hypot(u - x, (v - y) * 1.2);
    return Math.sin(far * 1.5 + Math.atan2(v - y, u - x) * turn - time * 1.1) / (1 + far * 0.06);
  };
  const wave = whirl(8, 11, 2) + whirl(16, 13, -2) * 0.7;
  return wave > 0.75 ? 'f' : wave > 0.2 ? 'F' : wave > -0.4 ? 'p' : '2';
}
export { rgb };
