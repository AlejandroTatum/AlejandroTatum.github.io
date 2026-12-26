// The pixel landscape of Loja: the painted layers of public/wallpaper/, repainted with the palette of the hour.
// Here it is only sky, mountains, town, trees and earth, and it can be covered by mist where there are words.
// The graphics card paints it, cell by cell, in a small picture that is then shown enlarged with the objects on it: on
// the processor it took from 3 to 6 ms of every frame, and a screen of 200 Hz gives 5.
import * as T from 'three';
import { blend, passed, BAND, layerInks, pack, mix, rgb } from './palettes.js';

const WIDE = 1280;
const LAYERS = { // source inks in index order (index 0 is transparent)
  far: ['1d2a38', '264b5f', '302b43', '574a75', '8d78b2', 'c4a7e7', 'e0def4'],
  mid: ['1d2a38', '2e2842', '1d1b2a', '26233a', '403d52', '15131f', '574a75'],
  town: ['100e18', '1b1927', '15131f', '26233a', '302b43', '403d52', 'f6c177', '908caa', 'cc9666', 'a06f57', '574a75', '6b4748'],
  near: ['100e18', '15131f', '191724', '26233a', '322e45'],
  clouds: ['15131f', '191724', '26233a', '322e45'],
};
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

async function indexed(name) {
  const image = new Image();
  image.src = `/wallpaper/${name}.png`;
  await image.decode();
  const { width, height } = image, ctx = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, width, height), inks = LAYERS[name].map(h => parseInt(h, 16)), ids = new Uint8Array(width * height);
  for (let i = 0; i < ids.length; i++) if (data[i * 4 + 3] > 127) ids[i] = inks.indexOf(data[i * 4] << 16 | data[i * 4 + 1] << 8 | data[i * 4 + 2]) + 1;
  return { ids, height };
}

/** Each window of the town, with its own hour to be lit and to go dark. */
function findWindows({ ids }, extra) {
  const seen = new Set(), out = [], glass = [7, 9, 12];
  for (let i = 0; i < ids.length; i++) {
    if (!glass.includes(ids[i]) || seen.has(i)) continue;
    const cells = [], todo = [i]; seen.add(i);
    while (todo.length) {
      const at = todo.pop(); cells.push(at);
      for (const n of [at - 1, at + 1, at - WIDE, at + WIDE]) if (glass.includes(ids[n]) && !seen.has(n)) { seen.add(n); todo.push(n); }
    }
    out.push(cells);
  }
  for (const [x, y] of extra) out.push([0, 1, WIDE, WIDE + 1].map(d => y * WIDE + x + d));
  return out.map((cells, n) => ({ cells, on: 1085 + hash(n, 3) * 170, off: hash(n, 9) < .3 ? 1800 + hash(n, 6) * 20 : 1300 + hash(n, 9) * 260 }));
}

// ---- the painter -----------------------------------------------------------------------------------------------------

