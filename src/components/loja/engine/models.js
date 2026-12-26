// Cata Club from the lid down: three floors, each one a thing everybody knows, plus the payment receipt that goes
// through all of them. From proposal 2; here the lid carries the trophy. Units: a floor is 16 x 10.
import * as T from 'three';
import { mat, slab, lathe, mesh, many, roundedShape } from './geo.js';

export const W = 16, D = 10, H = 0.6;
const INK = '#17181d', WHITE = '#fffdf8', YELLOW = '#ffd21a', RED = '#e2352c', BLUE = '#2a5bf0', VIOLET = '#6a45e0',
  GREEN = '#17a86b', ORANGE = '#ff8a3a', CREAM = '#fff0d8', GREY = '#3a3d48';
const c01 = v => Math.min(1, Math.max(0, v)), part = (k, a, b) => c01((k - a) / (b - a));
const ease = k => { k = c01(k); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
const lerp = (a, b, k) => a + (b - a) * k;

function plate(color, h = H) { const g = new T.Group(); mesh(slab(W, D, h, 0.9, 0.09), mat(color), 0, 0, 0, g); return g; }
// a floor: its plate and, in `up`, what stands on it
function level(color) { const g = plate(color), up = new T.Group(); up.position.y = H; g.add(up); return { g, up }; }
function painted(w, h, draw, px = 128) { // canvas texture, drawn in the units of the object
  const c = document.createElement('canvas'); c.width = w * px; c.height = h * px; const x = c.getContext('2d'); x.scale(px, px); draw(x);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const ball = (r, color, x, y, z, p) => mesh(new T.SphereGeometry(r, 28, 20), mat(color, 0.5), x, y, z, p);
const rod = (a, b, r, color, p) => { // a round bar between two points
  const A = new T.Vector3(...a), B = new T.Vector3(...b), m = mesh(new T.CapsuleGeometry(r, A.distanceTo(B), 6, 14), mat(color), 0, 0, 0, p);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m;
};

/* ---------- the lid: a plain plate, the trophy stands on it ---------- */
function lid() { const g = plate(WHITE); return { g, h: H, pose() {} }; }

/* ---------- the receipt ---------- */
export const RW = 3.3, RH = 4.9;
function sheet(w, h, cols, rows, teeth) { // paper with a torn, toothed end and a soft curl
  const g = new T.PlaneGeometry(w, h, cols, rows), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let y = p.getY(i); const c = i % (cols + 1), r = Math.floor(i / (cols + 1));
    if (teeth && c % 2) { if (r === rows) y -= 0.24; if (r === 0) y += 0.24; }
    p.setY(i, y); p.setZ(i, 0.2 * (2 * y / h) ** 2);
  }
  g.computeVertexNormals(); return g;
}
export function receipt() {
  const g = new T.Group();
  const tex = painted(RW, RH, x => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, RW, RH); x.fillStyle = INK;
    const bar = (a, b, w, h, c = INK) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, Math.min(h / 2, 0.08)); x.fill(); };
    bar(0.75, 0.42, 1.8, 0.3); bar(1.15, 0.86, 1.0, 0.13, '#a9abb4');
    for (let i = 0; i < 3; i++) { bar(0.36, 1.4 + i * 0.34, [1.35, 1.0, 1.2][i], 0.14, '#8d909b'); bar(2.4, 1.4 + i * 0.34, 0.54, 0.14, '#8d909b'); }
    for (let i = 0; i < 9; i++) bar(0.36 + i * 0.295, 2.5, 0.17, 0.06);
    x.fillStyle = INK; x.font = '900 1.25px Anybody'; x.textAlign = 'center'; x.fillText('$', 0.78, 3.82); bar(1.4, 3.05, 1.54, 0.62);
    for (let i = 0, a = 0.4; a < 2.85; i++) { const w = [0.05, 0.1, 0.05, 0.15][i % 4]; bar(a, 4.12, w, 0.42); a += w + 0.075; }
  }, 200);
  const paper = new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.16 });
  const m = new T.Mesh(sheet(RW, RH, 18, 14, true), paper); m.castShadow = m.receiveShadow = true; g.add(m);
  const mark = painted(3, 3, x => {
    x.strokeStyle = x.fillStyle = '#12a45f'; x.lineWidth = 0.2; x.beginPath(); x.arc(1.5, 1.5, 1.32, 0, 7); x.stroke(); x.beginPath(); x.arc(1.5, 1.5, 1.1, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 0.4; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(0.95, 1.55); x.lineTo(1.36, 1.98); x.lineTo(2.08, 1.08); x.stroke();
  }, 160);
  const check = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: mark, transparent: true })); check.position.set(0.25, 0.75, 0.09); check.rotation.z = 0.2; g.add(check);
  // paper clip, put on at the calendar
  const clip = new T.Group(), P = [[0.2, -0.75], [0.2, 0.2], [0, 0.42], [-0.2, 0.2], [-0.2, -0.95], [0.06, -1.2], [0.34, -0.95], [0.34, 0.25]].map(([x, y]) => new T.Vector3(x, y, 0));
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P, false, 'catmullrom', 0.4), 50, 0.06, 8), mat(RED, 0.4), 0, 0, 0, clip); clip.position.set(-1.0, 2.35, 0.3); g.add(clip);
  return { g, set(stamp, clipped) { check.visible = stamp > 0; check.scale.setScalar(0.001 + stamp); clip.visible = clipped > 0; clip.position.y = 2.35 + (1 - clipped) * 1.4; } };
}

