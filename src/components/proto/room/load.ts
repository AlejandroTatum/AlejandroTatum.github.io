import { buildLut, glow, ink, type ColorKey, type Material } from "./palette";

/** Things the pointer can find; "none" is everything else. */
export type Thing =
  | "none" | "shelf" | "screens" | "window" | "painting" | "portrait" | "pennant" | "penguin" | "cat" | "trophy"
  | "jarvis" | "lamp" | "plant" | "mug" | "cake";

/** Everything known about each pixel of a drawing. */
export interface Surface {
  /** Palette entry, 0 where there is nothing. */
  inks: Uint16Array;
  /** Index into `Room.things`. */
  thing: Uint8Array;
  /** Index into NORMALS. */
  normal: Uint8Array;
  /** Where the pixel sits in the world. */
  wx: Float32Array;
  wy: Float32Array;
  wz: Float32Array;
  /** Permanent light, 0..1: the desk lamp, the string of bulbs, then monitors and moon. */
  lamp: Float32Array;
  string: Float32Array;
  cool: Float32Array;
}

/** A moving thing: one drawing per frame, all sharing a rectangle of the canvas. */
export interface Actor {
  name: string;
  left: number;
  top: number;
  width: number;
  height: number;
  frames: Record<string, Surface>;
}

export interface Room extends Surface {
  width: number;
  height: number;
  /** Canvas pixels per unit of height. */
  rise: number;
  things: Thing[];
  /** The room without its moving things, to restore what they uncover. */
  still: Surface;
  actors: Actor[];
  lut: Uint32Array;
  lampLight: [number, number, number];
  screens: number[][];
  painting: number[][];
  stars: number[][];
  leds: number[][];
  bulbs: number[][];
  fans: number[][];
  /** Open sky in the window, with the ink it has when no cloud covers it. */
  sky: number[][];
  /** The pennant's cloth, with its ink at rest. */
  ripple: number[][];
  project: (x: number, y: number, z: number) => number;
  /** The last moment the slow pictures were redrawn. */
  beat: number;
  /** The poses drawn now, so that things at rest are not drawn again. */
  posed: string;
}

type Header = {
  width: number;
  height: number;
  scale: number;
  ox: number;
  oy: number;
  far: number;
  depthUnit: number;
  things: Thing[];
  inks: [string, number | string][];
  lampLight: [number, number, number];
  actors: { name: string; left: number; top: number; width: number; height: number; frames: string[] }[];
  moving: Partial<Record<"screens" | "painting" | "stars" | "leds" | "bulbs" | "fans" | "sky" | "ripple", number[][]>>;
};

const FIELDS = 8;
const HALF = Math.SQRT1_2;
const COS30 = Math.sqrt(3) / 2;

/** 256 directions spread evenly over a sphere; the baker uses the same ones. */
export const NORMALS = Array.from({ length: 256 }, (_, i) => {
  const z = 1 - (2 * i + 1) / 256;
  const turn = i * Math.PI * (3 - Math.sqrt(5));
  const ring = Math.sqrt(1 - z * z);
  return [ring * Math.cos(turn), ring * Math.sin(turn), z] as const;
});

/** Unpacks a baked room (see scripts/room/bake.py for the format). */
export function parseRoom(buffer: ArrayBuffer): Room {
  const length = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length))) as Header;
  const bytes = new Uint8Array(buffer, 4 + length);
  const { width, height, scale, ox, oy } = header;
  const inks = Uint16Array.from([
    0,
    ...header.inks.map(([kind, value]) =>
      kind === "glow" ? glow(value as ColorKey) : ink(kind as Material, value as number)),
  ]);

  let offset = 0;
  const read = (left: number, top: number, w: number, h: number): Surface => {
    const size = w * h;
    const plane = (n: number) => bytes.subarray(offset + n * size, offset + (n + 1) * size);
    const [ink8, thing, normal, near, far, lamp, string, cool] = Array.from({ length: FIELDS }, (_, n) => plane(n));
    offset += FIELDS * size;
    const surface: Surface = {
      inks: Uint16Array.from(ink8, (index) => inks[index]),
      thing: thing.slice(),
      normal: normal.slice(),
      wx: new Float32Array(size), wy: new Float32Array(size), wz: new Float32Array(size),
      lamp: Float32Array.from(lamp, (value) => value / 250),
      string: Float32Array.from(string, (value) => value / 250),
      cool: Float32Array.from(cool, (value) => value / 250),
    };
    for (let at = 0; at < size; at++) {
      if (ink8[at] === 0) continue;
      // Walk from the pixel on the camera plane into the room; y points the other way in Blender.
      const across = ((left + (at % w) + 0.5 - ox) / scale) * HALF;
      const down = ((top + Math.floor(at / w) + 0.5 - oy) / scale) * HALF;
      const ahead = (near[at] + far[at] * 256) / header.depthUnit - header.far;
      surface.wx[at] = across * HALF + down * 0.5 * HALF - ahead * COS30 * HALF;
      surface.wy[at] = -(across * HALF - down * 0.5 * HALF + ahead * COS30 * HALF);
      surface.wz[at] = -down * COS30 - ahead * 0.5;
    }
    return surface;
  };

  const surface = read(0, 0, width, height);
  const actors = header.actors.map(({ frames, ...actor }) => ({
    ...actor,
    frames: Object.fromEntries(frames.map((name) => [name, read(actor.left, actor.top, actor.width, actor.height)])),
  }));
  const still = Object.fromEntries(
    Object.entries(surface).map(([field, values]) => [field, values.slice()]),
  ) as unknown as Surface;

  const withInk = (spots: number[][] = []) => spots.map(([at, ...where]) => [at, ...where, surface.inks[at]]);
  const rise = scale * COS30 * Math.SQRT2;
  return {
    ...surface, width, height, rise, beat: -1, posed: "", still, actors, things: header.things, lut: buildLut(), lampLight: header.lampLight,
    screens: [], painting: [], stars: [], leds: [], bulbs: [], fans: [], ...header.moving,
    sky: withInk(header.moving.sky), ripple: withInk(header.moving.ripple),
    project: (x, y, z) =>
      Math.floor(oy + ((x + y) / 2) * scale - z * rise) * width + Math.floor(ox + (x - y) * scale),
  };
}

let loading: Promise<ArrayBuffer> | null = null;

/** Downloads the room once per page load; the hero remounts on every language switch. */
export async function loadRoom(): Promise<Room> {
  loading ??= fetch("/room.bin.gz").then(async (response) => {
    if (!response.ok || !response.body) throw new Error(`room.bin.gz: ${response.status}`);
    const packed = await response.arrayBuffer();
    // Some servers label .gz files as an encoding, and then the browser has already unpacked it.
    const isPacked = new Uint8Array(packed, 0, 2).join() === "31,139";
    if (!isPacked) return packed;
    return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  });
  try {
    return parseRoom(await loading);
  } catch (error) {
    loading = null;
    throw error;
  }
}
