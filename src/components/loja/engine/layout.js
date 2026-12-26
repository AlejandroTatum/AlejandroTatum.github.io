// Where each scene puts its words, its object and its screen, in CSS px. Words never share space with the object.
import { fit } from './words.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const ROOM = { width: 448, height: 354, top: 2 };

/** Which windows a screen has, in cells of its grid. `bar` is the rows of the title bar. */
const one = (c, r, bar) => [{ c: 0, r: 0, w: c, h: r, bar }];
const WINDOWS = {
  trophy: one, pennant: one, cake: one, painting: (c, r) => one(c, r, 0),
  jarvis: (c, r, bar, px, tight) => {
    if (tight) { const h = Math.max(3, Math.round(52 / px)); return [{ c: 0, r: 0, w: c, h: r - h, bar }]; }
    return [{ c: 0, r: 0, w: c - Math.max(3, Math.round(116 / px)), h: r, bar }];
  },
  cat: (c, r, bar, px, tight) => {
    const least = Math.max(3, Math.round((tight ? 58 : 118) / px)), gap = Math.max(1, Math.round((tight ? 6 : 12) / px)), h = Math.floor((r - least - gap * 3) / 3), top = r - 3 * (h + gap);
    return [{ c: 0, r: 0, w: c, h: top, bar: 0 }, ...[0, 1, 2].map((i) => ({ c: 0, r: top + gap + i * (h + gap), w: c, h, bar: 0 }))];
  },
};

/** The screen as a grid of cells, one for each cube of the object. */
function grid(name, area, budget, dpr, scr) {
  const w = area.w, tight = w < 880;
  let px = Math.max(1, Math.floor(Math.sqrt(w * area.h / budget) * dpr * 0.94)) / dpr, wins, cols, rows, used;
  do {
    px += 1 / dpr; cols = Math.floor(w / px); rows = Math.floor(area.h / px);
    wins = WINDOWS[name](cols, rows, Math.max(1, Math.ceil(27 / px)), px, tight);
    used = wins.reduce((n, v) => n + v.w * v.h, 0);
  } while (used > budget);
  const x = Math.round((area.x + (w - cols * px) / 2) * dpr) / dpr, y = Math.round((area.y + (area.h - rows * px) / 2) * dpr) / dpr;
  const wide = cols * px, high = rows * px, box = scr.box.style;
  Object.assign(box, { left: 0, top: 0, width: wide + 'px', height: high + 'px' });
  const ui = tight ? clamp(Math.min(wide * 0.039, high * 0.042), 14, 25) : name === 'painting' ? clamp(wide * 0.0185, 14, 21) : clamp(Math.min(wide * 0.0152, high * 0.034), 14, 24);
  box.setProperty('--ui', ui.toFixed(2) + 'px'); box.setProperty('--cell', px + 'px');
  scr.box.classList.toggle('tight', tight); scr.box.classList.toggle('short', high < 480);
  scr.wins.forEach((el, i) => {
    const v = wins[i], bar = v.bar ?? 0, [ui] = el.children;
    Object.assign(el.style, { left: v.c * px + 'px', top: v.r * px + 'px', width: v.w * px + 'px', height: v.h * px + 'px' });
    el.style.setProperty('--barh', (bar + 1) * px + 'px');
    Object.assign(ui.style, { left: px + 'px', top: (1 + bar) * px + 'px', width: (v.w - 2) * px + 'px', height: (v.h - 2 - bar) * px + 'px' });
  });
  const level = scr.box.querySelector('.level');
  if (level) {
    const v = wins[0]; level.classList.toggle('lying', tight);
    Object.assign(level.style, tight ? { left: 0, right: 0, top: (v.h + 0.6) * px + 'px', bottom: 0, width: 'auto' } : { left: 'auto', right: '8px', top: '0', bottom: '0', width: (cols - v.w) * px - 34 + 'px' });
    level.style.setProperty('--gap', (tight ? 5 : 9) + 'px');
  }
  return { x, y, px, cols, rows, wins, tight, w: wide, h: high };
}