/* ---------- 1. A phone on its stand: the receipt goes in through the screen ---------- */
function phone() {
  const { g, up } = level(BLUE), PW = 5.7, PL = 9.4, TH = 0.62, lean = 1.13;
  mesh(slab(7.4, 3.6, 0.7, 0.5, 0.14), mat(ORANGE), 0, 0, 0.7, up); mesh(slab(6.6, 0.6, 0.62, 0.24, 0.1), mat(ORANGE), 0, 0.66, 2.0, up);
  const back = mesh(slab(3.2, 0.7, 4.2, 0.3, 0.12), mat(ORANGE), 0, 0.4, -0.7, up); back.rotation.x = lean - Math.PI / 2;
  const p = new T.Group(); p.position.set(0, 0.78, 1.55); p.rotation.x = lean; up.add(p);
  const f = new T.Group(); f.position.z = -PL / 2; p.add(f); // f: x across, -z towards the top of the phone, y out of the screen
  mesh(slab(PW, PL, TH, 0.95, 0.16), mat(INK, 0.45), 0, -TH, 0, f);
  many(slab(0.16, 0.95, 0.26, 0.07, 0.04), mat(GREY), [[PW / 2, -0.44, -2.2], [-PW / 2, -0.44, -2.6], [-PW / 2, -0.44, -1.4]], f);
  const SW = PW - 0.56, SL = PL - 0.56;
  const ui = go => painted(SW, SL, x => {
    x.fillStyle = YELLOW; x.fillRect(0, 0, SW, SL); x.fillStyle = INK; x.beginPath(); x.roundRect(SW / 2 - 0.75, 0.24, 1.5, 0.4, 0.2); x.fill();
    x.strokeStyle = INK; x.lineWidth = 0.09; x.setLineDash([0.3, 0.2]); x.beginPath(); x.roundRect(0.55, 1.15, SW - 1.1, 5.45, 0.4); x.stroke(); x.setLineDash([]);
    x.fillStyle = go ? '#12a45f' : INK; x.beginPath(); x.arc(SW / 2, 7.55, 0.68, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 0.17; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(SW / 2, 7.88); x.lineTo(SW / 2, 7.24); x.moveTo(SW / 2 - 0.27, 7.5); x.lineTo(SW / 2, 7.22); x.lineTo(SW / 2 + 0.27, 7.5); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.roundRect(SW / 2 - 0.8, SL - 0.32, 1.6, 0.11, 0.05); x.fill();
  }, 110);
  const g2 = new T.ShapeGeometry(roundedShape(SW, SL, 0.7), 12), q = g2.attributes.position, uv = g2.attributes.uv;
  for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / SW + 0.5, q.getY(i) / SL + 0.5); g2.rotateX(-Math.PI / 2);
  const idle = ui(false), sent = ui(true), sm = new T.MeshBasicMaterial({ map: idle }), scr = new T.Mesh(g2, sm); scr.position.y = 0.006; f.add(scr);
  const sh = new T.Mesh(g2, new T.ShadowMaterial({ opacity: 0.25 })); sh.position.y = 0.014; sh.receiveShadow = true; f.add(sh);
  // where the receipt sits on the screen, for the traveller
  const spot = new T.Object3D(); spot.position.set(0, 0.1, -0.52); spot.rotation.x = -Math.PI / 2; f.add(spot);
  return { g, up, h: H, tall: 9.4, box: [-7, 3.8, 0, 9.4, -1, 2.4], spot, pose(a) { sm.map = a > 0.72 ? sent : idle; } };
}

