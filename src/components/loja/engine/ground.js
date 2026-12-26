// The ground of the page: the landscape of Loja at the hour of each scene, and the light that hour gives to the objects.
//
// draw(state), from the director on every frame:
//   front      0..1, how much of the hour that comes has gone over the screen
//   i, t, h    scene, how much of its entrance has gone (0..1) and screens since it arrived; b: 0..1 of it opening; night: 0..1 of the night in it
// and what it answers, to light the objects:
//   sun        direction towards the light [x, y, z]; power and colour of it
//   sky        colour from above; bounce: colour the ground gives back (#rrggbb)
//   shade      0..1, strength of the shadow on the ground; soil: its colour
//   id         changes when anything of this does
//   horizon    y in CSS px where the earth ends and shadows are cut
import { HOURS, hour, blend, css, passed, mix } from './palettes.js';
import { createWorld } from './world.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };

/** The colours of the words of each scene. The night that falls on El Horno stays: from there on it is dark until dawn. */
export const SKIN = Object.fromEntries(Object.entries(HOURS).map(([name, h]) => [name, { ground: h.sky, ink: h.ink, paper: h.ground, soil: h.soil }]));
SKIN.cake.dark = { ground: HOURS.night.sky, ink: HOURS.night.ink, paper: HOURS.night.ground, stays: true };
SKIN.painting.bands = ['#fffdf8', '#17235c', '#edb81c', '#e2352c']; // a pale slab: a dark one is lost on the earth at night
SKIN.jarvis.bands = ['#ffd21f', '#ffb08f', '#4f4086', '#1c1430'];
for (const n of ['room', 'end']) Object.assign(SKIN[n], { hot: '#ffc65c', hotink: '#1c1430' });

const DRIFT = .22; // of the way to the next hour that goes by while a scene is on
const SUNSET = 1125, SUNRISE = 1812;

