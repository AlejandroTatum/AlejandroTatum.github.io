import {
  bayer, CAT_AT, CHAIR, CHAIR_BACK, CHAIR_SEAT, CRATE, DESK, DRAWERS, EMPTY, FLOOR, FRONT, FRONT_FACING, hash,
  LAMP_AT, LAMP_LIGHT, LEFT, MONITORS, NORMALS, OX, OY, PIXELS, RIGHT, ROOM_HEIGHT, ROOM_WIDTH, RUG,
  SCREEN_LIGHT, SHELF, SOLIDS, TOP, WALL, WINDOW, windowGlass, windowInset, type Box, type Vec,
} from "./geometry";
import { buildLut, glow, ink } from "./palette";
import { CAT, LAMP, MUG, PENGUIN, PLANT, type Sprite } from "./sprites";

/** Paints a face from its own coordinates; null leaves what is behind. */
type Paint = (u: number, v: number, px: number, py: number) => number | null;

export interface Room {
  /** Current ink per pixel; small animations rewrite their own pixels. */
  inks: Uint16Array;
  /** Where each pixel sits in the world, and which way it faces. */
  wx: Float32Array;
  wy: Float32Array;
  wz: Float32Array;
  normal: Uint8Array;
  /** Permanent light, 0..1: the desk lamp, then monitors and moon. */
  warm: Float32Array;
  cool: Float32Array;
  lut: Uint32Array;
  screens: { at: number; monitor: number; u: number; v: number }[];
  stars: { at: number; phase: number }[];
  leds: { at: number; color: "love" | "leaf" | "gold"; phase: number }[];
  /** What the cat covers, so that it can be redrawn while it breathes. */
  cat: { at: number; under: number; col: number; row: number }[];
}

