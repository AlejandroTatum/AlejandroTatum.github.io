// The room as furniture: a few whole pieces that can be moved one by one. What each of them hid (the wall behind the
// shelf, the floor under the rug) is painted in, so nothing is left with a hole when it goes. Seen at rest it is the
// same drawing, pixel by pixel.
import * as T from 'three';
import { upright } from './actors.js';

const W = 480, H = 360, C30 = Math.sqrt(3) / 2, UNIT = 1.5 * Math.SQRT2;
/** Back to front: at rest they are drawn in this order. */
export const NAMES = ['floor', 'left', 'right', 'rug', 'desk', 'plinth', 'shelf', 'chair', 'backpack', 'table', 'wave', 'cheer', 'trophy'];
const RUG = { x: 90.5, y: 104, r: 35.3, middle: 219.6 };

/** The piece a pixel belongs to. World: x along the right wall, y along the left one, z the height; walls at 0, 144 long. */
function owner(thing, prop, x, y, z) {
  if (thing === 'shelf') return 'shelf';
  if (thing === 'screens') return 'desk';
  if (thing === 'window' || thing === 'painting') return 'left';
  if (thing === 'pennant' || thing === 'portrait') return 'right';
  if (thing === 'cake') return 'table';
  const box = (a, b, c, d) => x >= a && x <= b && y >= c && y <= d;
  if (z < 1.7 && !(z > 0.6 && box(110, 138, 56, 85)) && Math.hypot(x - RUG.x, y - RUG.y) < RUG.r + (z < 0.6 ? 0.3 : 0)) return 'rug';
  if (z < 0.6 && !prop) return 'floor';
  if (x < (z > 42 ? 5 : 1.6) && x <= y) return 'left';
  if (y < (z > 42 ? 5 : 1.6) || box(119, 136, 0, 4)) return 'right';
  if (box(42, 72, 48, 78)) return 'chair';
  if (box(110, 138, 56, 85)) return 'table';
  if (box(34, 50, 122, 138)) return 'backpack';
  if (box(46, 60, 103, 126) || box(127, 140, 116, 129)) return 'rug'; // the yarn and the bowl are the cat's
  if (box(5, 120, 0, 42)) return 'desk';
  return 'floor';
}
const depth = (x, y, z) => ((x + y) * C30 / Math.SQRT2 + z * 0.5) * UNIT - 200;

/**
 * @param still, things  the still room (room.js)
 * @param pixelAt        (at) => pixel of the still room with its colour
 * @param stamps         [piece, pixels][] drawn over it: the actors at rest
 */