export async function createGround() {
  const world = await createWorld();
  let S = 3, W = 1, H = 1, last = '', light, scenes = [], views = [];

  /** Where the earth begins in each scene: behind what stands on it, under the huge line and over the sentence. */
  function resize({ W: w, H: h, VH, dpr, scenes: list, places }) {
    scenes = list; S = Math.max(2, Math.round(Math.min(w, VH) / 290)); W = Math.ceil(w / S); H = Math.ceil(h / S); last = '';
    world.resize(W, H, S * dpr, Math.floor(h * dpr));
    const box = L => ({ x: L.x / S, y: 0, w: L.w / S, h: (L.bottom + L.tail) / S + 3 });
    let cam = 0;
    // One view: L is its huge line and `say` its sentence. Both win over the object: a word is never half on the earth.
    const view = (L, say, back) => {
      const foot = L.bottom + L.tail, floor = Math.max(foot + 2, Math.min(foot + S * 7, say.offsetTop - S * 2)); // the gap may be a few pixels
      const G = Math.round(Math.max(Math.min(clamp(back, VH * .42, VH * .8), say.offsetTop - 14), floor) / S), full = L.w > w * .7;
      const rise = Math.round(L.over ? clamp(G - L.over / S - 3, 34, 92) : full ? clamp(G - (L.bottom + L.tail) / S - 6, 34, 92) : clamp(G * .5, 34, 92));
      return { G, rise, cam, words: box(L), mist: [box(L)].filter(m => m.h > G - rise - 4) };
    };
    views = list.map((s, i) => {
      const p = places[i], back = s.back - VH * .035; if (i) cam += s.side ? W * .5 : W * .16;
      const last = i === list.length - 1, v = p.split ? view({ ...p.small, bottom: p.split.sky, tail: 0, over: p.split.sky }, { offsetTop: p.split.earth }, back) : p.over ? view({ ...p.small, bottom: p.over, tail: 0, over: p.over }, { offsetTop: 1e6 }, back) : view(last ? p.small : p.big, s.first ?? s.strip, back);
      if (!s.first) v.G = Math.round(Math.max(clamp(back, VH * .42, VH * .8), p.big.bottom + p.big.tail + S * 7) / S); // no sentence with the object
      v.open = s.scr ? { ...view(p.small, s.strip, v.G * S), rise: v.rise } : s.name === 'ask' && p.small ? { ...v, mist: [] } : v;
      return v;
    });
    // The last question fills the sky: the visitor looks up, and comes down to the earth with the room.
    const end = views.at(-1); end.open = end; end.up = { ...end, G: Math.round(H * 1.18), words: box(places.at(-1).big), mist: [box(places.at(-1).big)] };
  }

  /** Minute of the day. It never goes back while the page goes forward. */
  function minuteAt({ i, t, h, night }) {
    const at = n => HOURS[scenes[n].name].at, late = n => scenes[n].dark ? HOURS.night.at : at(n), left = n => lerp(late(n), at(Math.min(n + 1, scenes.length - 1)), DRIFT);
    if (t < 1) return lerp(left(i - 1), at(i), ease(t));
    const s = scenes[i], k = clamp(h / s.hold);
    if (s.dark) return lerp(lerp(at(i), late(i), night), left(i), night < 1 ? 0 : k * k);
    return lerp(at(i), left(i), k);
  }

  function draw({ front, i, t, h, b, night }) {
    const s = scenes[i], prev = scenes[Math.max(0, i - 1)], minute = minuteAt({ i, t, h, night });
    const [from, to, f] = night > 0 ? [hour(s.name), hour('night'), ease(night)] : [hour(prev.dark ? 'night' : prev.name), hour(s.name), i ? front : 1];

    // The view goes from the one of a scene to the one of the next.
    const final = i === scenes.length - 1, A = views[Math.max(0, i - 1)].open, B = views[i], C = final ? B.up : B, k = ease((t - .08) / (final ? .34 : .8));
    const next = final ? B : B.open, down = final ? ease((t - .5) / .25) : ease(b / .4); // the last scene comes down to the earth; the others open
    const at = q => lerp(lerp(A[q], C[q], k), next[q], down), G = Math.round(at('G')), rise = Math.round(at('rise')), cam = Math.round(at('cam'));
    const come = final ? clamp((t - .55) / .18) : i ? clamp((t - .45) / .25) : 1, layers = [[C, come * (1 - down)], [next, final ? come : down]];
    if (i && t < .5) layers.push([A, 1 - clamp((t - .12) / .3)]);
    const veil = layers.flatMap(([v, k]) => v.mist.map(m => ({ ...m, k: Math.round(k * 16) / 16 })));

    // The sun goes over from the east, on the left, to the west; then the moon, and the sun again.
    const small = W < 260, r = small ? W * .15 : Math.min(W * .075, H * .15), arc = u => ({ x: lerp(.1, .92, u) * W, y: G - rise * .5 - Math.sin(Math.PI * clamp(u)) * (G - rise * .5) * .72, r });
    const day = minute < SUNSET + 30 ? (minute - 360) / (SUNSET - 360) : (minute - SUNRISE) / (SUNSET - 360) + .02, dark = (minute - SUNSET - 20) / (SUNRISE - SUNSET - 20);
    const set = u => clamp(Math.max(-u, u - 1) * 12), dip = (d, u) => ({ ...d, y: d.y + set(u) * (rise * .5 + r * 2) });
    const sun = day > -.1 && day < 1.1 ? dip(arc(day), day) : null, moon = dark > -.1 && dark < 1.1 ? dip(arc(dark), dark) : null;
    const q = d => d ? `${Math.round(d.x)},${Math.round(d.y)}` : '', sweep = Math.round(f * W * 1.3) / (W * 1.3);
    const id = [scenes.indexOf(s), night > 0, sweep.toFixed(4), Math.round(minute / 3), G, rise, cam, q(sun), q(moon), veil.map(m => m.k).join()].join('|');
    if (id === last) return light; last = id; world.paint({ from, to, front: sweep, minute, cam, G, rise, sun, moon, mist: veil, words: layers.filter(([, k]) => k > 0).map(([v]) => v.words) });

    // What the objects receive: the side, the height and the colour of the light of this minute.
    const isDay = minute < SUNSET || minute > SUNRISE, u = clamp(isDay ? day : dark, .04, .96), high = Math.sin(Math.PI * u);
    const p = blend(from, to, passed(f, .55)), dusk = Math.min(Math.abs(minute - SUNSET), Math.abs(minute - SUNRISE)) / 16;
    return light = { id,
      sun: [(u - .5) * 2.3, .8 + high * .5, .85], power: p.power, colour: hex(p.light), sky: hex(p.air), bounce: hex(mix(p.ground, p.sky2, .7)), soil: hex(p.shadow), shade: .78 * clamp(dusk),
      horizon: G * S,
    };
  }
  const hex = c => '#' + css(c).match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('');

  return { resize, draw, mesh: world.mesh, paint: world.draw, picture: world.picture };
}