/** Draws the whole room once. */
export function createRoom(): Room {
  const inks = new Uint16Array(PIXELS).fill(EMPTY);
  const wx = new Float32Array(PIXELS);
  const wy = new Float32Array(PIXELS);
  const wz = new Float32Array(PIXELS);
  const normal = new Uint8Array(PIXELS);
  const screens: Room["screens"] = [];
  const stars: Room["stars"] = [];
  const leds: Room["leds"] = [];
  /** Pixels of the object being outlined, if any. */
  let touched: Set<number> | null = null;

  const plot = (px: number, py: number, value: number, x: number, y: number, z: number, n: number) => {
    if (px < 0 || py < 0 || px >= ROOM_WIDTH || py >= ROOM_HEIGHT) return;
    const at = py * ROOM_WIDTH + px;
    inks[at] = value;
    wx[at] = x;
    wy[at] = y;
    wz[at] = z;
    normal[at] = n;
    touched?.add(at);
  };

  /** Horizontal face at height z. Paint receives world x, y. */
  const top = (x0: number, x1: number, y0: number, y1: number, z: number, paint: Paint) => {
    for (let py = Math.floor(OY + (x0 + y0) / 2 - z); py <= OY + (x1 + y1) / 2 - z; py++) {
      for (let px = OX + x0 - y1; px <= OX + x1 - y0; px++) {
        const a = px - OX + 0.5;
        const b = 2 * (py - OY + z) + 1;
        const x = (a + b) / 2;
        const y = (b - a) / 2;
        if (x < x0 || x >= x1 || y < y0 || y >= y1) continue;
        const value = paint(x, y, px, py);
        if (value !== null) plot(px, py, value, x, y, z, TOP);
      }
    }
  };

  /** Face looking right (+x). Paint receives the distance from its left edge and from its top. */
  const right = (x: number, y0: number, y1: number, z0: number, z1: number, paint: Paint) => {
    for (let y = y1 - 0.5; y > y0; y--) {
      const px = Math.floor(OX + x - y);
      const ground = OY + Math.floor((x + y) / 2);
      for (let z = z0 + 0.5; z < z1; z++) {
        const py = Math.floor(ground - z);
        const value = paint(Math.floor(y1 - y), Math.floor(z1 - z), px, py);
        if (value !== null) plot(px, py, value, x, y, z, RIGHT);
      }
    }
  };

  /** Face looking left (+y). Same coordinates as `right`. */
  const left = (y: number, x0: number, x1: number, z0: number, z1: number, paint: Paint) => {
    for (let x = x0 + 0.5; x < x1; x++) {
      const px = Math.floor(OX + x - y);
      const ground = OY + Math.floor((x + y) / 2);
      for (let z = z0 + 0.5; z < z1; z++) {
        const py = Math.floor(ground - z);
        const value = paint(Math.floor(x - x0), Math.floor(z1 - z), px, py);
        if (value !== null) plot(px, py, value, x, y, z, LEFT);
      }
    }
  };

  const box = ([x0, x1, y0, y1, z0, z1]: Box, onTop: Paint, onRight: Paint, onLeft: Paint) => {
    top(x0, x1, y0, y1, z1, onTop);
    right(x1, y0, y1, z0, z1, onRight);
    left(y1, x0, x1, z0, z1, onLeft);
  };

  /** Draws one object and gives its silhouette a one pixel outline. */
  const outlined = (draw: () => void) => {
    const own = new Set<number>();
    touched = own;
    draw();
    touched = null;
    for (const at of own) {
      if (!own.has(at - 1) || !own.has(at + 1) || !own.has(at - ROOM_WIDTH) || !own.has(at + ROOM_WIDTH)) {
        inks[at] = ink("wall", 0);
      }
    }
  };

  /** Upright picture standing at a world point, its last row on the ground. */
  const sprite = ({ rows, inks: map }: Sprite, [x, y, z]: Vec) => {
    const { left: left0, top: top0 } = place(rows, [x, y, z]);
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === ".") continue;
        const side = (c - row.length / 2) / 2;
        plot(left0 + c, top0 + r, map[row[c]], x + side, y - side, z + rows.length - 1 - r, FRONT);
      }
    });
  };

  const flat = (value: number): Paint => () => value;

  // ---- shell: walls, floor and the slab they stand on ----

  const planks: Paint = (x, y, px, py) => {
    const row = Math.floor(y / 9);
    const inRow = y - row * 9;
    const along = x + hash(row, 3) * 60;
    const board = Math.floor(along / 52);
    const inBoard = along - board * 52;
    if (inRow < 1 || inBoard < 1) return ink("wood", 1);
    if (inRow > 4 && inRow < 5.5 && inBoard > 2 && (inBoard < 3.5 || inBoard > 50)) return ink("wood", 1);
    const tone = hash(row, board);
    const grain = hash(Math.floor(x / 7) + row * 31, Math.floor(inRow / 1.5)) > 0.86 ? -1 : 0;
    const lip = inRow < 2 && tone > 0.4 ? 1 : 0;
    const far = (x + y) / (FLOOR * 2) > 0.68 + bayer(px, py) * 0.4 ? -1 : 0;
    return ink("wood", (tone > 0.55 ? 3 : 2) + grain + lip + far);
  };

  const bricks = (seed: number): Paint => (u, v, px, py) => {
    const skirting = v - (WALL - 7);
    if (skirting >= 0) return ink("wood", skirting === 0 ? 4 : skirting === 6 ? 0 : 2);
    const row = Math.floor(v / 7);
    const along = u + (row & 1 ? 8 : 0);
    const inBrick = along % 16;
    const inRow = v % 7;
    const tone = hash(Math.floor(along / 16) + seed, row);
    if (inRow === 0 || inBrick === 0) return ink("wall", tone > 0.9 ? 2 : 1);
    if (tone < 0.22) return ink("wall", 2);
    const lip = inRow === 1 && tone > 0.62 ? 1 : 0;
    const chip = hash(px, py) > 0.975 ? -1 : 0;
    const gloom = v / WALL < 0.42 * bayer(px, py) ? -1 : 0;
    return ink("wall", 3 + lip + chip + gloom);
  };

  const cap = (d: number) => ink("wall", d < -4 ? 0 : d >= -1 ? 5 : 4);
  top(-5, 0, -5, FLOOR, WALL, (x) => cap(x));
  top(0, FLOOR, -5, 0, WALL, (_x, y) => cap(y));
  right(0, 0, FLOOR, 0, WALL, bricks(5));
  left(0, 0, FLOOR, 0, WALL, bricks(40));
  left(FLOOR, -5, 0, -5, WALL, (u) => ink("wall", u === 0 ? 0 : 3));
  right(FLOOR, -5, 0, -5, WALL, (u) => ink("wall", u === 4 ? 0 : 2));
  top(0, FLOOR, 0, FLOOR, 0, planks);
  left(FLOOR, 0, FLOOR, -5, 0, (_u, v) => ink("wood", v === 0 ? 4 : v === 4 ? 0 : 1));
  right(FLOOR, 0, FLOOR, -5, 0, (_u, v) => ink("wood", v === 0 ? 3 : v === 4 ? 0 : 1));

  // ---- window ----

  right(0, WINDOW.y - 22, WINDOW.y + 22, WINDOW.sill - 2, WINDOW.spring + 22, (u, v, px, py) => {
    const y = WINDOW.y + 22 - u - 0.5;
    const z = WINDOW.spring + 22 - v - 0.5;
    const inset = windowInset(y, z);
    if (inset < -2) return null;
    if (inset < -1) return ink("wall", 0);
    if (inset < 1) return ink("wall", 5);
    if (inset < 2) return ink("wall", 3);
    if (!windowGlass(y, z)) return ink("wall", inset < 3 ? 0 : 1);
    const across = WINDOW.y + WINDOW.half - y;
    const up = z - WINDOW.sill;
    // A snow-capped ridge of the Andes in the moonlight, dark hills, and Loja asleep below them.
    const hills = 7 + 2.5 * Math.sin(across * 0.32 + 2) + 1.2 * Math.sin(across * 0.9);
    const summit = 22.5 - Math.abs(across - 12) * 0.72;
    const shoulder = 16 - Math.abs(across - 29) * 0.6;
    const moonlit = across > 12;
    if (up < hills) return glow(up < 5 && hash(across, up) > 0.9 ? "y" : "n");
    if (up < summit) {
      if (up > 17 - (Math.floor(across) % 3) * 1.4) return glow(moonlit ? "t" : "u");
      return glow(moonlit ? "q" : "d");
    }
    if (up < shoulder) return glow("d");
    if (Math.hypot(across - 27, up - 33) < 5) return glow(Math.hypot(across - 24.6, up - 34.6) < 4 ? "2" : "t");
    const star = hash(px * 3, py * 7);
    if (star > 0.97) {
      stars.push({ at: py * ROOM_WIDTH + px, phase: star * 900 });
      return glow("f");
    }
    const height = up + bayer(px, py) * 6;
    return glow(height < 24 ? "p" : height < 40 ? "2" : "1");
  });
  outlined(() =>
    box([0, 5, WINDOW.y - 23, WINDOW.y + 23, WINDOW.sill - 5, WINDOW.sill - 2],
      flat(ink("wall", 6)), flat(ink("wall", 4)), flat(ink("wall", 3))));

  // ---- poster: a red moon rising over two ridges ----

  right(0, 7, 31, 38, 72, (u, v) => {
    if (u === 0 || u === 23 || v === 0 || v === 33) return ink("wall", 0);
    if (u === 1 || u === 22 || v === 1 || v === 32) return ink("paper", 4);
    if (v > 28) return ink("paper", v === 30 && u > 4 && u < 19 && u !== 11 ? 1 : 4);
    if (v > 20 + Math.abs(u - 6) * 0.8) return ink("leaf", 2);
    if (v > 15 + Math.abs(u - 15) * 0.8) return ink("leaf", u < 15 ? 3 : 4);
    const moon = Math.hypot(u - 10.5, v - 11);
    if (moon < 6.5) return ink("love", moon < 4.5 && u > 8 ? 6 : 5);
    return ink("iris", 2);
  });

  // ---- contact shadows and rug ----

  const contact = (x0: number, x1: number, y0: number, y1: number) =>
    top(x0, x1, y0, y1, 0, (x, y, px, py) =>
      Math.min(x - x0, x1 - x, y - y0, y1 - y) / 6 > bayer(px, py) ? ink("wood", 1) : null);
  contact(4, 128, 0, 46);
  contact(0, 26, 88, 142);
  contact(CRATE[0] - 6, CRATE[1] + 6, CRATE[2] - 6, CRATE[3] + 6);
  contact(CHAIR.x - 4, CHAIR.x + 27, CHAIR.y - 4, CHAIR.y + 26);

  top(RUG.x - RUG.r, RUG.x + RUG.r, RUG.y - RUG.r, RUG.y + RUG.r, 0, (x, y, px, py) => {
    const inset = RUG.r - Math.hypot(x - RUG.x, y - RUG.y);
    if (inset < 0) return null;
    if (inset < 1.6) return ink("wall", 0);
    if (inset < 5) return ink("iris", 4);
    if (inset < 7) return ink("iris", 1);
    const wedge = Math.floor((Math.atan2(y - RUG.y, x - RUG.x) + Math.PI) * 7) & 1;
    if (inset < 13) return ink("love", wedge ? 4 : 2);
    if (inset < 15) return ink("iris", 1);
    return ink("iris", (px + py * 2) % 4 === 0 ? 3 : 2);
  });

  // ---- bookshelf ----

  const SPINES = ["love", "iris", "leaf", "gold", "paper", "metal"] as const;
  const BAY = 17;
  const BOARD = { u: 19, bay: 1 };

  /** Dev board: two pin headers, a radio can and a chip. */
  const board = (bu: number, up: number): number => {
    if (bu < 0 || bu > 15 || up > 9) return ink("wood", 0);
    if (up < 1) return ink("wood", 1);
    if (up === 1 || up === 9) return bu & 1 ? ink("gold", 6) : ink("leaf", 2);
    if (bu > 9 && up > 2 && up < 8) return ink("metal", up === 7 || bu === 10 ? 7 : 6);
    return ink("leaf", bu > 3 && bu < 8 && up > 3 && up < 7 ? 1 : 4);
  };

  const books = (bay: number, u: number, up: number): number => {
    let start = 2;
    for (let n = 0; start < 38; n++) {
      const width = 2 + Math.floor(hash(bay + 11, n) * 3.4);
      if (u < start + width) {
        const kind = hash(n + 7, bay + 2);
        const tall = 8 + Math.floor(hash(n, bay + 21) * 6);
        if (kind > 0.9 || up > tall) return ink("wood", up > 12 ? 0 : 1);
        const band = up === tall - 2 || up === 3 ? 1 : 0;
        return ink(SPINES[Math.floor(kind * 6.6)], (u === start ? 5 : 3) + band);
      }
      start += width;
    }
    return ink("wood", 0);
  };

  outlined(() =>
    box(SHELF,
      (x, y) => ink("wood", x > 16 || y > 133 ? 6 : 4),
      (u, v) => {
        if (u < 2 || u > 37 || v < 2 || v > 69) return ink("wood", v < 1 || u === 1 ? 6 : 5);
        const bay = Math.floor((v - 2) / BAY);
        const up = 14 - (v - 2 - bay * BAY);
        if (up < 0) return ink("wood", up === -1 ? 6 : 3);
        return bay === BOARD.bay && u >= BOARD.u - 2 ? board(u - BOARD.u, up) : books(bay, u, up);
      },
      (u, v) => ink("wood", u === 16 ? 5 : v === 0 ? 4 : (u * 3 + v) % 11 === 0 ? 1 : 2)));
  ([["love", 2, 7], ["leaf", 2, 5], ["gold", 2, 3]] as const).forEach(([color, bu, up], n) => {
    const y = SHELF[3] - (BOARD.u + bu) - 0.5;
    const z = SHELF[5] - (2 + BOARD.bay * BAY + 14 - up) - 0.5;
    const px = Math.floor(OX + SHELF[1] - y);
    const py = Math.floor(OY + Math.floor((SHELF[1] + y) / 2) - z);
    leds.push({ at: py * ROOM_WIDTH + px, color, phase: n * 2.1 });
  });
  sprite(PLANT, [9, 118, 72]);

  // ---- desk ----

  const leg = (x: number, y: number, size: number, height: number) =>
    outlined(() =>
      box([x, x + size, y, y + size, 0, height], flat(ink("wood", 4)), flat(ink("wood", 3)), flat(ink("wood", 5))));
  leg(16, 4, 4, 27);
  leg(16, 32, 4, 27);
  outlined(() =>
    box(DRAWERS, flat(ink("wood", 3)),
      (u, v) => ink("wood", v < 5 ? 1 : (u + v * 5) % 13 === 0 ? 2 : 3),
      (u, v) => {
        const inDrawer = v % 9;
        if (inDrawer === 0 || u < 2 || u > 21) return ink("wood", 2);
        if (inDrawer === 4 && u > 9 && u < 14) return ink("gold", 5);
        return ink("wood", inDrawer === 1 ? 5 : 4);
      }));
  outlined(() =>
    box(DESK,
      (x, y) => {
        if (x > 116.5 || y > 36.5) return ink("wood", 5);
        return ink("wood", hash(Math.floor(x / 9), Math.floor(y / 2)) > 0.8 ? 2 : 3);
      },
      (_u, v) => ink("wood", v === 0 ? 5 : 3),
      (_u, v) => ink("wood", v === 0 ? 6 : 3)));
  top(30, 82, 19, 35, 31, (x, y) => ink("iris", x < 31 || x > 81 || y < 20 || y > 34 ? 3 : 2));

  MONITORS.forEach((monitor, m) => {
    const [x0, x1, , y1, z0, z1] = monitor;
    const mid = (x0 + x1) / 2;
    outlined(() => box([mid - 8, mid + 8, 7, 18, 31, 32], flat(ink("metal", 5)), flat(ink("metal", 3)), flat(ink("metal", 3))));
    outlined(() => box([mid - 2, mid + 2, 9, 12, 32, 40], flat(ink("metal", 3)), flat(ink("metal", 2)), flat(ink("metal", 3))));
    outlined(() => box(monitor, flat(ink("metal", 6)), flat(ink("metal", 3)), flat(ink("metal", 2))));
    left(y1, x0, x1, z0, z1, (u, v, px, py) => {
      if (u < 2 || u > x1 - x0 - 3 || v < 2 || v > z1 - z0 - 3) return null;
      screens.push({ at: py * ROOM_WIDTH + px, monitor: m, u: u - 2, v: v - 2 });
      return glow("b");
    });
  });

  outlined(() =>
    box([38, 66, 22, 32, 31, 33],
      (x, y) => ink("paper", Math.floor(y) % 3 === 0 ? 0 : Math.floor(x) % 4 === 0 ? 2 : 3),
      flat(ink("paper", 2)), flat(ink("paper", 2))));
  outlined(() => box([72, 77, 24, 31, 31, 33], flat(ink("paper", 5)), flat(ink("paper", 3)), flat(ink("paper", 3))));
  sprite(MUG, [90, 31, 31]);
  sprite(LAMP, LAMP_AT);

  // ---- chair, turned towards the lamp ----

  const { x: cx, y: cy } = CHAIR;
  for (const [lx, ly] of [[0, 0], [0, 19], [20, 0], [20, 19]]) leg(cx + lx, cy + ly, 3, 16);
  outlined(() =>
    box(CHAIR_BACK, flat(ink("wood", 6)),
      (u, v) => {
        if (u < 3 || u > 18 || v < 3) return ink("wood", 5);
        return v > 20 ? ink("wood", 1) : ink("love", v === 3 ? 4 : u % 5 === 0 ? 1 : 2);
      },
      flat(ink("wood", 4))));
  outlined(() =>
    box(CHAIR_SEAT,
      (x, y) => ink("love", x > cx + 21 || y > cy + 20 ? 4 : x < cx + 6 ? 1 : 2),
      (_u, v) => (v < 2 ? ink("love", 3) : ink("wood", 3)),
      (_u, v) => (v < 2 ? ink("love", 3) : ink("wood", 4))));

  // ---- crate with the penguin, then the cat ----

  outlined(() =>
    box(CRATE,
      (x) => ink("wood", Math.floor(x - CRATE[0]) % 5 === 0 ? 1 : 5),
      (u, v) => ink("wood", v % 5 === 4 ? 0 : u < 2 || u > 17 ? 4 : 3),
      (u, v) => ink("wood", v % 5 === 4 ? 0 : u < 2 || u > 17 ? 6 : 4)));
  sprite(PENGUIN, [(CRATE[0] + CRATE[1]) / 2 + 3, (CRATE[2] + CRATE[3]) / 2 + 3, CRATE[5]]);

  const before = inks.slice();
  sprite(CAT, CAT_AT);
  const cat: Room["cat"] = [];
  const corner = place(CAT.rows, CAT_AT);
  for (let row = 0; row < CAT.rows.length; row++) {
    for (let col = 0; col < CAT.rows[0].length; col++) {
      const at = (corner.top + row) * ROOM_WIDTH + corner.left + col;
      cat.push({ at, under: before[at], col, row });
    }
  }

  const { warm, cool } = bakeLights({ inks, wx, wy, wz, normal });
  return { inks, wx, wy, wz, normal, warm, cool, lut: buildLut(), screens, stars, leds, cat };
}