export function takeApart(still, things, pixelAt, stamps) {
  const out = Object.fromEntries(NAMES.map((n) => [n, new Map()])), owns = new Array(W * H), plain = new Uint8Array(W * H);
  for (let at = 0; at < W * H; at++) if (still.ink[at]) {
    const name = owns[at] = owner(things[still.thing[at]], still.thing[at] === things.length - 1, still.wx[at], still.wy[at], still.wz[at]);
    out[name].set(at, pixelAt(at)); plain[at] = still.thing[at] === 0 ? 1 : 0; // the bare wall or floor, without what hangs on it
  }
  for (const [name, list] of stamps) for (const p of list) { out[name].set(p.y * W + p.x, { ...p, over: true }); if (!owns[p.y * W + p.x]) owns[p.y * W + p.x] = name; }

  /** Paints the hidden pixels of a surface: what is seen next to them along its own direction, mirrored. */
  const fill = (piece, side, hidden, z, from) => {
    const lines = new Map(), id = (x, y) => x - side * 2 * y, add = (at, x, y) => { const k = id(x, y); (lines.get(k) ?? lines.set(k, []).get(k)).push([y, at]); };
    for (const at of hidden) add(at, at % W, Math.floor(at / W));
    const todo = new Set(hidden);
    for (const [k, list] of lines) {
      const seen = []; for (let y = 0; y < H; y++) { const x = k + side * 2 * y, at = y * W + x, p = out[piece].get(at); if (x >= 0 && x < W && p && !p.over && !todo.has(at) && from(at)) seen.push([y, p.col]); }
      if (!seen.length) continue;
      for (const [y, at] of list) {
        let i = seen.findIndex(([v]) => v > y); if (i < 0) i = seen.length; // the nearest seen pixel, and as far beyond it as this one is behind it
        const up = i ? y - seen[i - 1][0] : 1e9, down = i < seen.length ? seen[i][0] - y : 1e9, [n, step, d] = up <= down ? [i - 1, -1, up - 1] : [i, 1, down - 1], len = seen.length;
        let j = n + step * d; if (j < 0) j = -j % len; if (j >= len) j = Math.max(0, 2 * (len - 1) - j) % len;
        if (!out[piece].get(at)?.over) out[piece].set(at, { x: at % W, y, z: z(at % W, y, at), col: seen[j][1], len: 1, kind: 0 });
      }
    }
  };
  // Walls and floor go on behind the furniture.
  const behind = { floor: [], left: [], right: [] }, back = (px, py) => {
    const a = (px + 0.5 - 240) / 1.5, s = (py + 0.5 - 134) / 0.75, x = (s + a) / 2, y = (s - a) / 2;
    if (x >= 0 && y >= 0) return ['floor', depth(x, y, 0)];
    return a > 0 ? ['right', depth(a, 0, (0.75 * a - s * 0.75) / (1.5 * Math.sqrt(1.5)))] : ['left', depth(0, -a, (-0.75 * a - s * 0.75) / (1.5 * Math.sqrt(1.5)))];
  };
  for (let at = 0; at < W * H; at++) if (owns[at] && !behind[owns[at]]) behind[back(at % W, Math.floor(at / W))[0]].push(at);
  const deep = (x, y) => back(x, y)[1], cold = (at) => { const { col } = out.floor.get(at); return (col & 255) > (col >> 16); };
  fill('floor', 1, behind.floor, deep, (at) => owns[at] === 'floor' && still.wz[at] > -0.3 && !cold(at)); // nor the light of the window
  fill('left', -1, behind.left, deep, (at) => owns[at] === 'left' && plain[at] && still.wx[at] > -0.5);
  fill('right', 1, behind.right, deep, (at) => owns[at] === 'right' && plain[at] && still.wy[at] > -0.5);
  // The half of the window that the shelf hid is the other half in a mirror, curtain included.
  for (const at of behind.left) {
    const x = at % W, y = Math.floor(at / W), m = (y + x - 153) * W + 306 - x, twin = out.left.get(m);
    if (x < 134 && twin && things[still.thing[m]] !== 'painting' && !behind.left.includes(m) && (!plain[m] || twin.over)) out.left.set(at, { ...twin, x, y, z: deep(x, y) + 1 });
  }
  // The rug is round; the desk and the shelf go on behind what stood in front of them.
  for (let at = 0; at < W * H; at++) if (owns[at] === 'table' || owns[at] === 'floor') {
    const a = (at % W + 0.5 - 240) / 1.5, s = (Math.floor(at / W) + 0.5 - 134 + 1.837) / 0.75, x = (s + a) / 2, y = (s - a) / 2;
    if (owns[at] === 'floor' || Math.hypot(x - RUG.x, y - RUG.y) > RUG.r) continue;
    const mx = Math.round(2 * RUG.middle - at % W - 0.5), my = Math.floor(at / W), twin = out.rug.get(my * W + mx); if (twin) out.rug.set(at, { ...twin, x: at % W, y: my, z: depth(x, y, 1) });
  }
  const slope = 1.5 * Math.SQRT2 * C30 / Math.SQRT2 * (4 / 3), pick = (names, test) => { const l = []; for (let at = 0; at < W * H; at++) if (names.includes(owns[at]) && test(at % W, Math.floor(at / W))) l.push(at); return l; };
  const near = (piece, side) => (x, y) => { for (let j = 1; j < 60; j++) for (const d of [j, -j]) { const p = out[piece].get((y + d) * W + x + side * 2 * d); if (p && owns[(y + d) * W + x + side * 2 * d] === piece) return p.z - d * slope; } return deep(x, y) + 1; };
  fill('desk', 1, pick(['chair', 'table'], (x, y) => (x < 292 ? x > 200 && y < 142 + (x - 219) / 2 : x < 360 && y < 208 + (x - 292) / 2)), near('desk', 1), (at) => owns[at] === 'desk');
  fill('shelf', -1, pick(['backpack'], (x, y) => y < 247 - (x - 62) / 2), near('shelf', -1), (at) => owns[at] === 'shelf');
  return Object.fromEntries(NAMES.map((n) => [n, [...out[n].values()]]));
}