/* ---------- 2. A desk, an ink pad and a rubber stamp that comes down on the receipt ---------- */
function desk() {
  const { g, up } = level(VIOLET), top = 3.3;
  mesh(slab(14, 8, 0.55, 0.45, 0.13), mat(ORANGE), 0, top - 0.55, 0, up);
  for (const s of [-1, 1]) {
    mesh(slab(3.5, 6.8, 2.75, 0.2, 0.06), mat('#e06f22'), s * 4.8, 0, 0, up);
    many(slab(3.0, 0.24, 1.06, 0.12, 0.07), mat(ORANGE), [[s * 4.8, 0.2, 3.42], [s * 4.8, 1.46, 3.42]], up);
    many(lathe([[0, 0.34], [0.2, 0.34], [0.28, 0.24], [0.28, 0.16], [0.13, 0.1], [0.13, 0]], 20).rotateX(Math.PI / 2), mat(YELLOW), [[s * 4.8, 0.74, 3.52], [s * 4.8, 2.0, 3.52]], up);
  }
  mesh(slab(6.4, 0.3, 1.5, 0.1, 0.05), mat('#e06f22'), 0, 1.25, -2.9, up);
  // ink pad: a tin with its lid open
  mesh(slab(3.5, 2.7, 0.42, 0.25, 0.08), mat(INK), 4.6, top, 0.9, up); mesh(slab(3.0, 2.2, 0.16, 0.16, 0.06), mat(GREEN, 0.9), 4.6, top + 0.36, 0.9, up);
  const lid = mesh(slab(3.5, 2.7, 0.22, 0.25, 0.08), mat(INK), 4.6, top + 0.42, -0.5, up); lid.geometry = slab(3.5, 2.7, 0.22, 0.25, 0.08).translate(0, 0, 1.35); lid.rotation.x = -1.95;
  // desk lamp
  mesh(lathe([[0, 0], [1.05, 0], [1.05, 0.2], [0.9, 0.34], [0, 0.34]], 36), mat(YELLOW), -5.4, top, -2.1, up);
  rod([-5.4, top + 0.3, -2.1], [-6.2, top + 2.7, -2.3], 0.12, INK, up); rod([-6.2, top + 2.7, -2.3], [-4.2, top + 4.3, -1.9], 0.12, INK, up); ball(0.24, YELLOW, -6.2, top + 2.7, -2.3, up);
  const shade = mesh(lathe([[1.15, 0], [1.2, 0.05], [0.52, 1.25], [0.4, 1.4], [0, 1.4]], 36), mat(YELLOW), -3.75, top + 3.25, -1.7, up); shade.rotation.z = -0.5; ball(0.42, WHITE, -3.85, top + 3.42, -1.7, up);
  // the stamp: wooden handle, block and green rubber
  const st = new T.Group(); up.add(st);
  mesh(slab(3.0, 2.6, 0.24, 0.3, 0.05), mat(GREEN, 0.9), 0, 0, 0, st); mesh(slab(3.3, 2.9, 0.75, 0.34, 0.12), mat(RED), 0, 0.22, 0, st);
  mesh(lathe([[0, 0], [0.86, 0], [0.86, 0.16], [0.5, 0.36], [0.38, 0.8], [0.4, 1.35], [0.72, 1.75], [0.9, 2.2], [0.82, 2.65], [0.5, 2.98], [0, 3.06]], 40), mat(RED, 0.4), 0, 0.95, 0, st);
  return { g, up, h: H, tall: 7.8, top, box: [-7, 7, 0, 7.6, -3.4, 4], pose(a) {
    // from the pad, over the paper, down, and away to the side
    const go = ease(part(a, 0.05, 0.36)), down = part(a, 0.36, 0.5) ** 3, off = ease(part(a, 0.6, 0.95)), hit = part(a, 0.5, 0.62);
    st.position.set(lerp(lerp(4.6, 0.1, go), 4.3, off), top + lerp(lerp(0.52 + 2.6 * Math.sin(Math.PI * Math.min(go, 0.75)), 0.08, down), 2.3, off), lerp(lerp(0.9, -0.45, go), 0.5, off));
    st.rotation.set(0.0 + 0.5 * off, 0, -0.42 * off); st.scale.y = hit > 0 && hit < 1 ? 1 - 0.14 * Math.sin(hit * Math.PI) : 1;
  } };
}

