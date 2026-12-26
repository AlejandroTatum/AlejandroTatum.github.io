// Small geometry kit: bevelled prisms with exact smooth normals, lathes and instancing.
import * as T from 'three';

const matCache = new Map();
export function mat(color, rough = 0.62) {
  const key = color + rough;
  if (!matCache.has(key)) matCache.set(key, new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }));
  return matCache.get(key);
}

// Points and outward normals of a rounded rectangle on XZ, counter-clockwise seen from above.
function outline(w, d, r, seg) {
  const pts = [], cx = w / 2 - r, cz = d / 2 - r;
  const corners = [[cx, -cz, -Math.PI / 2], [cx, cz, 0], [-cx, cz, Math.PI / 2], [-cx, -cz, Math.PI]];
  for (const [x, z, a0] of corners) for (let i = 0; i <= seg; i++) {
    const a = a0 + (i / seg) * Math.PI / 2;
    pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
  }
  return pts;
}

export function roundedShape(w, d, r) {
  const s = new T.Shape(), x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

// Bevelled slab: w along X, d along Z, sits on y=0 and rises to h. holes: [x, z, radius]
export function slab(w, d, h, r = 0.2, b = 0.06, holes = []) {
  b = Math.min(b, h / 2 - 1e-4, r - 1e-4);
  const seg = Math.max(3, Math.min(10, Math.round(r * 9) + 2)), o = outline(w, d, r, seg), n = o.length;
  const pos = [], nor = [], idx = [], prof = [], B = 3;
  for (let i = 0; i <= B; i++) { const a = -Math.PI / 2 + (i / B) * Math.PI / 2; prof.push([b - Math.cos(a) * b, b + Math.sin(a) * b, a]); }
  for (let i = 0; i <= B; i++) { const a = (i / B) * Math.PI / 2; prof.push([b - Math.cos(a) * b, h - b + Math.sin(a) * b, a]); }
  for (const [inset, y, a] of prof) for (const [x, z, nx, nz] of o) {
    pos.push(x - nx * inset, y, z - nz * inset); nor.push(nx * Math.cos(a), Math.sin(a), nz * Math.cos(a));
  }
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, c = j * n + (i + 1) % n; idx.push(a, a + n, c, c, a + n, c + n);
  }
  const shape = roundedShape(w - 2 * b, d - 2 * b, r - b);
  for (const [x, z, rad] of holes) { const p = new T.Path(); p.absarc(x, -z, rad, 0, Math.PI * 2, true); shape.holes.push(p); }
  const cap = new T.ShapeGeometry(shape, holes.length ? 16 : seg), cp = cap.attributes.position, ci = cap.index.array;
  for (const [y, up] of [[h, 1], [0, -1]]) {
    const base = pos.length / 3;
    for (let i = 0; i < cp.count; i++) { pos.push(cp.getX(i), y, -cp.getY(i)); nor.push(0, up, 0); }
    for (let i = 0; i < ci.length; i += 3) idx.push(base + ci[i], base + ci[i + (up > 0 ? 1 : 2)], base + ci[i + (up > 0 ? 2 : 1)]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

// Lathe from [radius, y] pairs: smooth around, crisp between segments. Direction is worked out from the outline.
export function lathe(points, seg = 40) {
  let area = 0; points.forEach((p, i) => { const q = points[(i + 1) % points.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const straight = points.every(p => p[0] === points[0][0]), P = !straight && area <= 1e-9 ? [...points].reverse() : points;
  const pos = [], nor = [], idx = [];
  for (let j = 0; j < P.length - 1; j++) {
    const [r0, y0] = P[j], [r1, y1] = P[j + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / l, ny = -(r1 - r0) / l, base = pos.length / 3;
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(r0 * c, y0, r0 * s, r1 * c, y1, r1 * s); nor.push(nr * c, ny, nr * s, nr * c, ny, nr * s); }
    for (let i = 0; i < seg; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}

export function mesh(geo, material, x = 0, y = 0, z = 0, parent) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

const dummy = new T.Object3D();
export function place(im, i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) {
  dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.setScalar(s); dummy.updateMatrix();
  im.setMatrixAt(i, dummy.matrix);
}
export function many(geo, material, list, parent) {
  const im = new T.InstancedMesh(geo, material, list.length);
  im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  list.forEach((p, i) => place(im, i, ...p));
  if (parent) parent.add(im);
  return im;
}