// ---- as solids -------------------------------------------------------------------------------------------------------

const SHADE = { front: 1, top: 1.14, side: 0.74, under: 0.6 }, THICK = 4, E = 0.53; // half a pixel and a hair: nothing is seen between two of them
/** Only the faces that can be seen: the front of each pixel, and its sides where the next one lies deeper. */
function solid(list) {
  const at = new Map(list.map((p) => [p.y * W + p.x, p])), pos = [], col = [], fronts = [], sides = [];
  const quad = (index, p, shade, corners) => {
    const n = pos.length / 3, [cx, cy, cz] = upright(p);
    for (const [x, y, z] of corners) pos.push(cx + x, cy + y * C30 + z * 0.5, cz - y * 0.5 + z * C30);
    const c = [p.col >> 16, (p.col >> 8) & 255, p.col & 255].map((v) => Math.min(255, v * shade)); for (let i = 0; i < 4; i++) col.push(...c, 255);
    index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  for (const p of list) quad(fronts, p, SHADE.front, [[-E, -E, 0], [E, -E, 0], [E, E, 0], [-E, E, 0]]);
  for (const p of list) for (const [dx, dy, shade] of [[1, 0, SHADE.side], [-1, 0, SHADE.side], [0, -1, SHADE.top], [0, 1, SHADE.under]]) {
    const n = at.get((p.y + dy) * W + p.x + dx), d = n ? Math.min(THICK * 1.5, p.z - n.z) : THICK; if (d < 0.02) continue;
    const a = dx ? [[dx / 2, -E], [dx / 2, E]] : [[-E, -dy / 2], [E, -dy / 2]]; quad(sides, p, shade, [[...a[0], 0], [...a[1], 0], [...a[1], -d], [...a[0], -d]]);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Uint8BufferAttribute(col, 4, true));
  g.setIndex(new T.BufferAttribute(Uint32Array.from([...fronts, ...sides]), 1)); return g;
}

/** @returns {{group: T.Group, by: Record<string, T.Mesh>, relief: (k: number) => void}} meshes in room pixels, one for each piece */
export function pieces(lists) {
  const uRelief = { value: 1 }, look = '0., .5, .8660254';
  // Its colours are the painted ones, with the light of the room already in them. Relief 0 is the drawing, 1 the solid room.
  const material = new T.ShaderMaterial({ uniforms: { uRelief }, side: T.DoubleSide, shadowSide: T.DoubleSide,
    vertexShader: `uniform float uRelief; attribute vec4 color; varying vec3 vC; void main(){ vC=color.rgb; vec3 l=vec3(${look}); gl_Position=projectionMatrix*modelViewMatrix*vec4(position-l*dot(position,l)*(1.-uRelief),1.); }`,
    fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }' });
  const group = new T.Group(), by = {};
  NAMES.forEach((n, i) => {
    const g = solid(lists[n]), m = by[n] = new T.Mesh(g, material); m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = true; m.renderOrder = i - 20;
    const b = new T.Box3().setFromBufferAttribute(g.attributes.position); m.foot = new T.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); group.add(m);
  });
  return { group, by, relief(k) { uRelief.value = k; material.depthFunc = k > 0 ? T.LessEqualDepth : T.AlwaysDepth; } }; // flat, they are simply painted one over the other
}
