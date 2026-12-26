// Director. One value, the scroll in screens, decides every pose: scrolling back undoes everything.
import * as T from 'three';
import { buildActors, WALL } from './actors.js';
import { cubes, eye, footing, LOOK } from './cubes.js';
import { NAMES, pieces } from './pieces.js';
import { buildLayers, receipt, H as PLATE } from './models.js';
import { mat, slab, lathe, mesh } from './geo.js';
import { createGround, SKIN } from './ground.js';
import { layout } from './layout.js';
import { loadFont, write } from './words.js';
import { mosaic, mount } from './screens.js';
import { downloadRoom } from '@/lib/roomFile';

/**
 * Starts the motion page over the sections that the server sent. If it cannot (no WebGL, a download that fails), it
 * undoes what it did and the page stays as text and links.
 * @returns {() => void} stops it: listeners, animation frame, graphics card and what it added to the page
 */
export function start() {
  const off = new AbortController();
  const $ = (q, e = document) => e.querySelector(q), root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
  const part = (k, a, b) => clamp((k - a) / (b - a)), out = (k) => 1 - (1 - clamp(k)) ** 3;
  const ease = (k) => { k = clamp(k); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), DEG = Math.PI / 180;

  // ---- the scenes: lengths in screens, and the colours that are not of the hour (those are in palettes.js) ---------------
  // enter: from the scene before to this one. show: the object with its question. open or build: it opens. act: the system
  // works. rest: its result stays.

  const FLOOR = { enter: 0.33, act: 0.29 };
  const SCENES = [
    { name: 'room' }, // it starts to move with the first line of scroll
    { name: 'ask', enter: 0.8, rest: 0.1, lines: 2 },
    { name: 'f1', level: 1, ...FLOOR, enter: 0.38, act: 0.26 },
    { name: 'f2', level: 2, ...FLOOR },
    { name: 'f3', level: 3, ...FLOOR },
    { name: 'trophy', enter: 0.4, build: 0.4, act: 0.7, rest: 0.26, ring: '#C4161C', frame: '#191724', yaw: [0, 0] },
    { name: 'pennant', enter: 0.78, show: 0.15, build: 0.45, act: 0.85, rest: 0.34, ring: '#0A6F9E', frame: '#F6C177', barink: '#191724', bands: ['#F6C177', '#E0DEF4', '#9CCFD8', '#EB6F92'], yaw: [-0.5, 0.18] },
    { name: 'cake', enter: 0.78, side: 1, show: 0.15, build: 0.45, act: 1.15, rest: 0.42, ring: '#B0124E', frame: '#B4637A', bands: ['#E0DEF4', '#EBBCBA', '#31748F', '#F6C177'], yaw: [-0.38, 0.16] },
    { name: 'painting', enter: 0.74, lines: 2, flip: -1, show: 0.14, build: 0.45, act: 0.52, rest: 0.25, ring: '#F6C177', frame: '#F6C177', yaw: [0.55, -0.12] },
    { name: 'jarvis', enter: 0.68, side: 1, show: 0.1, build: 0.4, act: 0.45, rest: 0.2, ring: '#fff', frame: '#403D52', yaw: [-0.4, 0.2] },
    { name: 'cat', enter: 0.7, show: 0.1, build: 0.4, act: 0.42, rest: 0.22, ring: '#F6C177', frame: '#191724', bands: ['#EB6F92', '#C4A7E7', '#F6C177', '#9CCFD8'], yaw: [0.34, -0.1] },
    { name: 'end', enter: 1.4, rest: 0.2 },
  ];
  const N = SCENES.length, LAST = N - 1, CATA = SCENES.findIndex((s) => s.name === 'trophy'), FLOORS = CATA - 2; // the tower of Cata Club
  let total = 0;
  SCENES.forEach((s, i) => {
    Object.assign(s, SKIN[s.name], { enter: s.enter ?? 0, show: s.show ?? 0, build: s.build ?? 0, act: s.act ?? 0, rest: s.rest ?? 0 });
    s.hold = s.show + s.build + s.act + s.rest; s.start = total; total += s.enter + s.hold;
    s.still = !i ? 0 : s.level ? total - 0.02 : total - s.rest * (i === LAST ? 0 : 0.5);
    s.el = $(`[data-scene=${s.name}]`); s.big = $('.big', s.el); s.spans = [...s.big.children]; s.first = $('.first', s.el); s.strip = $('.strip', s.el);
    const role = $('.role', s.el); if (role) s.role = role;
    for (const k of ['ground', 'ink', 'paper', 'soil', 'hot', 'hotink']) if (s[k]) s.el.style.setProperty('--' + k, s[k]);
  });
  const sceneAt = (p) => { let i = 0; while (i < LAST && p > SCENES[i + 1].start) i++; return i; };

  // ---- the world -----------------------------------------------------------------------------------------------------

  const Q0 = 0.05, TROPHY = 9; // side of a room pixel, and height of the trophy, in the units of the toy models
  const CLOSED = Array.from({ length: FLOORS + 1 }, (_, j) => (FLOORS - j) * PLATE), PILE = (FLOORS + 1) * PLATE, FAR = 30;
  const EL = 30, QF = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2 - EL * DEG);
  const V = () => new T.Vector3(), X1 = new T.Vector3(1, 0, 0), Y1 = new T.Vector3(0, 1, 0), UP = new T.Vector3(0, Math.cos(EL * DEG), -Math.sin(EL * DEG));
  const WHITE = new T.Color('#fff'), I3 = new T.Matrix3(), NOQ = new T.Quaternion();
  let gl, scene, camera, key, hemi, rim, floor, layers, paper, cata, room, actors, ground, W, H, VH, dpr, P, places = [], cams = [], tall = false, project, drawn = null;
  const objects = {};

  /** What needs no download: it is made while the room and the landscape are on their way. Async, so that a failure ends with theirs. */
  async function build() {
    gl = new T.WebGLRenderer({ canvas: $('#stage').appendChild(document.createElement('canvas')), alpha: false, antialias: true, powerPreference: 'high-performance' });
    gl.setClearColor(0, 0); gl.toneMapping = T.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
    scene = new T.Scene(); camera = new T.PerspectiveCamera(13, 1, 10, 900);
    hemi = new T.HemisphereLight('#fff', '#fff', 1.35); key = new T.DirectionalLight('#fff', 2.75); rim = new T.DirectionalLight('#fff', 0.5); rim.position.set(1, 0.5, -0.7);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
    floor = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 0.4, depthWrite: false })); floor.receiveShadow = true; floor.renderOrder = -1;
    cata = new T.Group(); layers = buildLayers(); layers.forEach((l) => cata.add(l.g)); paper = receipt();
    scene.add(hemi, key, key.target, rim, floor, cata, paper.g);
  }
  function furnish(buffer) {
    actors = buildActors(buffer);
    room = pieces(actors.pieces); scene.add(room.group, ground.mesh);

    // The robot is small: three cubes for each of its pixels, so that its screen has enough of them.
    actors.robot = Object.values(actors.jarvis).map((f) => f.flatMap((p) => [p, p, p])); 
    const frames = { trophy: [actors.objects.trophy], cake: [actors.objects.cake], pennant: [actors.objects.pennant], painting: [actors.objects.painting], jarvis: actors.robot, cat: Object.values(actors.cat) };
    for (const n in frames) {
      const wall = WALL[n], foot = footing(frames[n][0], wall), l = frames[n].map((f) => f.length);
      const o = cubes(frames[n][0], { pivot: foot.pivot, most: Math.max(...l), ...(wall ? { place: wall, tilt: I3, dim: [1.46, 1.62, 1] } : {}) });
      Object.assign(o, foot, { least: Math.min(...l), picture: null }); if (wall) o.u.uPlane.value = 0;
      objects[n] = o; scene.add(o.mesh);
    }
  }
  /** Uploads a picture again only when it changes. */
  const picture = (o, id, list) => { if (o.picture !== id) { o.picture = id; o.fill(list()); } };

  /** Seen from an angle, frames boxes [x0, x1, y0, y1, z0, z1] exactly inside a rectangle of the screen. */
  function frameFor(az, el, boxes, rect, bleed = 1, plate = false) {
    az *= DEG; el *= DEG; const cy = (boxes[0][2] + boxes[0][3]) / 2;
    const right = [Math.cos(az), 0, -Math.sin(az)], up = [-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)];
    let l = 1e9, r = -1e9, b = 1e9, t = -1e9;
    for (const [x0, x1, y0, y1, z0, z1] of boxes) for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) {
      const u = x * right[0] + z * right[2], v = x * up[0] + (y - cy) * up[1] + z * up[2];
      l = Math.min(l, u); r = Math.max(r, u); b = Math.min(b, v); t = Math.max(t, v);
    }
    if (plate) for (const x of [-8, 8]) for (const z of [-5, 5]) b = Math.min(b, x * up[0] - cy * up[1] + z * up[2]); // the plate may leave by the sides, never under the sentence
    const px = Math.min(rect.w * bleed / (r - l), rect.h / (t - b));
    return { az, el, P: px, c: new T.Vector3(0, cy, 0), ox: rect.x + rect.w / 2 - px * (l + r) / 2, oy: rect.y + rect.h / 2 + px * (b + t) / 2, reach: 6.9 + (boxes[0][3] - boxes[0][2]) * 0.3 };
  }
  const between = (a, b, k) => ({
    az: lerp(a.az, b.az, k), el: lerp(a.el, b.el, k), P: Math.exp(lerp(Math.log(a.P), Math.log(b.P), k)), c: a.c.clone().lerp(b.c, k), ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k),
    floor: lerp(a.floor, b.floor, k), reach: lerp(a.reach, b.reach, k),
  });

  /** Where the far edge of what stands on the ground is, in px of the screen. */
  const backOf = (c) => c.oy - c.P * (5 * Math.cos(c.az) * Math.sin(c.el) - c.c.y * Math.cos(c.el));

  // ---- layout --------------------------------------------------------------------------------------------------------

  const BLOCK = [[-8, 8, 0, PILE + TROPHY, -5, 5]];
  const VIEW = [null, [-17, 22, -20, 24], [20, 38, 24, 42], [-13, 20, -16, 24]];
  function resize() {
    drawn = null;
    W = root.clientWidth; VH = reduced.matches ? innerHeight : $('#scenes').clientHeight || innerHeight; H = reduced.matches ? VH : $('#stage').clientHeight || VH;
    dpr = Math.min(2, devicePixelRatio || 1); tall = W / VH < 0.9; P = Math.max(W / 36, 22);
    gl.setPixelRatio(dpr); gl.setSize(W, H, false);
    places = layout(W, VH, dpr, SCENES, (n) => objects[n].least);
    project = { az: 0, el: EL * DEG, P, c: V(), ox: W / 2, oy: VH / 2, floor: 0, reach: 40 };
    const at = (sx, sy) => new T.Vector3((sx - W / 2) / P, 0, 0).addScaledVector(UP, (VH / 2 - sy) / P);
    SCENES.forEach((s, i) => {
      const pl = places[i]; s.el.classList.toggle('over', !!pl.over); s.el.classList.toggle('split', !!pl.split);
      if (pl.room) {
        const { x, y, k } = pl.room, R = new T.Vector3(0, 3.6, 0);
        // Exactly on the pixels of the screen, so that the drawing is as sharp as it was painted.
        const sx = Math.round((x - 240 * k) * dpr) / dpr + 240 * k, sy = Math.round((y - 180 * k) * dpr) / dpr + 180 * k;
        cams[i] = { az: 0, el: EL * DEG, P: k / Q0, c: R, ox: sx, oy: sy, floor: -4.6, reach: 40 }; // under its lowest corner: higher, its shadow would tint the drawing
        s.obj = new T.Matrix4().makeTranslation(R.x, R.y, R.z).scale(new T.Vector3(Q0, Q0, Q0));
        s.back = sy + (i ? 125 : 105) * k; // it stands well inside the earth, and the mountains are seen beside it
      } else if (s.name === 'ask') {
        cams[i] = Object.assign(frameFor(-10, 30, BLOCK, pl.show), { floor: 0, reach: 40 }); s.back = backOf(cams[i]);
      } else if (s.level) {
        const b = layers[s.level].box, [az, el, paz, pel] = VIEW[s.level];
        cams[i] = Object.assign(frameFor(tall ? paz : az, tall ? pel : el, [[b[0], b[1], b[2] + 0.6, b[3] + 0.6, b[4], b[5]]], pl.show, 1, tall), { floor: 0 }); s.back = backOf(cams[i]);
      } else {
        cams[i] = project; stackOf(s, pl, at);
        if (s.dark) s.parts = [[s.big, (pl.small.bottom - pl.small.cap / 2) / H], ...[...s.strip.children].map((e) => [e, (s.strip.offsetTop + e.offsetTop + e.offsetHeight / 2) / H])];
        s.due = pl.screen; s.scr.ready(s.due.tight);
      }
    });
    ground.resize({ W, H, VH, dpr, places, scenes: SCENES });
  }

  /** The slab of a project: how it lies under its object, and how it stands as a screen. */
  const TH = 0.5, meshes = new Map();
  function stackOf(s, pl, at) {
    const { show, screen: g } = pl, o = objects[s.name], isCata = s.name === 'trophy', edge = Math.min(0.3, 8 / P + 0.1);
    s.cell = g.px / P; s.w = g.w / P + edge * 2; s.d = g.h / P + edge * 2; s.face = TH + s.cell * 0.9;
    s.wall = at(g.x + g.w / 2, g.y + g.h / 2); s.at = [g.x, g.y];
    const thick = isCata ? PILE : TH * 4;
    let sig = Math.min(show.w * 0.94 / (s.w * P), show.h * (tall ? 0.4 : 0.31) / (s.d * P * 0.5), 1);
    if (isCata) sig = 16 / s.w;
    const deep = isCata ? 10 : s.d * sig, wide = s.w * sig, cy = show.y + show.h - deep * 0.25 * P - 6;
    s.base = at(show.x + show.w / 2, cy); s.back = cy - deep * 0.25 * P; s.sig = sig; s.lie = new T.Vector3(sig, 1, isCata ? 10 / s.d : sig); s.thick = thick;
    const room = (cy - thick * UP.y * P - show.y) * 0.92 - (s.name === 'pennant' ? 2.2 * P : 0);
    s.q = isCata ? TROPHY / o.h : Math.min(room / ((o.h * UP.y + o.d * 0.25) * P), wide * 1.02 / o.w, deep * 2 / Math.max(o.d, 1));
    // slabs: lid, board (the screen), two more behind
    meshes.get(s)?.forEach((m) => { scene.remove(m); m.geometry.dispose(); });
    const colours = isCata ? [null, '#E0DEF4'] : s.bands, list = colours.map((c) => { if (!c) return null; const m = mesh(slab(s.w, s.d, TH, Math.min(0.7, s.d * 0.08), 0.09), mat(c)); m.matrixAutoUpdate = false; m.visible = false; scene.add(m); return m; });
    meshes.set(s, list.filter(Boolean)); s.slabs = list;
  }

  /** Gives every cube its cell: the frame, or a piece of the interface. It is due after every layout, and done when its scene is drawn or while nothing moves. */
  function screenOf(s) {
    const { scr, due: { x, px, cols, rows, wins, tight } } = s, o = objects[s.name], cells = [], seen = new Set();
    scr.box.classList.add('on'); scr.box.style.transform = 'none'; scr.box.style.clipPath = 'none'; scr.measure(tight, x);
    for (const w of wins) for (let r = 0; r < w.h; r++) for (let c = 0; c < w.w; c++) {
      const id = (w.r + r) * 4096 + w.c + c; if (seen.has(id)) continue; seen.add(id);
      cells.push([w.c + c, w.r + r, r <= (w.bar ?? 0) || r >= w.h - 1 || !c || c === w.w - 1]);
    }
    cells.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const { least, most } = o, frame = rgb(s.frame).map((v) => v * 255), cellAt = (i) => (i < least ? Math.floor(i * cells.length / least) : i % cells.length);
    const [from, to] = [0, 1].map((a) => {
      scr.play(a);
      const colours = mosaic(scr.box, cells, px), all = new Uint8Array(most * 4);
      cells.forEach(([c, r, edge], i) => { if (edge) { const f = ((c * 7 + r * 13) % 5 - 2) * 0.022; colours[i] = frame.map((v) => clamp(v + (s.frame[1] < '5' ? 40 : 200) * f + (s.frame[1] < '5' ? 6 : 0), 0, 255)); } });
      for (let i = 0; i < most; i++) all.set([...colours[cellAt(i)], 255], i * 4);
      return all;
    });
    const place = new Float32Array(most * 4), u = px / P;
    for (let i = 0; i < most; i++) {
      const [c, r] = cells[cellAt(i)];
      place.set([(c + 0.5 - cols / 2) * u, (rows / 2 - r - 0.5) * u, Math.min(1, (c / cols + r / rows) * 0.42 + ((i * 7919) % 97) / 97 * 0.16), 1], i * 4);
    }
    o.screen(place, from, to); o.u.uCell.value = u;
    scr.at = scr.cut = scr.css = s.due = null; scr.on = true;
  }

  // ---- the receipt: one sheet, from the phone to the payments list ------------------------------------------------------

  const FLAT = -Math.PI / 2, E = new T.Euler(), Qt = new T.Quaternion(), tv = V(), spot = () => ({ p: V(), q: new T.Quaternion() }), sheet = spot(), start = spot(), A1 = spot(), B1 = spot();
  function put(o, parent, x, y, z, rx, ry, rz) {
    o.p.set(x, y, z); o.q.setFromEuler(E.set(rx, ry, rz)); parent.updateWorldMatrix(true, false); o.p.applyMatrix4(parent.matrixWorld); o.q.premultiply(parent.getWorldQuaternion(Qt));
  }
  /** Where the sheet is on scene n once its action has gone `a`; returns its size. */
  function sheetOn(o, n, a, ys, view) {
    const f = layers[SCENES[n].level || 0];
    if (n < 2) { put(o, cata, 0, ys[1] + PLATE, 0, FLAT, 0, 0); return 1; } // shut in, under the lid
    if (n === 2) {
      const go = ease(part(a, 0.12, 0.62)); put(A1, f.up, -5.9, 6.2, 3.2, 0, view, 0.12); put(B1, f.spot, 0, 0, 0.3 * (1 - part(a, 0.62, 0.7)), 0, 0, 0);
      o.p.lerpVectors(A1.p, B1.p, go); o.p.z += Math.sin(Math.PI * go) * 1.6; o.q.slerpQuaternions(A1.q, B1.q, go); return lerp(1.18, 0.98, go);
    }
    if (n === 3) { put(o, f.up, -0.15, f.top + 0.03, 0.3, FLAT, 0, 0); return 1; }
    if (n === 4) { put(o, f.up, -5.5, 2.75, 2.6, -0.12, 0.12, 0.06); return 1; }
    put(o, cata, 4.9, PILE + 0.12, 2.4, FLAT, 0, -0.22); return 0.95; // on the closed lid, with its green check
  }

  // ---- pose ----------------------------------------------------------------------------------------------------------

  const pop = (v) => { v = clamp(v) - 1; return 1 + 2.2 * v ** 3 + 1.2 * v ** 2; };
  const giving = (k) => (k > 0 && k < 1 ? Math.sin(k * Math.PI * 3) * (1 - k) ** 2 : 0); // what a blow leaves in what receives it
  const M = () => new T.Matrix4(), m1 = M(), m2 = M(), exit = M(), qa = new T.Quaternion(), qb = new T.Quaternion(), va = V(), vb = V(), vc = V();
  const actOf = (i, p) => { const s = SCENES[i]; return s.level ? clamp((p - s.start - s.enter + 0.1) / 0.38) : 0; };
  /** Heights of the floors at the rest of scene i. */
  const heights = (i, j) => (SCENES[i].level ? (SCENES[i].level - j) * FAR * (tall ? 1.6 : 1) : CLOSED[j]);

  function tower(i, t, p, view) {
    const on = i >= 1 && (i <= CATA || (i === CATA + 1 && t < 0.42)); cata.visible = on; paper.g.visible = false; if (!on) return null;
    const slam = i === CATA, ys = [], e = ease(t);
    let rise = 0, blow = 0;
    if (i === 1) { rise = -34 * (1 - out(part(t, 0.52, 0.8))); blow = giving(part(t, LANDS, 1)); } // the pile is there before the trophy comes down on it
    if (slam) blow = giving(part(t, 0.8, 1)) * 0.9;
    cata.position.copy(i < CATA ? va.set(0, 0, 0) : slam ? va.copy(SCENES[CATA].base).multiplyScalar(e) : SCENES[CATA].base); cata.position.y += rise;
    layers.forEach((l, j) => {
      let y;
      if (i === 1 || i > CATA) y = CLOSED[j];
      else {
        let q = e; if (slam) q = part(t, 0.12 + (FLOORS - 1 - j) * 0.12, 0.48 + (FLOORS - 1 - j) * 0.12) ** 2.4;
        y = lerp(heights(i - 1, j), heights(i, j), q);
        if (i > 2 && i < CATA && j === i - 1) y += (tall ? 18 : 10) * Math.sin(Math.PI * part(t, 0.04, 0.7)); // the next one comes up to meet the one that leaves
      }
      ys.push(y); l.g.position.set(0, y, 0); l.g.rotation.set(0, 0, 0); l.g.scale.set(1, 1, 1); l.g.matrixAutoUpdate = true;
      l.g.visible = i < 2 || i >= CATA || Math.abs(y) < 60;
      if (!j || !l.g.visible) return;
      // What stands on a floor fills the room it has under the next one, and is pressed flat when that one lands.
      const room = clamp((ys[j - 1] - y - l.h - 0.15) / l.tall, 0.015), wide = Math.max(0.62, room);
      l.up.visible = room > 0.016; l.up.scale.set(wide, room, wide); if (l.up.visible) l.pose(actOf(j + 1, p));
    });
    cata.scale.set(1 + blow * 0.055, 1 - blow * 0.16, 1 + blow * 0.055);
    cata.updateMatrixWorld(true);

    // The receipt leaves each floor by the front edge and enters the next one the same way.
    const shown = i > 1 && i <= CATA; paper.g.visible = shown;
    if (shown) {
      let size;
      if (t < 1) {
        const s0 = sheetOn(start, i - 1, actOf(i - 1, p), ys, view), s1 = sheetOn(sheet, i, actOf(i, p), ys, view), u = ease(slam ? part(t, 0.02, 0.97) : part(t, i === 2 ? 0.2 : 0.06, 0.94)), v = 1 - u, n = i - 1;
        if (slam) { tv.addVectors(start.p, sheet.p).multiplyScalar(0.5); tv.x += 10; tv.y += 22; tv.z += 6; sheet.p.multiplyScalar(u * u).addScaledVector(tv, 2 * u * v).addScaledVector(start.p, v * v); }
        else { // up a little, out over the front edge, down, and in again: it never cuts through the furniture
          const z1 = sheet.p.z, y1 = sheet.p.y; sheet.p.x = lerp(start.p.x, sheet.p.x, u);
          sheet.p.y = lerp(start.p.y, y1, ease(part(u, 0.2, 0.72))) + (n > 1 ? 2.2 * Math.sin(Math.PI * part(u, 0, 0.42)) : 0) + 2.4 * Math.sin(Math.PI * part(u, 0.6, 1));
          sheet.p.z = n > 1 ? u < 0.5 ? lerp(start.p.z, 8.5, ease(part(u, 0, 0.3))) : lerp(8.5, z1, ease(part(u, 0.7, 1))) : lerp(start.p.z, z1, u);
        }
        sheet.q.copy(start.q.slerp(sheet.q, u)).multiply(Qt.setFromEuler(E.set(Math.sin(u * Math.PI * 2) * 0.35, 0, Math.sin(u * Math.PI) * 0.25))); size = lerp(s0, s1, u);
        if (n === 2 || n === 3) sheet.p.y += 2.5 * Math.max(0, tv.set(0, 1, 0).applyQuaternion(sheet.q).y) * (n === 2 ? part(u, 0.6, 0.72) : 1 - part(u, 0.28, 0.45)); // clear of the desk while it stands up or lies down
      } else size = sheetOn(sheet, i, actOf(i, p), ys, view);
      paper.g.position.copy(sheet.p); paper.g.quaternion.copy(sheet.q); paper.g.scale.setScalar(size);
      paper.set(pop(part(actOf(3, p), 0.485, 0.52)) * (actOf(3, p) > 0.485), part(actOf(4, p), 0.02, 0.2));
    }
    return { ys, blow };
  }

  /** How far up a screen has gone, in units of the world, when it leaves: a small dip and away. */
  const climb = (away) => H / P * 1.15 * away * away * (1.6 - 0.6 * away) - Math.sin(Math.min(1, away * 3) * Math.PI) * 0.25;
  /** A project on stage: its slab with the object on it, opening, and standing as a screen. Returns the matrix of its face. */
  function stand(i, b, away, inn, life) {
    const s = SCENES[i], o = objects[s.name], isCata = i === CATA, far = H / P;
    // It comes in with a jump and lands with all its weight; it goes out in one piece.
    exit.identity(); let blow = 0;
    if (away > 0) {
      const e = away * away * (1.6 - 0.6 * away), dir = SCENES[i + 1].side ? va.set(-W / P * 1.12 * e, 0, 0).addScaledVector(UP, Math.sin(away * Math.PI) * -0.6) : va.copy(UP).multiplyScalar(climb(away));
      exit.makeTranslation(dir).multiply(m1.makeTranslation(s.wall)).multiply(m1.makeRotationFromQuaternion(qa.setFromAxisAngle(SCENES[i + 1].side ? Y1 : X1, SCENES[i + 1].side ? 0.55 * e : -0.7 * e))).multiply(m1.makeTranslation(vb.copy(s.wall).negate()));
    } else if (inn < 1) {
      const u = part(inn, 0.14, 0.7), v = 1 - u;
      va.copy(UP).multiplyScalar(far * (s.side ? 1.5 * u * v : 2.1 * u * v - 1.05 * v)); if (s.side) va.x += W / P * 0.95 * v;
      exit.makeTranslation(va).multiply(m1.makeTranslation(s.base)).multiply(m1.makeRotationFromQuaternion(qa.setFromAxisAngle(Y1, (s.side ? -1.5 : 1.9) * v * v))).multiply(m1.makeTranslation(vb.copy(s.base).negate()));
      blow = giving(part(inn, 0.7, 1));
    }
    const phase = (q) => ({ spread: ease(isCata ? part(q, 0.12, 0.3) : part(q, 0, 0.26)), turnt: ease(part(q, 0.24, 0.8)), press: part(q, 0.82, 0.93) ** 2.4, jolt: giving(part(q, 0.93, 1)) * 0.35 }), now = phase(b);
    const back = isCata ? FLOORS : 2, gap = isCata ? 0.5 : 0.95, lift = now.spread * gap, squash = 1 - blow * 0.2;
    // From the slab on the ground (0) to the wall (1): `lay` is its height on the pile, `slot` its place behind the screen.
    const pose = (lay, slot, w0, d0, out_, { turnt, press, jolt } = now) => {
      vc.copy(s.base); vc.y += lay * squash; va.copy(s.wall).addScaledVector(LOOK, -s.face - slot * (TH + 1.3 * (1 - press)) + jolt).addScaledVector(X1, slot * 0.17 * (1 + 2 * (1 - press))).addScaledVector(UP, -slot * 0.2 * (1 + 2.5 * (1 - press)));
      vb.lerpVectors(vc, va, turnt); vb.addScaledVector(UP, Math.sin(Math.PI * turnt) * 0.8);
      qa.slerpQuaternions(NOQ, QF, turnt); const wide = w0 ? s.w * s.sig / w0 : s.lie.x, deep = d0 ? s.d * s.lie.z / d0 : s.lie.z, grow = blow * 0.05;
      va.set(lerp(wide + grow, w0 ? s.w / w0 : 1, turnt), lerp(squash, 1, turnt), lerp(deep + grow, d0 ? s.d / d0 : 1, turnt));
      return out_.compose(vb, qa, va).premultiply(exit);
    };
    const [lid, board, ...rest] = s.slabs, top = isCata ? CLOSED[0] : TH * 3;
    board.visible = !isCata || b > 0; pose(isCata ? CLOSED[0] + 0.02 + lift * FLOORS : TH * 2 + lift * 2, 0, 0, 0, board.matrix);
    rest.forEach((m, j) => { m.visible = true; pose(TH * (1 - j) + lift * (1 - j), j + 1, 0, 0, m.matrix); });
    if (isCata) for (let j = 1; j <= FLOORS; j++) { const g = layers[j].g; layers[j].up.visible = false; g.matrixAutoUpdate = b <= 0 && !away; if (b > 0 || away) { pose(CLOSED[j] + lift * (FLOORS - j), j, 16, 10, m1); g.matrix.copy(cata.matrixWorld).invert().multiply(m1); g.matrixWorldNeedsUpdate = true; } }
    // The lid leaves the pile sideways with the object, turns over in the air and goes back in behind the screen.
    const L = isCata ? layers[0].g : lid, w0 = isCata ? 16 : 0, d0 = isCata ? 10 : 0;
    const lidAt = (q, out_) => {
      const k = phase(q), over = ease(part(q, 0.26, 0.86)), c = Math.sin(Math.PI * over) ** 0.85; pose(top + k.spread * gap * (back + 1.3), back + 1, w0, d0, out_, k);
      return out_.premultiply(m1.makeTranslation(va.copy(X1).multiplyScalar((s.flip ?? 1) * c * (W / P * 0.36 + s.w * 0.5)).addScaledVector(LOOK, c * (over < 0.5 ? 5 : -5)))).multiply(m1.makeRotationZ(-2 * Math.PI * ease(part(over, 0.12, 0.88))));
    };
    lidAt(b, m2);
    if (isCata) { L.matrixAutoUpdate = b <= 0 && !away; if (b > 0 || away) { L.matrix.copy(cata.matrixWorld).invert().multiply(m2); L.matrixWorldNeedsUpdate = true; } else m2.copy(L.matrixWorld); } else { L.visible = true; L.matrix.copy(m2); }

    // The object on the lid, and its cubes on their way to the screen.
    const fly = part(b, 0.1, 0.8), hop = blow * 1.1 + (inn < 1 && inn > 0.7 ? Math.sin(part(inn, 0.7, 0.88) * Math.PI) * 0.6 : 0);
    o.mesh.visible = true; o.u.uBaked.value = 0; o.u.uRelief.value = 1;
    va.set(0, isCata ? PLATE : TH, 0).applyMatrix4(fly > 0.5 ? lidAt(0.45, m2) : m2); // half way, its last cubes leave: from there on it stays where it was
    va.y += Math.max(0, hop);
    s.turned = life + (inn < 1 ? (s.side ? -1.5 : 1.9) * (1 - part(inn, 0.14, 0.7)) ** 2 : 0); qa.setFromAxisAngle(Y1, s.turned); vb.set(s.q * (1 + blow * 0.06), s.q * (1 - blow * 0.14), s.q * (1 + blow * 0.06));
    if (!isCata || b > 0 || away) o.u.uObj.value.compose(va, qa, vb);
    o.u.uF.value = away > 0 ? 1 : fly;
    // The face of the screen: x to the right, y up, z out of it.
    const f = o.u.uScr.value.copy(board.matrix).multiply(m1.makeTranslation(0, s.face, 0)).multiply(m1.makeRotationX(-Math.PI / 2));
    if (s.name === 'pennant') flagpole(va.setFromMatrixPosition(o.u.uObj.value), 1 - part(b, 0, 0.2), s, away);
    return f;
  }

  let pole;
  /** The pennant hangs from a pole that folds into the slab. */
  function flagpole(at, k, s, away) {
    if (!pole) { pole = new T.Group(); mesh(lathe([[0, 0], [0.9, 0], [0.9, 0.3], [0.28, 0.42], [0.28, 1]], 28), mat('#EB6F92'), 0, 0, 0, pole); pole.shaft = mesh(lathe([[0.2, 0], [0.2, 1]], 20), mat('#E0DEF4'), 0, 0.9, 0, pole); pole.ball = mesh(new T.SphereGeometry(0.42, 24, 18), mat('#F6C177', 0.5), 0, 0, 0, pole); pole.matrixAutoUpdate = false; scene.add(pole); }
    const o = objects.pennant, high = o.h * s.q + s.raise; pole.visible = k > 0.01 && !away;
    pole.shaft.scale.set(1, high * k, 1); pole.ball.position.y = 0.9 + high * k;
    pole.matrix.makeTranslation(at.x - Math.cos(s.turned) * o.w * s.q / 2, at.y, at.z + Math.sin(s.turned) * o.w * s.q / 2);
    pole.children.forEach((c) => { c.matrixWorldNeedsUpdate = true; });
  }

  /** The interface lies on the face of its slab, whatever the slab is doing. */
  const corner = V();
  function onFace(s, f, straight) {
    const { scr } = s, { w, h } = places[SCENES.indexOf(s)].screen; let css;
    if (straight) css = `translate(${s.at[0]}px,${s.at[1]}px)`;
    else {
      const px = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => { corner.set(x * w / P / 2, y * h / P / 2, 0).applyMatrix4(f).project(camera); return [(corner.x + 1) / 2 * W, (1 - corner.y) / 2 * H]; });
      const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = px, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
      const g = (sx * dy2 - dx2 * sy) / det, k = (dx1 * sy - sx * dy1) / det;
      css = `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => +v.toFixed(7)).join(',')})`;
    }
    if (scr.css !== css) scr.box.style.transform = scr.css = css;
  }
  /** Uncovers it in steps, from one corner to the other, over the cubes that are already in place. */
  function uncover(i, open) {
    const { scr } = SCENES[i], on = open > 0; if (scr.on !== on) { scr.on = on; scr.box.classList.toggle('on', on); } if (!on) return;
    const { px, cols, rows } = places[i].screen, big = Math.max(1, Math.round(cols / 26)), edge = Math.round(open * (cols + rows + big * 2) / big) * big;
    let cut = 'none';
    if (open < 1) { const at = []; for (let r = 0; r < rows + big; r += big) { const x = Math.max(0, edge - r - big) * px; at.push(`${x}px ${r * px}px`, `${x}px ${(r + big) * px}px`); } cut = `polygon(0 0,${at.join(',')},0 ${(rows + big) * px}px)`; }
    if (scr.cut !== cut) scr.box.style.clipPath = scr.cut = cut;
  }

  function aim(c) {
    const dist = VH / (2 * c.P * Math.tan(camera.fov * DEG / 2)); va.set(Math.sin(c.az) * Math.cos(c.el), Math.sin(c.el), Math.cos(c.az) * Math.cos(c.el));
    camera.position.copy(c.c).addScaledVector(va, dist); camera.lookAt(c.c); camera.near = Math.max(4, dist - 110); camera.far = dist + 170; camera.aspect = W / VH;
    camera.setViewOffset(W, VH, W / 2 - c.ox, VH / 2 - c.oy, W, H); camera.updateMatrixWorld();
    eye.uCam.value.setFromMatrix4(camera.matrixWorld); eye.uView.value.set(W / 2 / c.P, VH / 2 / c.P); eye.uDist.value = dist;
  }
  function lights(c, world) {
    const span = Math.min(36, 0.62 * Math.max(W, VH) / c.P), sc = key.shadow.camera, [x, y, z] = world.sun;
    key.color.set(world.colour); key.intensity = world.power; hemi.color.set(world.sky); hemi.groundColor.set(world.bounce).lerp(WHITE, 0.12);
    key.shadow.radius = clamp(80 / span, 1.6, 5); key.target.position.copy(c.c); key.position.copy(c.c).addScaledVector(va.set(x, y, z), c.reach); // a near sun leaves the floors that wait off screen without a shadow
    sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.near = 0.5; sc.far = 130; sc.updateProjectionMatrix();
    floor.position.set(0, c.floor - 0.01, 0); floor.material.color.set(world.soil);
    // The earth ends at a line of the screen, and the shadows with it.
    va.set(0, 1 - world.horizon / H * 2, 0.5).unproject(camera).sub(camera.position); vb.copy(camera.position).addScaledVector(va, (floor.position.y - camera.position.y) / Math.min(-1e-6, va.y));
    floor.rotation.y = c.az; floor.position.set(vb.x + Math.sin(c.az) * 200, floor.position.y, vb.z + Math.cos(c.az) * 200);
    floor.material.opacity = world.shade * (c.shade ?? 1);
  }

  // ---- the room, piece by piece ------------------------------------------------------------------------------------------

  const LANDS = 0.84, GONE = 0.72, BACK = 0.59, LEAVE = 0.25, FALL = 0.2;
  /** In the order they leave: when, and where to (right, up, in parts of the window) on wide and on tall screens. */
  const EXITS = [
    ['table', 0, [-0.12, 1], [1, 0]], ['chair', 0.06, [-0.1, 1], [-1, 0]], ['wave', 0.12, [-0.1, 1], [-1, 0]], ['cheer', 0.12, [-0.1, 1], [-1, 0]], ['backpack', 0.12, [0, 1], [-1, 0]],
    ['rug', 0.18, [0, 1], [-1, 0]], ['desk', 0.24, [0.35, 1], [1, 0]], ['shelf', 0.29, [0.02, 1], [-1, 0]], ['right', 0.35, [0.7, 0.35], [1, -0.2]], ['left', 0.39, [0.04, 1], [-1, -0.2]], ['floor', 0.42, [-0.35, -1], [0, -1]], ['plinth', 0.42, [-0.35, -1], [0, -1]],
  ];
  /** Each piece presses down, and goes; coming back, it falls and gives under its weight. */
  function arrange(i, t, s, intro) {
    const back = i === LAST ? part(t, BACK, 0.98) : intro, solid = i === 1 ? ease(part(t, 0, 0.07)) : 1 - ease(part(back, 0.95, 1)), far = [W / cams[0].P / Q0, H / cams[0].P / Q0];
    room.relief(solid && Math.max(0.03, solid));
    for (const n of NAMES) room.by[n].visible = false;
    for (const [n, at, wide, high] of EXITS) {
      const m = room.by[n]; if (n === (i === LAST ? 'wave' : 'cheer')) continue;
      let away, press;
      if (i === 1) { const k = part(t, at, at + LEAVE); press = Math.sin(Math.PI * part(k, 0, 0.3)) * 0.06; away = part(k, 0.14, 1) ** 2; }
      else { const from = (0.42 - at) / 0.42 * (1 - FALL - 0.12), k = part(back, from, from + FALL + 0.12); away = 1 - part(k, 0, 0.6) ** 1.8; press = giving(part(k, 0.6, 1)) * 0.09; }
      if (away >= 1) continue;
      const [x, y] = tall ? high : wide; m.visible = true;
      va.set(x * far[0] * away * 1.1, y * far[1] * away * 1.25, 0); vb.copy(m.foot);
      m.matrix.copy(s.obj).multiply(m1.makeTranslation(va.x + vb.x, va.y + vb.y, vb.z)).multiply(m1.makeScale(1 + press * 0.5, 1 - press, 1 + press * 0.5)).multiply(m1.makeTranslation(-vb.x, -vb.y, -vb.z));
    }
    if (i === LAST) { const m = room.by.trophy, k = part(back, 0.86, 1), away = 1 - part(k, 0, 0.6) ** 1.8, press = giving(part(k, 0.6, 1)) * 0.12; if (away < 1) { m.visible = true; vb.copy(m.foot); m.matrix.copy(s.obj).multiply(m1.makeTranslation(vb.x, vb.y + away * far[1] * 1.1, vb.z)).multiply(m1.makeScale(1 + press * 0.5, 1 - press, 1 + press * 0.5)).multiply(m1.makeTranslation(-vb.x, -vb.y, -vb.z)); } }
  }

  /** What each object does while it stands there. */
  function alive(name, life, landed) {
    const o = objects[name];
    if (name === 'trophy') { const t = landed * 2, n = Math.floor(t), f = t - n; o.u.uBall.value = t >= 2 ? 0 : [24, 8][n] * 4 * f * (1 - f); } // the ball jumps when the cup lands
    if (name === 'pennant') o.u.uWave.value.set(2.6, life * 9);
    if (name === 'cake') { const t = Math.round(part(life, 0.35, 0.95) * 40) / 40; picture(o, t, () => { actors.flavour(t); return actors.objects.cake; }); }
    if (name === 'painting') { const time = Math.round(life * 40) / 5; picture(o, time, () => { actors.paint(time); return actors.objects.painting; }); }
    if (name === 'jarvis') { const f = Math.floor(life * 26) % actors.robot.length; picture(o, f, () => actors.robot[f]); }
    if (name === 'cat') { const f = life < 0.45 ? 'breath0' : life < 0.6 ? 'ear' : 'awake'; picture(o, f, () => actors.cat[f]); }
  }

  /** How much of the night has come and gone; on some grounds it stays. */
  const nightOf = (s, a) => { const [come, gone] = s.scr.night(a); return [come, s.dark.stays ? 0 : gone]; };

  /** `seen` is false for a pose that is drawn over before the visitor sees it: the browser keeps its colour. */
  function frame(p, intro = 1, seen = true) {
    const i = sceneAt(p), s = SCENES[i], prev = SCENES[i - 1], t = i ? clamp((p - s.start) / s.enter) : 1, h = p - s.start - s.enter;
    for (const x of [prev, s]) if (x?.due) screenOf(x);
    const b = s.build ? part(h, s.show, s.show + s.build) : 0, a = s.act && s.scr ? part(h, s.show + s.build, s.show + s.build + s.act) : 0, last = i === LAST;

    // Camera: from the view of the scene before to the view of this one.
    let c;
    if (i === 1) c = between(cams[0], cams[1], ease(part(t, 0.14, 0.86)));
    else c = i ? between(cams[i - 1], cams[i], last ? ease(part(t, 0.24, 0.46)) : ease(t)) : cams[0];
    if (i === 0) c = { ...c }; else c.shade = (i > 1 && i < CATA) || (i === CATA && t < 0.6) ? 1 - 0.75 * Math.sin(Math.PI * t) : 1;
    const foot = (x, k) => lerp(x.base.y, x.wall.y - x.d / 2 * UP.y - 0.35, ease(k));
    if (i === CATA) c.floor = t < 1 ? lerp(cams[i - 1].floor, s.base.y, ease(t)) : foot(s, part(b, 0.2, 0.8));
    if (i > CATA && !last) c.floor = t < 0.3 ? foot(prev, 1) : t < 1 ? s.base.y : foot(s, part(b, 0.2, 0.8));
    if (last && t < 0.3) c.floor = foot(prev, 1);
    aim(c);

    // Ground.
    const w = i === 1 ? ease(part(t, 0.26, 0.68)) : last ? ease(part(t, 0.12, 0.42)) : ease(part(t, i > CATA ? 0.12 : 0.2, i > CATA ? 0.6 : 0.72));
    const night = s.dark ? nightOf(s, a) : [0, 0], front = night[0] > 0 ? ease(night[1] > 0 ? night[1] : night[0]) : i ? w : 1;
    const world = ground.draw({ front, i, t, h: Math.max(0, h), b, night: night[0] });
    lights(c, world);

    // The room: whole, being taken apart, or put together again.
    room.group.visible = i === 0 || (i === 1 && t < GONE) || (last && t > BACK); if (room.group.visible) arrange(i, t, last ? s : SCENES[0], intro);

    // The objects and their slabs.
    for (const n in frames0) { objects[n].mesh.visible = false; objects[n].u.uF.value = 0; }
    for (const [, l] of meshes) l.forEach((m) => { m.visible = false; }); if (pole) pole.visible = false;
    const tw = tower(i, t, p, c.az), faces = [];
    if (tw && i < CATA + 1 || (i === 0)) trophy(i, t, tw, c, intro);
    if (i > CATA && t < 0.42) { const q = i - 1; if (q >= CATA) { const f = stand(q, 1, Math.max(1e-6, part(t, 0, 0.42)), 1, 0); objects[SCENES[q].name].u.uTint.value = 1; faces.push([q, f, false]); } }
    if (i >= CATA && !last && (i === CATA ? t >= 1 : t > 0.14)) {
      const life = part(t, 0.7, 1) * 0.2 + part(h, 0, s.show + s.build * 0.3) * 0.8, yaw = lerp(s.yaw[0], s.yaw[1], ease(life));
      alive(s.name, life, 1); s.raise = 2.2;
      const f = stand(i, b, 0, i === CATA ? 1 : t, yaw); objects[s.name].u.uTint.value = a > 0.5 ? 1 : 0;
      if (s.name === 'pennant') objects.pennant.u.uObj.value.premultiply(m1.makeTranslation(0, s.raise, 0));
      faces.push([i, f, b >= 1]);
    }
    // The receipt goes into the list with the cubes.
    if (i === CATA && b > 0) {
      const k = ease(part(b, 0.03, 0.72)); paper.g.visible = k < 0.98;
      va.copy(s.wall).addScaledVector(UP, s.d * 0.02).addScaledVector(LOOK, 1.5); paper.g.position.lerp(va, k).addScaledVector(LOOK, Math.sin(k * Math.PI) * 9); paper.g.quaternion.slerp(qb.setFromAxisAngle(X1, -EL * DEG), k); paper.g.scale.multiplyScalar(Math.max(0.02, (1 + Math.sin(k * Math.PI) * 0.5) * (1 - part(b, 0.62, 0.74))));
    }
    for (const [n, f, straight] of faces) onFace(SCENES[n], f, straight);
    // While a screen works nothing else moves: the picture that is there still holds, unless the light has changed.
    const same = i >= CATA && !last && t >= 1 && b >= 1 ? `${i} ${a > 0.5} ${world.id}` : null;
    if (!same || same !== drawn) { ground.paint(gl); gl.render(scene, camera); } drawn = same;

    // Words: the old one leaves, the ground changes, the new one comes in.
    SCENES.forEach((x, n) => {
      const place = places[n]; let far = 1, low = 1, low2 = 1, k = 1, m = 0;
      if (n === i) {
        const slow = i === CATA ? [0.55, 0.95] : i === 1 ? [0.7, 0.94] : last ? [0.34, 0.48] : s.level ? [0.68, 0.96] : s.side ? [0.68, 0.94] : [0.52, 0.8];
        far = i ? 1 - out(part(t, ...slow)) : 0; low = i ? 1 - out(part(t, last ? 0.86 : 0.78, 1)) : 0;
        k = x.level ? ease(part(t, 0.7, 1)) : i === 1 ? lerp(0.12, 1, ease(part(t, 0.82, 1))) : x.scr ? lerp(0.05, 1, ease(part(b, 0, 0.26))) : 1;
        if (i === CATA) k = 1;
        if (x.scr) { m = part(b, i === CATA ? 0 : 0.2, i === CATA ? 0.4 : 0.6); low = Math.max(low, ease(part(b, 0.12, 0.4))); low2 = 1 - out(part(b, 0.9, 1)); }
        if (last) m = part(t, 0.52, 0.63);
        if (i === 0) { far = 0; low = 0; }
      } else if (n === i - 1) { far = part(t, 0, n ? 0.27 : 0.2) ** 1.7; m = place.small ? 1 : 0; low = x.scr ? 1 : far; low2 = far; k = lerp(1, 0.2, part(t, 0, 0.27)); if (far >= 1) { low = low2 = 1; } }
      const on = far < 1; if (x.on !== on) { x.on = on; x.el.classList.toggle('on', on); }
      if (on) {
        const L = m > 0.5 ? place.small ?? place.big : place.big, sideways = n === i ? x.side : SCENES[i]?.side && !x.flip;
        let dy = sideways || !far ? 0 : -far * (L.bottom + L.size * 0.35), dx = sideways && far ? (n === i ? 1.05 : -1.05) * far * W : 0;
        if (!n) { [dx, dy] = tall ? [0, -far * place.away] : [-far * place.away, 0]; k = 1; } // the first block goes in one piece, before the room moves over its place
        if (n === i - 1 && x.scr && !s.side) dy = Math.min(dy, -climb(part(t, 0, 0.42)) * P); // never slower than its screen, which comes up behind it
        write(x.spans, place.big, place.small, m, n === i - 1 && x.scr ? 1 : k, dx, dy);
        if (place.away) glide(x.first, n ? -low * W : dx, n ? 0 : dy); else slide(x.first, low); slide(x.strip, low2);
      }
      if (x.scr) { const f = faces.find((q) => q[0] === n); uncover(n, n === i && f ? part(b, 0.8, 0.985) : f ? 1 : 0); if (x.scr.on) { const v = n === i ? a : 1; if (x.scr.at !== v) { x.scr.at = v; x.scr.play(v); } } }
    });
    // At night each line takes the colour of the night when the edge of the ground goes past it.
    for (const x of [s, prev]) if (x?.dark) for (const [el, y] of x.parts) { const [come, gone] = x === s ? night : nightOf(x, 1), n = ease(come) > y && ease(gone) < 1 - y; if (el._night !== n) { el._night = n; for (const k of ['ink', 'paper', 'ground']) el.style.setProperty('--' + k, (n ? x.dark : x)[k]); } }
    const skin = w > 0.5 || !i ? s : prev; if (seen && document.body.skin !== skin) { document.body.skin = skin; root.style.background = skin.ground; $('meta[name=theme-color]').content = skin.ground; }
  }
  const frames0 = { trophy: 1, cake: 1, pennant: 1, painting: 1, jarvis: 1, cat: 1 };
  const glide = (el, x, y) => { const css = x || y ? `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` : 'none'; if (el._css !== css) el.style.transform = el._css = css; };
  const slide = (el, k) => { if (!el || el._k === k) return; el._k = k; el.style.transform = k ? `translateY(calc(${(k * 100).toFixed(1)}% + ${(k * 60).toFixed(1)}px))` : 'none'; el.style.opacity = k < 1 ? '' : '0'; el.style.pointerEvents = k < 1 ? '' : 'none'; }; // not `visibility`: Tab must reach the links of every scene

  /** The trophy: in its place in the room, over the visitor, and down on its plinth, which is what opens. */
  function trophy(i, t, tw, c, intro) {
    const o = objects.trophy, q1 = TROPHY / o.h; o.mesh.visible = i <= CATA && (i < 2 || Math.abs(tw.ys[0]) < 60 || i === CATA); if (!o.mesh.visible) return;
    va.fromArray(o.pivot).applyMatrix4(SCENES[0].obj);
    if (i === 0) {
      const inn = 1 - part(intro, 0.55, 0.9) ** 2; m1.compose(vb.copy(va).addScaledVector(UP, inn * H / c.P), NOQ, vc.set(Q0, Q0, Q0)); o.u.uObj.value.copy(m1);
      const solid = 1 - ease(part(intro, 0.94, 1)); o.u.uRelief.value = Math.max(0.003, solid); o.u.uBaked.value = 1 - solid; o.u.uBall.value = 0; o.mesh.receiveShadow = true; return;
    }
    let go = 1;
    if (i === 1) { // one move: up from its plinth at once, over, and down with all its weight on the pile
      go = part(t, 0, LANDS); const solid = ease(part(t, 0, 0.09)); o.u.uRelief.value = Math.max(0.003, solid); o.u.uBaked.value = 1 - ease(part(t, 0, 0.14)); alive('trophy', 0, part(t, LANDS, 1));
    } else { o.u.uRelief.value = 1; o.u.uBaked.value = 0; o.u.uBall.value = i === CATA ? Math.max(0, giving(part(t, 0.8, 1))) * 24 : 0; }
    vb.set(0, tw.ys[0] + PLATE, 0).applyMatrix4(cata.matrixWorld); if (i === 1) vb.y = PILE;
    const over = 4 * go * (1 - go); go = lerp(go, ease(go), 0.6);
    va.lerp(vb, go).addScaledVector(UP, over * 5.5).addScaledVector(LOOK, over * 8);
    const k = Math.exp(lerp(Math.log(Q0), Math.log(q1), go)), sq = tw.blow;
    qa.setFromAxisAngle(Y1, c.az * 0.8 * go + (i === 1 ? Math.sin(go * Math.PI) * 0.35 : 0));
    o.u.uObj.value.compose(va, qa, vc.set(k * (1 + sq * 0.05), k * (1 - sq * 0.12), k * (1 + sq * 0.05)));
  }

  // ---- time ----------------------------------------------------------------------------------------------------------

  let pos = 0, shown = -1, intro = 0, then = 0, asked = 0, dirty = true, started = false;
  const ahead = SCENES.slice(1).flatMap((x) => [x.start + x.enter * 0.3, x.start + x.enter + x.show + x.build * 0.5]); // poses that put every scene on the graphics card
  const goal = () => Math.min(total, scrollY / VH);
  function tick(now) {
    asked = 0; const dt = Math.min(0.05, then ? (now - then) / 1000 : 0.016); then = now;
    if (intro < 1) { intro = Math.min(1, intro + dt / 1.8); dirty = true; }
    const to = goal(); pos += (to - pos) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - pos) < 0.0005) pos = to;
    // Once the first scene is there and nothing moves, the others are made ready, one step in each frame. The pose of the visitor is drawn over it before anything is seen.
    const due = SCENES.find((s) => s.due && !(s.start > ahead[0])), more = due || ahead.length > 0;
    if (more && shown >= 0 && intro >= 1 && pos === to) { if (due) screenOf(due); else frame(ahead.shift(), 1, false); drawn = null; dirty = true; }
    if (dirty || pos !== shown) { frame(pos, intro); if (shown < 0) gl.compile(scene, camera); shown = pos; dirty = false; } // the card gets the programs of the other scenes ready during the entrance
    if (!started && intro >= 1) { started = true; document.body.classList.add('ready'); }
    if ((pos !== to || intro < 1 || more) && !document.hidden) wake(); else then = 0;
  }
  /** Draws again only when something asks for it; a hidden tab gets no animation frames. */
  const wake = () => { if (!asked) asked = requestAnimationFrame(tick); };

  /** No motion: every scene is a drawing of its own, one after another. */
  function stills() {
    resize();
    SCENES.forEach((s) => {
      frame(s.still);
      let copy = $(':scope>canvas', s.el); if (!copy) { copy = document.createElement('canvas'); copy.setAttribute('aria-hidden', 'true'); s.el.prepend(copy); }
      copy.width = gl.domElement.width; copy.height = gl.domElement.height; const g = copy.getContext('2d'); g.drawImage(gl.domElement, 0, 0);
    });
    SCENES.forEach((s, n) => {
      const l = places[n]; write(s.spans, l.big, l.small, s.scr || n === LAST || n === 1 ? 1 : 0, 1, 0, 0);
      slide(s.first, s.scr ? 1 : 0); slide(s.strip, 0); if (s.scr) { uncover(n, 1); s.scr.play(1); onFace(s, null, true); }
    });
  }

  async function begin() {
    const [buffer, land] = await Promise.all([downloadRoom(), createGround(), loadFont(document.querySelectorAll('.big span')), build()]);
    if (off.signal.aborted) return;
    ground = land;
    // Only now, with nothing left to wait for: these classes hide every scene until its first frame is drawn.
    SCENES.forEach((s) => { if (!s.frame) return; s.scr = mount(s.name, s.el); s.scr.box.style.setProperty('--ring', s.ring); if (s.barink) s.scr.box.style.setProperty('--barink', s.barink); }); // their photographs and type wait until the first scene has its own
    root.classList.add('laid', reduced.matches ? 'still' : 'motion');
    furnish(buffer);
    // The interfaces bring their own type and photographs: everything is measured again when they are here.
    const late = () => Promise.all([document.fonts.ready, ...[...document.images].filter((m) => m.src).map((m) => m.decode().catch(() => {}))]);
    if (reduced.matches) { stills(); await late(); if (off.signal.aborted) return; stills(); let w = W; addEventListener('resize', () => { if (root.clientWidth !== w) { stills(); w = W; } }, { signal: off.signal }); document.body.classList.add('ready'); return; }
    const size = () => { resize(); $('#track').style.height = (total + 1) * VH + 'px'; dirty = true; wake(); };
    size(); pos = goal(); if (pos > 0.05) intro = 1; late().then(() => { if (!off.signal.aborted) size(); });
    let width = W, height = innerHeight;
    addEventListener('resize', () => { // the address bar of a phone changes only the height, a little: nothing moves for that
      if (root.clientWidth === width && Math.abs(innerHeight - height) < 120 && matchMedia('(pointer: coarse)').matches) return;
      width = root.clientWidth; height = innerHeight; size();
    }, { signal: off.signal });
    addEventListener('scroll', wake, { passive: true, signal: off.signal });
    document.addEventListener('visibilitychange', () => { then = 0; dirty = true; wake(); }, { signal: off.signal });
    // The keyboard reaches every link: its scene comes to it.
    $('#scenes').addEventListener('focusin', (e) => { const n = SCENES.findIndex((s) => s.el === e.target.closest('section')); if (n >= 0 && Math.abs(goal() - SCENES[n].still) > 0.2) scrollTo(0, SCENES[n].still * VH); }, { signal: off.signal });
  }
  reduced.addEventListener('change', () => location.reload(), { signal: off.signal });

  /** Lets go of everything, and leaves the page as it was served: a page to read. */
  function stop() {
    if (off.signal.aborted) return;
    off.abort(); cancelAnimationFrame(asked);
    for (const group of [scene, ground?.picture]) group?.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
    if (gl) { gl.dispose(); gl.forceContextLoss(); }
    $('#stage').replaceChildren();
    SCENES.forEach((s) => { s.scr?.box.remove(); $(':scope>canvas', s.el)?.remove(); });
    root.classList.remove('laid', 'motion', 'still'); document.body.classList.remove('ready', 'tall', 'low'); delete document.body.skin;
    for (const el of [root, $('#stage'), $('#track'), ...document.querySelectorAll('#scenes *')]) { el.removeAttribute('style'); for (const k of ['_css', '_k', '_night', '_size', '_wd']) delete el[k]; }
    $('meta[name=theme-color]').content = SKIN.room.ground;
  }
  begin().catch((error) => { if (off.signal.aborted) return; console.warn('Without motion:', error); stop(); });
  return stop;
}