/** Whole device pixels when that costs little size; otherwise the exact fit. */
const snap = (k, dpr) => { const d = k * dpr, n = Math.floor(d + 0.09); return (n >= 1 && n / d > 0.86 ? n : d) / dpr; };

/**
 * @param {{name: string, spans: HTMLElement[], first?: HTMLElement, strip?: HTMLElement, scr?: object, side?: number}[]} scenes
 * @param {(name: string) => number} budget cubes each object has for its screen
 */
export function layout(W, H, dpr, scenes, budget) {
  const tall = W / H < 0.9, low = !tall && H < 520, wide = !tall && !low, root = document.documentElement, css = (k, v) => root.style.setProperty(k, v);
  const m = Math.round(clamp(W * 0.028, 16, 40)), nav = low ? 10 : wide ? 18 : 14, head = nav + 42 + (wide ? 14 : low ? 6 : 12);
  css('--m', m + 'px'); css('--nav', nav + 'px'); css('--fs', (low ? 16 : wide ? clamp(W * 0.0168, 18, 28) : clamp(W * 0.046, 16, 28)).toFixed(1) + 'px');
  css('--sb', (wide ? m * 0.6 : tall ? 12 : 10) + 'px');
  document.body.classList.toggle('tall', tall); document.body.classList.toggle('low', low);
  const measure = (el, w) => { el.style.width = w + 'px'; return el.offsetHeight; };

  return scenes.map(({ name, spans, role, first, strip, scr, flip: side = 1, lines = 1 }) => {
    const isRoom = name === 'room' || name === 'end', P = {};
    if (isRoom) {
      // One block on the left (its lines share both edges) and the room, large, on the right; on phones, above and below.
      const end = name === 'end', air = wide ? H * 0.05 : 14; let k, w; first.style.height = '';
      if (tall) { k = snap((W - 8) / ROOM.width, dpr); w = W - 2 * m; }
      else { k = snap(Math.min((H - (wide ? 36 : 12)) / ROOM.height, W * (wide ? 0.625 : 0.56) / ROOM.width), dpr); w = W - ROOM.width * k - m * (wide ? 2.2 : 2.4); }
      const lines = (y) => fit(spans, { x: m, y, w, maxCap: H * (tall ? (end ? 0.07 : 0.1) : end ? 0.088 : 0.2) }), at = (v, y) => Object.assign(first.style, { left: m + 'px', top: y + 'px', bottom: 'auto' });
      if (role) { role.style.fontSize = '100px'; role.style.fontSize = Math.min(100 * w / role.offsetWidth, H * 0.085).toFixed(1) + 'px'; } // as wide as the name
      if (end) css('--wh', (wide ? clamp(w / 6.4, 48, 76) : 44) + 'px');
      const sayH = measure(first, w), high = lines(0).bottom + air + sayH;
      const top = tall ? head : clamp((H - ROOM.height * k) / 2, 12, Math.max(12, H * 0.8 - high)), small = lines(top); // level with the roof
      at(first, small.bottom + air);
      if (tall) { const free = H - small.bottom - air - sayH; k = Math.min(k, snap((free - 10) / ROOM.height, dpr)); }
      const x = tall ? W / 2 : W - m * (wide ? 0.6 : 0.8) - ROOM.width / 2 * k, y = tall ? H - ROOM.height * k - Math.max(4, (H - small.bottom - air - sayH - ROOM.height * k) * 0.45) : (H - ROOM.height * k) / 2;
      P.room = { x, y: y + (180 - ROOM.top) * k, k };
      if (wide) { // the name over the horizon, what he offers under it, down to the lowest corner of the room
        const y0 = small.bottom + air, end0 = Math.min((H + ROOM.height * k) / 2, H - m); first.style.height = Math.max(sayH, end0 - y0) + 'px';
        P.split = { sky: role ? y0 + role.offsetHeight : small.bottom + small.tail, earth: y0 + first.querySelector('.pitch').offsetTop };
      } else P.over = small.bottom + air + sayH; // the whole block is in the sky
      P.small = small; P.away = tall ? small.bottom + air + sayH + 20 : w + m * 1.5;
      P.big = end ? fit(spans, { x: m, y: head, w: W - 2 * m, maxCap: (H - head - m) * (tall ? 0.2 : 0.27) }) : small;
      if (end) { const lift = (H - m - P.big.bottom - P.big.tail) / 2; if (lift > 0) P.big.items.forEach((i) => { i.base += lift; }); }
      return P;
    }

    // The object with its question: words across the top, or beside a tall object.
    const beside = low || (wide && lines === 2), colW = beside ? W * (low ? 0.47 : 0.45) - m : W - 2 * m, x0 = beside && side < 0 ? W - m - colW : m;
    if (first) { first.style.left = x0 + 'px'; first.style.right = 'auto'; }
    const sayH = first ? measure(first, tall ? W - 2 * m : beside ? Math.min(colW, low ? 340 : 460) : Math.min(W * 0.27, 430)) : 0;
    P.big = fit(spans, { x: x0, y: head, w: colW, slack: scr || name === 'ask' ? (tall ? 1.18 : 1.25) : 1, oneLine: !tall && !beside, maxCap: tall ? Math.min(H * 0.115, 100) : low ? Math.min(H * 0.24, (H - head - sayH - m - 14) / 2.7) : beside ? Math.min(H * 0.26, (H - sayH - head - m * 2) / 2.75) : H * 0.215 });
    const under = P.big.bottom + P.big.tail;
    P.show = tall ? { x: m * 0.4, y: under + 12, w: W - m * 0.8, h: H - sayH - m - 12 - under - 12 }
      : beside ? { x: side > 0 ? m + colW + m * 0.6 : m * 0.6, y: low ? (side > 0 ? nav + 46 : 10) : head, w: W - colW - m * 2.2, h: H - (low ? (side > 0 ? nav + 46 : 10) + 8 : head + m * 0.6) }
        : { x: W * 0.29, y: under + 26, w: W * 0.69, h: H - under - 26 - m * 0.55 };
    if (!scr) return P;

    // The system at work: the question small, its answer as large as the window allows.
    const column = low || (wide && name === 'painting');
    strip.classList.toggle('beside', column);
    let zone;
    if (column) {
      const share = low ? 0.67 : 0.665, cw = W * (1 - share) - m * 1.7 - (low ? 12 : 0), cx = W - m - cw;
      strip.style.left = cx + 'px'; const sh = measure(strip, cw), top = low ? nav + 50 : head;
      P.small = fit(spans, { x: cx, y: top, w: cw, maxCap: low ? Math.min(46, (H - top - sh - m) / 2.6) : H * 0.13 });
      if (wide) { const lift = Math.max(0, (H - m * 2 - sh - P.small.bottom) / 2 - 10); P.small.items.forEach((i) => { i.base += lift; }); strip.style.bottom = Math.max(m, H - (P.small.bottom + lift) - sh - H * 0.05) + 'px'; } else strip.style.bottom = '10px';
      const inset = low ? 9 : 26;
      zone = { x: low ? 12 : m, y: inset, w: W * share - (low ? 12 : m), h: H - 2 * inset - (low ? 6 : 14) };
    } else {
      strip.style.left = m + 'px'; strip.style.bottom = '';
      const sh = measure(strip, W - 2 * m);
      P.small = tall ? fit(spans, { x: m, y: head, w: W - 2 * m, maxCap: H * 0.075, oneLine: true }) : fit(spans, { x: m, y: nav + 1, w: Math.min(W * 0.6, H * 1.1), maxCap: H * 0.078, oneLine: true });
      const y = P.small.bottom + P.small.tail + (wide ? 14 : 8), edge = wide ? m : 12;
      zone = { x: edge, y, w: W - 2 * edge - (wide ? 6 : 2), h: H - y - sh - (wide ? m * 0.6 + 56 : 40) };
    }
    P.screen = grid(name, zone, budget(name), dpr, scr);
    return P;
  });
}
