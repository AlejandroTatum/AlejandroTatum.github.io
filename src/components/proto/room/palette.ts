/** Rosé Pine, plus the in-between darks the shading ramps need. One letter per colour. */
const COLORS = {
  // system tokens
  b: "#191724", m: "#1f1d2e", s: "#26233a", o: "#403d52", t: "#e0def4", u: "#908caa",
  r: "#ebbcba", i: "#c4a7e7", f: "#9ccfd8", y: "#f6c177", l: "#eb6f92", p: "#31748f",
  h: "#21202e", q: "#524f67",
  // derived darks: violet, wood, pine, love, iris
  "0": "#100e18", n: "#15131f", d: "#322e45", g: "#6e6a86",
  a: "#2a2030", "9": "#362836", c: "#43303d", e: "#6b4748", k: "#a06f57", w: "#cc9666",
  "1": "#1d2a38", "2": "#264b5f", F: "#639fad",
  "3": "#3a2536", "4": "#6b3a52", "5": "#a8516f",
  "6": "#2d2742", "7": "#574a75", "8": "#8d78b2",
} as const;

export type ColorKey = keyof typeof COLORS;
const KEYS = Object.keys(COLORS) as ColorKey[];

/** Shades 0-7 (dark to light): unlit, under warm light, under cool light. */
const RAMPS = {
  wall: ["0nbmsdoq", "0baacekw", "0bmsdqgF"],
  wood: ["0ba9ceek", "0nacekwy", "0bmsd2gF"],
  metal: ["0nbmsdoq", "0bsdqguu", "0bsd2pFf"],
  paper: ["msdoqgut", "acekwrtt", "sdqgFftt"],
  fur: ["0ddoqgut", "0doegurt", "0doqguft"],
  down: ["0doqgguu", "0oqggutt", "0oqggutf"],
  leaf: ["0n1122pF", "0112pFFf", "0112pFFf"],
  love: ["0a33445l", "0a3455lr", "0s36778i"],
  iris: ["0m667788", "0a6778ir", "066778if"],
  gold: ["0aceekkw", "0cekwyyy", "0acqgguu"],
  night: ["00nbmsdo", "0nbmsdqg", "0nbmsd2p"],
  cream: ["acekwwyt", "ekwwyytt", "sdqguutt"],
} as const;

export type Material = keyof typeof RAMPS;
const MATERIALS = Object.keys(RAMPS) as Material[];

/** Light levels per light colour: 0 is unlit, 3 is fully lit. */
export const LEVELS = 4;
const SLOTS = 32;

/** A pixel's ink: a material shade that reacts to light. */
export function ink(material: Material, shade: number): number {
  return MATERIALS.indexOf(material) * SLOTS + Math.max(0, Math.min(7, shade));
}

/** Inks from here on ignore light. */
export const FIRST_GLOW = MATERIALS.length * SLOTS;
/** Looked up thousands of times per frame. */
const GLOW = Object.fromEntries(KEYS.map((key, k) => [key, FIRST_GLOW + k])) as Record<ColorKey, number>;

/** An ink that ignores light: screens, LEDs, sky. */
export function glow(color: ColorKey): number {
  return GLOW[color];
}

/** Little-endian RGBA, as ImageData expects through a Uint32Array. */
export function pack(color: ColorKey): number {
  const n = parseInt(COLORS[color].slice(1), 16);
  return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}

/** lut[ink * 8 + level] is warm, lut[ink * 8 + 4 + level] is cool. */
export function buildLut(): Uint32Array {
  const lut = new Uint32Array((MATERIALS.length * SLOTS + KEYS.length) * LEVELS * 2);
  MATERIALS.forEach((material, m) => {
    const [dim, warm, cool] = RAMPS[material];
    for (let shade = 0; shade < 8; shade++) {
      const at = (m * SLOTS + shade) * LEVELS * 2;
      for (let level = 0; level < LEVELS; level++) {
        const lit = Math.min(7, shade + level);
        lut[at + level] = pack((level ? warm[lit] : dim[shade]) as ColorKey);
        lut[at + LEVELS + level] = pack((level ? cool[lit] : dim[shade]) as ColorKey);
      }
    }
  });
  KEYS.forEach((key, k) => {
    const at = (MATERIALS.length * SLOTS + k) * LEVELS * 2;
    lut.fill(pack(key), at, at + LEVELS * 2);
  });
  return lut;
}