/* ---------- 3. A wall calendar that turns its page and lets an envelope out ---------- */
function envelope(color, p) {
  const e = new T.Group(), w = 4.3, h = 2.9; if (p) p.add(e);
  const body = slab(w, h, 0.2, 0.2, 0.06).rotateX(Math.PI / 2); mesh(body, mat(color), 0, 0, -0.1, e);
  const v = new T.Shape(); v.moveTo(-w / 2 + 0.12, h / 2 - 0.08); v.lineTo(w / 2 - 0.12, h / 2 - 0.08); v.lineTo(0.16, -0.22); v.quadraticCurveTo(0, -0.36, -0.16, -0.22); v.closePath();
  mesh(new T.ExtrudeGeometry(v, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), mat('#ffe27a'), 0, 0, 0.1, e);
  mesh(lathe([[0, 0], [0.4, 0], [0.4, 0.1], [0.32, 0.18], [0, 0.18]], 28).rotateX(Math.PI / 2), mat(RED), 0, -0.2, 0.24, e);
  return e;
}
function calendar() {
  const { g, up } = level(RED), CW = 9.2, CH = 7.4, K = new T.Group(); up.add(K); K.position.set(-0.9, 0.15, -1.4); K.rotation.x = -0.16;
  const month = (start, days, mark) => painted(CW - 0.4, CH - 0.5, x => {
    const w = CW - 0.4, h = CH - 0.5; x.fillStyle = CREAM; x.fillRect(0, 0, w, h); x.fillStyle = '#e2352c'; x.fillRect(0, 0, w, 1.45);
    x.fillStyle = CREAM; x.beginPath(); x.roundRect(w / 2 - 1.7, 0.68, 3.4, 0.36, 0.18); x.fill();
    const cw = (w - 0.7) / 7, ch = (h - 1.9) / 5; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 0.62px Anybody';
    for (let d = 0; d < days; d++) { const c = (d + start) % 7, r = Math.floor((d + start) / 7), X = 0.35 + (c + 0.5) * cw, Y = 1.75 + (r + 0.5) * ch;
      if (d === mark) { x.fillStyle = '#e2352c'; x.beginPath(); x.arc(X, Y, 0.52, 0, 7); x.fill(); } x.fillStyle = d === mark ? '#fff' : INK; x.fillText(d + 1, X, Y + 0.04); }
  }, 120);
  mesh(slab(CW, CH, 0.36, 0.3, 0.08).rotateX(Math.PI / 2).translate(0, CH / 2, 0), mat(BLUE), 0, 0, -0.34, K);
  const foot = mesh(slab(CW - 1.2, 0.36, CH - 0.8, 0.14, 0.06), mat(BLUE), 0, 0, -3.0, K); foot.rotation.x = 0.4;
  const PWd = CW - 0.4, PH = CH - 0.5, top = CH - 0.2, tex = [month(2, 30, 14), month(4, 31, 14)];
  const under = new T.Mesh(new T.PlaneGeometry(PWd, PH).translate(0, -PH / 2, 0), new T.MeshStandardMaterial({ map: tex[1], roughness: 0.85 })); under.position.set(0, top, 0.05); under.receiveShadow = true; K.add(under);
  const R = 20, page = new T.Mesh(new T.PlaneGeometry(PWd, PH, 1, R).translate(0, -PH / 2, 0), new T.MeshStandardMaterial({ map: tex[0], roughness: 0.85 })); page.position.set(0, top, 0.09); page.castShadow = page.receiveShadow = true; page.frustumCulled = false; K.add(page);
  const blank = new T.Mesh(page.geometry, new T.MeshStandardMaterial({ color: CREAM, roughness: 0.85, side: T.BackSide })); blank.castShadow = blank.receiveShadow = true; blank.frustumCulled = false; blank.position.copy(page.position); K.add(blank);
  many(new T.TorusGeometry(0.34, 0.075, 10, 26).rotateY(Math.PI / 2), mat(INK, 0.4), Array.from({ length: 11 }, (_, i) => [-3.9 + i * 0.78, top + 0.12, -0.1]), K);
  const e1 = envelope(YELLOW, up), rest = [envelope(YELLOW, up), envelope(YELLOW, up)];
  rest[0].position.set(5.5, 0.18, 2.6); rest[0].rotation.set(-Math.PI / 2, 0, 0.25); rest[1].position.set(5.3, 0.55, 2.4); rest[1].rotation.set(-Math.PI / 2, 0, -0.1);
  return { g, up, h: H, tall: 8.2, box: [-7.2, 7.4, 0, 8.6, -2, 3], pose(a) {
    const t = ease(part(a, 0.08, 0.62)), pos = page.geometry.attributes.position; let y = 0, z = 0; // the page bends as it goes over the rings
    for (let r = 0; r <= R; r++) { const ang = 5.98 * c01(t * 2 - (1 - r / R)); // the free end leads, so it rolls over the rings instead of standing up
       if (r) { y -= Math.cos(ang) * PH / R; z += Math.sin(ang) * PH / R; } for (const c of [0, 1]) { pos.setY(r * 2 + c, y); pos.setZ(r * 2 + c, z); } }
    pos.needsUpdate = true; page.geometry.computeVertexNormals();
    const f = ease(part(a, 0.38, 0.95)); e1.visible = f > 0; e1.scale.setScalar(0.35 + 0.65 * part(f, 0, 0.6));
    e1.position.set(lerp(-0.4, 5.5, f), lerp(3.2, 6.3, f) + 0.9 * Math.sin(Math.PI * f), lerp(-0.6, 1.6, f)); e1.rotation.set(-0.1, lerp(0, -0.25, f) + Math.sin(f * Math.PI) * 0.5, lerp(-0.5, 0.2, f));
  } };
}

export const buildLayers = () => [lid(), phone(), desk(), calendar()];
