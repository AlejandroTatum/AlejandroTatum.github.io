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
const SIDES = [[1, 0, SHADE.side], [-1, 0, SHADE.side], [0, -1, SHADE.top], [0, 1, SHADE.under]];
/** Only the faces that can be seen: the front of each pixel, and its sides where the next one lies deeper. */
function solid(list) {
  // Some 170 000 pixels: straight into the arrays of the graphics card, or a phone spends seconds here.
  const z = new Float64Array(W * H).fill(NaN), drop = new Float64Array(list.length * 4); let quads = list.length;
  for (const p of list) z[p.y * W + p.x] = p.z;
  for (let i = 0; i < list.length; i++) for (let k = 0; k < 4; k++) {
    const p = list[i], [dx, dy] = SIDES[k], next = z[(p.y + dy) * W + p.x + dx], d = next > -Infinity ? Math.min(THICK * 1.5, p.z - next) : THICK; // no pixel there: neither more nor less
    if (d >= 0.02) { drop[i * 4 + k] = d; quads++; }
  }
  const pos = new Float32Array(quads * 12), col = new Uint8Array(quads * 16), index = new Uint32Array(quads * 6); let n = 0, cx, cy, cz, r, g, b;
  const corner = (v, x, y, deep) => { pos[v * 3] = cx + x; pos[v * 3 + 1] = cy + y * C30 + deep * 0.5; pos[v * 3 + 2] = cz - y * 0.5 + deep * C30; col[v * 4] = r; col[v * 4 + 1] = g; col[v * 4 + 2] = b; col[v * 4 + 3] = 255; };
  /** A face over the edge from (x0, y0) to (x1, y1), as far as (x2, y2) and (x3, y3), `deep` behind the front. */
  const quad = (p, shade, x0, y0, x1, y1, x2, y2, x3, y3, deep) => {
    const v = n * 4, at = n++ * 6; [cx, cy, cz] = upright(p); r = Math.min(255, (p.col >> 16) * shade); g = Math.min(255, ((p.col >> 8) & 255) * shade); b = Math.min(255, (p.col & 255) * shade);
    corner(v, x0, y0, 0); corner(v + 1, x1, y1, 0); corner(v + 2, x2, y2, deep); corner(v + 3, x3, y3, deep);
    index[at] = index[at + 3] = v; index[at + 1] = v + 1; index[at + 2] = index[at + 4] = v + 2; index[at + 5] = v + 3;
  };
  for (const p of list) quad(p, SHADE.front, -E, -E, E, -E, E, E, -E, E, 0);
  for (let i = 0; i < list.length; i++) for (let k = 0; k < 4; k++) {
    const d = drop[i * 4 + k], [dx, dy, shade] = SIDES[k]; if (!d) continue;
    const x0 = dx ? dx / 2 : -E, y0 = dx ? -E : -dy / 2, x1 = dx ? dx / 2 : E, y1 = dx ? E : -dy / 2; quad(list[i], shade, x0, y0, x1, y1, x1, y1, x0, y0, -d);
  }
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < pos.length; i++) { const a = i % 3, v = pos[i]; if (v < low[a]) low[a] = v; if (v > high[a]) high[a] = v; }
  const geometry = new T.BufferGeometry(), box = geometry.boundingBox = new T.Box3(new T.Vector3(...low), new T.Vector3(...high)); geometry.boundingSphere = box.getBoundingSphere(new T.Sphere()); // or three.js looks for it at the first draw, corner by corner
  geometry.setAttribute('position', new T.BufferAttribute(pos, 3)); geometry.setAttribute('color', new T.BufferAttribute(col, 4, true));
  geometry.setIndex(new T.BufferAttribute(index, 1)); return geometry;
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
    const b = g.boundingBox; m.foot = new T.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); group.add(m);
  });
  return { group, by, relief(k) { uRelief.value = k; material.depthFunc = k > 0 ? T.LessEqualDepth : T.AlwaysDepth; } }; // flat, they are simply painted one over the other
}
