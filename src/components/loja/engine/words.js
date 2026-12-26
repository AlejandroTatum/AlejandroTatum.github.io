// The huge lines. Each one fills its box by moving along the width axis of Anybody, so the scroll can stretch or
// narrow them, or take them from one layout to another, without reading the page again.
const STOPS = [50, 75, 100, 125, 150], GAP = 0.13;
let cap = 0.7, asc = 0.8, acc = 0.2;
const widths = new Map();
const ease = (t) => t * t * (3 - 2 * t), clamp = (t) => Math.min(1, Math.max(0, t)), lerp = (a, b, k) => a + (b - a) * k;

export async function loadFont(spans) {
  await Promise.race([Promise.all([document.fonts.load('900 100px Anybody', 'ÁÉÍÓ¿?'), document.fonts.load('560 20px Anybody', 'abc')]), new Promise((r) => setTimeout(r, 6000))]);
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:900 100px/1 Anybody;left:0;top:0';
  document.body.append(box);
  const c = document.createElement('canvas').getContext('2d'); c.font = '900 100px Anybody';
  cap = c.measureText('H').actualBoundingBoxAscent / 100; acc = c.measureText('Ó').actualBoundingBoxAscent / 100 - cap;
  box.innerHTML = 'H<i style="display:inline-block;width:0;height:0"></i>'; asc = box.lastChild.getBoundingClientRect().bottom / 100 - box.getBoundingClientRect().top / 100;
  for (const el of spans) {
    box.textContent = el.textContent;
    widths.set(el.textContent, STOPS.map((w) => { box.style.fontVariationSettings = `"wdth" ${w}`; return box.getBoundingClientRect().width / 100; }));
  }
  box.remove();
}
const at = (t, w) => { const i = Math.min(3, Math.floor((w - 50) / 25)), k = (w - STOPS[i]) / 25; return t[i] + (t[i + 1] - t[i]) * k; };
const solve = (t, target) => { let a = 50, b = 150; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (at(t, m) < target) a = m; else b = m; } return (a + b) / 2; };

/** Lines filling a box: x, y (top of what is drawn, accents included), w, maxCap. `rows` is one line or one per word. */
export function fit(spans, { x, y, w, maxCap, oneLine, slack = 1 }) {
  const names = spans.map((e) => e.textContent), t = names.map((n) => widths.get(n));
  const rows = oneLine ? [names.map((_, i) => i)] : names.map((_, i) => [i]);
  const wide = (row, wd) => row.reduce((s, i) => s + at(t[i], wd), 0) + (row.length - 1) * GAP;
  const size = Math.min(maxCap / cap, ...rows.map((r) => w / wide(r, 50) / slack)); // slack: how much wider than its narrowest a line can grow
  const hasAcc = (r) => r.some((i) => /[ÁÉÍÓÚÑÜ]/.test(names[i]));
  let base = y; const items = [];
  rows.forEach((r, n) => {
    base += (hasAcc(r) ? acc * size : 0) + cap * size + (n ? size * (/[Q¿]/.test(names[rows[n - 1][0]]) && !hasAcc(r) ? 0.2 : 0.09) : 0);
    const wd = solve(r.reduce((a, i) => a.map((v, j) => v + t[i][j]), [0, 0, 0, 0, 0]), w / size - (r.length - 1) * GAP);
    for (const i of r) items[i] = { t: t[i], wd, base, row: n };
  });
  return { items, size, x, w, bottom: base, cap: cap * size, tail: /[Q¿]/.test(names[rows.at(-1)[0]]) ? 0.2 * size : 0.03 * size };
}
/** Where every word is in a layout when it is stretched to k (0 narrow, 1 full). */
function places(L, k) {
  const out = [], x = {};
  L.items.forEach((it, i) => { const wd = 50 + (it.wd - 50) * k; x[it.row] ??= L.x; out[i] = { x: x[it.row], y: it.base, wd, size: L.size, row: it.row }; x[it.row] += (at(it.t, wd) + GAP) * L.size; });
  return out;
}
/**
 * Draws a line between two layouts: m 0 is A, stretched to k; m 1 is B. dx, dy move it all.
 * When the words change rows, one steps aside before the other moves: they never cross.
 */
export function write(spans, A, B, m, k, dx, dy) {
  const a = places(A, k), b = m > 0 && B ? places(B, 1) : a, top = Math.max(A.size, B?.size ?? 0);
  const lines = (l) => l.at(-1).row, fold = lines(a) > lines(b), open = lines(a) < lines(b);
  const early = ease(clamp(m * 1.7)), late = ease(clamp(m * 1.7 - 0.7)), both = fold ? early : open ? late : ease(clamp(m)), [mx, my] = fold ? [early, late] : open ? [late, early] : [both, both];
  const run = {}; // on the same rows the space between words is kept all the way
  spans.forEach((el, i) => {
    const s = lerp(a[i].size, b[i].size, both), t = A.items[i].t, alone = both > 0 && both < 1 && !fold && !open && a.filter((q) => q.row === a[i].row).length === 1;
    // Alone in its line, its width goes straight from one to the other: size and width axis on their own would add up to more than both.
    const wide = alone ? solve(t, lerp(at(t, a[i].wd) * a[i].size, at(t, b[i].wd) * b[i].size, both) / s) : lerp(a[i].wd, b[i].wd, both), wd = wide.toFixed(1); let px = lerp(a[i].x, b[i].x, mx);
    if (!fold && !open) { px = run[a[i].row] ??= lerp(A.x, (B ?? A).x, both); run[a[i].row] += (at(t, wide) + GAP) * s; }
    if (el._size !== top) { el._size = top; el.style.fontSize = top + 'px'; }
    if (el._wd !== wd) { el._wd = wd; el.style.fontVariationSettings = `"wdth" ${wd}`; }
    const css = `translate(${(px + dx).toFixed(1)}px,${(lerp(a[i].y, b[i].y, my) - asc * s + dy).toFixed(1)}px) scale(${(s / top).toFixed(4)})`;
    if (el._css !== css) el.style.transform = el._css = css;
  });
}