const HEAD = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uInk, uLines; uniform vec2 uSize; uniform float uReach;
out vec4 color;
float bayer(ivec2 c){ ivec2 p=c&3; int a[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(a[p.y*4+p.x])+.5)/16.; }
/** 1 where the front of the new hour has passed. */
int passed(ivec2 c){ return float(c.x)/uSize.x < uReach-bayer(c)*${BAND.toFixed(2)} ? 1 : 0; }
vec4 ink(int n, ivec2 c){ return texelFetch(uInk,ivec2(n,passed(c)),0); }
ivec2 cell(){ return ivec2(int(gl_FragCoord.x), int(uSize.y)-1-int(gl_FragCoord.y)); }
`;
const INKS = { sky: 0, sky2: 1, star: 2, ground: 3, ground2: 4, far: 8, mid: 16, town: 24, near: 40, cloud: 48 };
const FULL = 'void main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.),0.,1.); }';
const SKY = HEAD + /* glsl */`
uniform float uRidge, uEnd;
void main(){ ivec2 c=cell(); if(float(c.y)>=uEnd) discard; color=ink(clamp((float(c.y)/max(1.,uRidge+20.)-.62)*2.2,0.,1.)>bayer(c)?${INKS.sky2}:${INKS.sky},c); }`;
const LAND = HEAD + /* glsl */`
uniform sampler2D uFar, uMid, uTown, uNear, uClouds, uLights; uniform ivec2 uAt[5]; // of each layer: cells to the left, and its top
uniform vec4 uSun, uMoon, uSunInk, uMoonInk, uSpotInk; uniform float uMinute; uniform bool uMisty;
int layer(sampler2D map, ivec2 at, ivec2 c, float veil){
  int y=c.y-at.y; if(y<0||y>=textureSize(map,0).y||(uMisty&&veil>=bayer(c))) return 0;
  int x=(c.x+at.x)%${2 * WIDE}; if(x<0) x+=${2 * WIDE}; if(x>=${WIDE}) x=${2 * WIDE - 1}-x; return int(texelFetch(map,ivec2(x,y),0).r*255.+.5);
}
bool spot(vec2 d, vec3 s){ return length(d-s.xy)<s.z; }
void main(){
  ivec2 c=cell(); vec4 col=texelFetch(uLines,ivec2(c.x,0),0), row=texelFetch(uLines,ivec2(c.y,1),0); // of a column: mist, edge of the earth, height of its grass, tuft. of a row: mist, its tongues
  int edge=int(col.y);
  if(c.y>=edge-int(col.z)){ color=ink(col.w>.5&&c.y==edge+1?${INKS.ground2}:${INKS.ground},c); return; }
  float veil=row.x*clamp(col.x+row.y,0.,1.); int n;
  if((n=layer(uNear,uAt[3],c,veil))>0){ color=ink(${INKS.near}+n,c); return; }
  ivec2 t=c-ivec2(-uAt[2].x,uAt[2].y);
  if(t.x>=0&&t.x<${WIDE}&&t.y>=0&&t.y<textureSize(uLights,0).y&&!(uMisty&&veil>.3)){ vec2 on=texelFetch(uLights,t,0).rg; if(uMinute>on.x&&uMinute<on.y){ color=vec4(1.,.85098,.368627,1.); return; } }
  if((n=layer(uTown,uAt[2],c,veil))>0){ color=ink(${INKS.town}+n,c); return; }
  if((n=layer(uMid,uAt[1],c,veil))>0){ color=ink(${INKS.mid}+n,c); return; }
  if((n=layer(uFar,uAt[0],c,veil))>0){ color=ink(${INKS.far}+n,c); return; }
  vec2 d=vec2(c)+.5-uMoon.xy; if(uMoon.z>0.&&dot(d,d)<uMoon.z*uMoon.z){ d/=uMoon.z; color=spot(d,vec3(-.35,-.25,.24))||spot(d,vec3(.3,.1,.32))||spot(d,vec3(-.15,.5,.17))||spot(d,vec3(.45,-.5,.12))?uSpotInk:uMoonInk; return; }
  d=vec2(c)+.5-uSun.xy; if(uSun.z>0.&&dot(d,d)<uSun.z*uSun.z){ color=uSunInk; return; }
  if((n=layer(uClouds,uAt[4],c,veil))>0){ color=ink(${INKS.cloud}+n,c); return; }
  discard;
}`;
// Stars and furrows: small rectangles of one ink.
const MARKS = { vertex: /* glsl */`precision highp float; in vec4 aBox; uniform vec2 uSize; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1), p=(aBox.xy+q*aBox.zw)/uSize; gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.); }`,
  fragment: HEAD + 'uniform int uMark; void main(){ color=ink(uMark,cell()); }' };
const SHOW = /* glsl */`precision highp float; uniform sampler2D uPicture; uniform vec3 uZoom; out vec4 color; // px of a cell, height of the canvas, rows
void main(){ color=texelFetch(uPicture,ivec2(int(gl_FragCoord.x/uZoom.x), int(uZoom.z)-1-int((uZoom.y-gl_FragCoord.y)/uZoom.x)),0); }`;

export async function createWorld() {
  const [far, mid, town, near, clouds, lights] = await Promise.all([...['far', 'mid', 'town', 'near', 'clouds'].map(indexed), fetch('/wallpaper/lights.json').then(r => r.json())]);
  const windows = findWindows(town, lights), inks = new Map(); let W = 0, H = 0, dirty = true;
  const texture = (data, w, h, format, type) => { const t = new T.DataTexture(data, w, h, format, type); t.needsUpdate = true; return t; };
  const map = ({ ids, height }) => { const t = texture(ids, WIDE, height, T.RedFormat, T.UnsignedByteType); t.unpackAlignment = 1; return t; };
  const lit = new Float32Array(WIDE * town.height * 2); for (const w of windows) for (const at of w.cells) { lit[at * 2] = w.on; lit[at * 2 + 1] = w.off; }
  const ink = texture(new Uint8Array(64 * 2 * 4), 64, 2, T.RGBAFormat, T.UnsignedByteType);
  const shared = { uInk: { value: ink }, uLines: { value: null }, uSize: { value: new T.Vector2() }, uReach: { value: 0 } };
  const u = { ...shared, uRidge: { value: 0 }, uEnd: { value: 0 }, uFar: { value: map(far) }, uMid: { value: map(mid) }, uTown: { value: map(town) }, uNear: { value: map(near) }, uClouds: { value: map(clouds) },
    uLights: { value: texture(lit, WIDE, town.height, T.RGFormat, T.FloatType) }, uAt: { value: new Int32Array(10) }, uSun: { value: new T.Vector4() }, uMoon: { value: new T.Vector4() },
    uSunInk: { value: new T.Vector4() }, uMoonInk: { value: new T.Vector4() }, uSpotInk: { value: new T.Vector4() }, uMinute: { value: 0 }, uMisty: { value: false } };
  const target = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }), picture = new T.Scene(), eye = new T.Camera();
  const material = (vertexShader, fragmentShader, uniforms) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const layer = (geometry, m, order, scene) => { const o = new T.Mesh(geometry, m); o.frustumCulled = false; o.renderOrder = order; scene?.add(o); return o; };
  const screen = new T.BufferGeometry(); screen.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3));
  const marks = (most, mark, order) => {
    const g = new T.InstancedBufferGeometry(), box = new T.InstancedBufferAttribute(new Float32Array(most * 4), 4); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('aBox', box); g.instanceCount = 0;
    const m = material(MARKS.vertex, MARKS.fragment, { ...shared, uMark: { value: mark } }); m.side = T.DoubleSide; layer(g, m, order, picture);
    return { clear() { g.instanceCount = 0; box.needsUpdate = true; }, add(...b) { if (g.instanceCount < most) box.array.set(b, g.instanceCount++ * 4); } };
  };
  layer(screen, material(FULL, SKY, u), 0, picture); const stars = marks(700, INKS.star, 1); layer(screen, material(FULL, LAND, u), 2, picture); const furrows = marks(600, INKS.ground2, 3);
  const zoom = new T.Vector3(1, 1, 1), mesh = layer(screen, material(FULL, SHOW, { uPicture: { value: target.texture }, uZoom: { value: zoom } }), -100);
  let lines, size = 0;

  function resize(w, h, px, high) {
    W = w; H = h; zoom.set(px, high, H); target.setSize(W, H); shared.uSize.value.set(W, H);
    size = Math.max(W, H); lines?.dispose(); lines = shared.uLines.value = texture(new Float32Array(size * 2 * 4), size, 2, T.RGBAFormat, T.FloatType);
  }
  /** The colours of an hour, in the places of the ink table. */
  const packed = p => {
    if (!inks.has(p)) {
      const c = layerInks(p), t = new Uint32Array(64), one = { sky: p.sky, sky2: p.sky2, star: p.star, ground: p.ground, ground2: mix(p.ground, p.tree[1], .45) };
      for (const k in one) t[INKS[k]] = pack(one[k]); for (const k of ['far', 'mid', 'town', 'near', 'cloud']) t.set(c[k], INKS[k]); inks.set(p, new Uint8Array(t.buffer));
    }
    return inks.get(p);
  };
  const set = (v, c) => { const [r, g, b] = rgb(c); v.set(r / 255, g / 255, b / 255, 1); };

  // Where the mist lies: 1 hides the landscape. Its sides go in and out in long flat tongues, like his clouds.
  const SOFT = 26, tongue = Float32Array.from({ length: 1200 }, (_, j) => { const r = j >> 1; return (Math.sin(r * .23) * 13 + Math.sin(r * .61 + 1) * 8 + Math.sin(r * 1.7) * 3) / SOFT; });
  function mist(list) {
    const d = lines.image.data, r = size * 4; let misty = false;
    for (let j = 0; j < H; j++) { d[r + j * 4] = 0; d[r + j * 4 + 1] = tongue[j]; }
    for (const { x, y, w, h, k } of list) {
      if (k <= .02) continue;
      if (!misty) for (let i = 0; i < W; i++) d[i * 4] = -9; misty = true;
      for (let i = 0; i < W; i++) d[i * 4] = Math.max(d[i * 4], 1.8 + Math.min(i - x, x + w - i) / SOFT);
      for (let j = 0; j < H; j++) d[r + j * 4] = Math.max(d[r + j * 4], k * clamp(1 + Math.min(j - y, y + h - j) / 14));
    }
    u.uMisty.value = misty;
  }

  /**
   * @param {object} s from, to: hours (palettes.js); front 0..1; minute; cam: cells travelled to the right;
   *   G: row of the earth line; rise: rows of landscape over it; sun, moon: {x, y, r} in cells; mist: rectangles in cells;
   *   words: rectangles without stars
   */
  function paint({ from, to, front, minute, cam, G, rise, sun, moon, mist: list, words }) {
    dirty = true; const A = packed(from), B = packed(to), ridge = G - rise;
    if (ink.A !== A || ink.B !== B) { ink.image.data.set(A); ink.image.data.set(B, 256); ink.A = A; ink.B = B; ink.needsUpdate = true; }
    shared.uReach.value = front * (1 + BAND); u.uRidge.value = ridge; u.uEnd.value = Math.min(H, Math.ceil(G + 4)); u.uMinute.value = minute; mist(list);

    stars.clear(); const night = clamp((minute - 1150) / 130) * (1 - clamp((minute - 1650) / 110));
    if (night > 0) for (let n = 0; n < W * .34; n++) {
      if (hash(n, 5) > night) continue;
      const x = Math.floor(hash(n, 1) * W), y = Math.floor(hash(n, 2) ** 1.25 * ridge);
      if (y < 1 || y >= u.uEnd.value - 1 || words.some(b => x > b.x - 3 && x < b.x + b.w + 3 && y < b.h + 2)) continue; // none among the letters
      if (hash(n, 7) > .88) { stars.add(x - 1, y, 3, 1); stars.add(x, y - 1, 1, 3); } else stars.add(x, y, 1, 1);
    }
    for (const [disc, v, day] of [[sun, u.uSun, true], [moon, u.uMoon, false]]) {
      v.value.set(disc?.x ?? 0, disc?.y ?? 0, disc?.r ?? 0, 0); if (!disc) continue;
      const h = passed(front, disc.x / W), p = blend(from, to, h), c = day ? p.disc : mix(from.moon ?? from.disc, to.moon ?? to.disc, h); // by day the moon is almost sky
      set((day ? u.uSunInk : u.uMoonInk).value, c); if (!day) set(u.uSpotInk.value, mix(c, p.sky, .4));
    }
    const sink = Math.max(0, 78 - rise); // little sky left: the roofs and the trees stay under the ridge
    [[516 + cam * .08, ridge - 62], [420 + cam * .14, Math.round(ridge + Math.max(0, rise - 70) * .55) - 44], [806 - W * .5 + cam * .2, G - 126 + sink], [760 - W / 2 + cam * .55, G - 94 + sink], [cam * .3, ridge * .62]].forEach(([x, y], n) => u.uAt.value.set([Math.round(x), Math.round(y)], n * 2));

    // Earth: flat, with a grassy edge, and furrows that open towards the visitor.
    const wx = Math.round(cam), d = lines.image.data;
    for (let x = 0; x < W; x++) {
      const g = x + wx, bare = words.some(b => x > b.x - 2 && x < b.x + b.w + 2 && b.h > G - 7), tall = bare ? 0 : hash(g, 11); // no grass over the letters
      d[x * 4 + 1] = clamp(G + (bare ? 0 : Math.round(Math.sin(g * .021) * 1.6 + Math.sin(g * .053) * 1.1)), 0, H); d[x * 4 + 2] = tall > .55 ? Math.floor((tall - .5) * 8) : 0; d[x * 4 + 3] = hash(g, 12) > .5 ? 1 : 0;
    }
    lines.needsUpdate = true; furrows.clear();
    for (let n = 0, y = G + 5; y < H; n++, y += 4 + n * 2.2) {
      const near_ = (y - G) / Math.max(30, H - G), speed = 1 + near_ * .8, many = Math.ceil(W / 46);
      for (let i = 0; i < many; i++) {
        const len = Math.round((5 + hash(n, i) * 14) * (.5 + near_)), span = W + 60, x0 = Math.floor((((hash(i, n + 40) * span - cam * speed) % span) + span) % span) - 30, row = Math.round(y + hash(i, n + 9) * 3);
        if (row < H) furrows.add(x0, row, len, 1);
      }
    }
  }
  /** Paints the picture, if it changed since the last time. */
  function draw(gl) { if (!dirty) return; dirty = false; gl.setRenderTarget(target); gl.render(picture, eye); gl.setRenderTarget(null); }
  return { resize, paint, draw, mesh, picture };
}