/** Canvas corner of a sprite whose last row stands at a world point. */
function place(rows: string[], [x, y, z]: Vec) {
  return {
    left: Math.round(OX + x - y - rows[0].length / 2),
    top: Math.round(OY + (x + y) / 2 - z) - rows.length + 1,
  };
}

/** Whether the segment from a to b crosses any solid. */
function blocked(a: Vec, b: Vec): boolean {
  return SOLIDS.some((solid) => {
    let near = 0;
    let far = 1;
    for (let axis = 0; axis < 3; axis++) {
      const lo = solid[axis * 2] + 0.05;
      const hi = solid[axis * 2 + 1] - 0.05;
      const delta = b[axis] - a[axis];
      if (Math.abs(delta) < 1e-6) {
        if (a[axis] <= lo || a[axis] >= hi) return false;
        continue;
      }
      const t0 = (lo - a[axis]) / delta;
      const t1 = (hi - a[axis]) / delta;
      near = Math.max(near, Math.min(t0, t1));
      far = Math.min(far, Math.max(t0, t1));
    }
    return near < far;
  });
}

/** Soft falloff to zero at `radius`, stronger on faces that look at the light. */
function falloff(light: Vec, p: Vec, n: Vec, radius: number): number {
  const dx = light[0] - p[0];
  const dy = light[1] - p[1];
  const dz = light[2] - p[2];
  const d2 = dx * dx + dy * dy + dz * dz;
  const facing = n === NORMALS[FRONT] ? FRONT_FACING : (dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(d2 + 1);
  return d2 > radius * radius || facing < -0.1 ? 0 : (1 - d2 / (radius * radius)) * (0.45 + 0.55 * facing);
}

/** The permanent lights, with real shadows: they never move, so they are paid for once. */
function bakeLights({ inks, wx, wy, wz, normal }: Pick<Room, "inks" | "wx" | "wy" | "wz" | "normal">) {
  const warm = new Float32Array(PIXELS);
  const cool = new Float32Array(PIXELS);
  // Moonbeams fall this much along y and z for each unit of x.
  const alongY = 0.42;
  const down = 0.62;
  for (let at = 0; at < PIXELS; at++) {
    if (inks[at] === EMPTY) continue;
    const n = NORMALS[normal[at]];
    const p: Vec = [wx[at] + n[0] * 0.3, wy[at] + n[1] * 0.3, wz[at] + n[2] * 0.3];
    const [x, y, z] = p;
    if (x < 0 || y < 0 || z < 0) continue;

    const lamp = falloff(LAMP_LIGHT, p, n, 74);
    if (lamp > 0 && !blocked(p, LAMP_LIGHT)) warm[at] = lamp;

    const screen = y > 14 ? falloff(SCREEN_LIGHT, p, n, 62) : 0;
    if (screen > 0 && !blocked(p, SCREEN_LIGHT)) cool[at] = screen * 0.6;

    const entryY = y - alongY * x;
    const entryZ = z + down * x;
    const upright = normal[at] === FRONT;
    const beam = upright ? windowInset(entryY, entryZ) > 0 : windowGlass(entryY, entryZ);
    if (x > 6 && normal[at] !== LEFT && beam && !blocked(p, [0.1, entryY, entryZ])) {
      cool[at] = Math.max(cool[at], upright ? 0.3 : 0.62);
    } else if (x < 1) {
      cool[at] = Math.max(cool[at], 0.4 + windowInset(y, z) / 30);
    }
  }
  return { warm, cool };
}
