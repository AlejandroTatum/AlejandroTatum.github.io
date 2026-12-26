// The room, in pieces, and its objects as lists of cubes. Read from the baked room; coordinates come out upright:
// x to the right, y the height above the floor, z towards the visitor, in room pixels.
import { hash, lit, paintAt, parseRoom, rgb, screenAt, SCREEN_SIZE } from './room.js';
import { takeApart } from './pieces.js';

const W = 480, H = 360, UNIT = 1.5 * Math.SQRT2, C30 = Math.sqrt(3) / 2;
/** Light added to the baked lamps, so that the room stands bright on a flat colour. */
const LIFT = { room: 0.25, trophy: 0.2, cake: 0.16, pennant: 0.2, jarvis: 0.3, cat: 0.12, penguin: 0.3 };
/** Actors that are part of the still room: the frame shown and the piece they go with. */
const STILL = { curtain: ['still', 'left'], plant: ['still', 'shelf'], mug: ['still', 'desk'], lamp: ['on', 'desk'] };

/** One pixel: canvas place, depth towards the viewer, colour, depth of its prism, kind (1 ball, 2 detection box). */
const pixel = (s, at, col) => ({
  x: s.left + (at % s.width), y: s.top + Math.floor(at / s.width),
  z: ((s.wx[at] + s.wy[at]) * C30 / Math.SQRT2 + s.wz[at] * 0.5) * UNIT - 200,
  col, len: 1, kind: 0,
});

/** Prisms reach back to their deepest neighbour: a turned object never shows holes. */
function extrude(list, back, most = 26) {
  const at = new Map(list.map((p) => [p.y * W + p.x, p]));
  for (const p of list) {
    let deep = p.z - back;
    for (const d of [1, -1, W, -W]) { const n = at.get(p.y * W + p.x + d); if (n) deep = Math.min(deep, n.z - 1); }
    p.len = Math.min(most, p.z - deep);
  }
  return list;
}

export function buildActors(buffer) {
  const room = parseRoom(buffer), { still, actors, things } = room;
  const painted = new Map(room.moving.painting.map(([at, u, v]) => [at, [u / 10, v / 10]]));
  const screens = new Map(room.moving.screens.map(([at, m, u, v]) =>
    [at, rgb(screenAt(m, Math.floor(u / 1001 * SCREEN_SIZE.width), Math.floor(v / 1001 * SCREEN_SIZE.height), 0))]));
  const masks = Object.fromEntries(['cake', 'pennant', 'painting'].map((n) => [things.indexOf(n), n]));
  const objects = {}, uvOf = (at) => painted.get(at);
  for (const n of Object.values(masks)) objects[n] = [];
  const flat = (at) => {
    const name = masks[still.thing[at]], uv = uvOf(at);
    return pixel(still, at, uv ? rgb(paintAt(...uv, 0)) : screens.get(at) ?? lit(room, still, at, LIFT[name] ?? LIFT.room));
  };
  for (let at = 0; at < W * H; at++) if (still.ink[at] && masks[still.thing[at]]) objects[masks[still.thing[at]]].push(Object.assign(flat(at), { uv: uvOf(at), at }));
  const stamp = (s, lift, keep = () => true) => {
    const out = [];
    for (let at = 0; at < s.ink.length; at++) if (s.ink[at] && keep(at)) out.push(pixel(s, at, lit(room, s, at, lift)));
    return out;
  };
  const stamps = Object.entries(STILL).map(([name, [frame, piece]]) => [piece, stamp(actors[name][frame], LIFT.room)]);

  // The trophy leaves its wooden plinth in the room.
  const cup = actors.trophy.still, kind = (s, at) => room.inks[s.ink[at] - 1][0];
  const wood = stamp(cup, LIFT.room, (at) => kind(cup, at) === 'wood');
  const [plank] = wood.filter((p) => p.y === cup.top + 57 && p.x === cup.left + 9);
  const ball = (at) => kind(cup, at) === 'paper';
  const trophy = extrude(stamp(cup, LIFT.trophy, (at) => kind(cup, at) !== 'wood' && !ball(at)), 9);
  stamps.push(['plinth', [...wood, ...trophy.filter((p) => Math.abs(p.x - cup.left - 25.5) / 2 + Math.abs(p.y - cup.top - 57) < 9.6).map((p) => ({ ...p, z: p.z - 3, col: plank.col }))]]);
  const bounce = extrude(stamp(cup, 0.45, ball), 5);
  for (const p of bounce) if (p.y >= cup.top + 14) trophy.push({ ...p, z: p.z - 7, len: 3, col: 0x6b4748 });
  objects.trophy = [...trophy, ...bounce.map((p) => ({ ...p, kind: 1 }))];
  extrude(objects.cake, 10); extrude(objects.pennant, 2.5); extrude(objects.painting, 4);

  const frames = (name, back) => Object.fromEntries(Object.entries(actors[name]).map(([f, s]) => [f, extrude(stamp(s, LIFT[name]), back)]));
  const jarvis = frames('jarvis', 9), cat = frames('cat', 12), penguin = frames('penguin', 6);

  // A new flavour: the raspberries turn to passion fruit, from one side to the other.
  const sweet = [];
  for (const p of objects.cake) if (kind(still, p.at) === 'love') {
    const value = room.inks[still.ink[p.at] - 1][1];
    sweet.push([p, p.col, [0x6b4748, 0x6b4748, 0xa06f57, 0xcc7a2e, 0xe8962e, 0xf6b83f, 0xffd45e, 0xfff0a8][value]]);
  }
  const flavour = (t) => { for (const [p, a, b] of sweet) p.col = (p.x - 300) / 42 * 0.8 + hash(p.x, p.y) * 0.2 < t ? b : a; };
  const paint = (time) => { for (const p of objects.painting) if (p.uv) p.col = rgb(paintAt(...p.uv, time)); };
  stamps.push(['desk', jarvis[Object.keys(jarvis)[0]]], ['rug', cat.breath0], ['wave', penguin.wave], ['cheer', penguin.cheer], ['trophy', objects.trophy]);
  return { pieces: takeApart(still, things, flat, stamps), objects, jarvis, cat, flavour, paint };
}

/** Upright place of a pixel: the baked view looks down 30 degrees. */
export const upright = (p) => { const x = p.x + 0.5 - 240, y = 180 - (p.y + 0.5); return [x, y * C30 + p.z * 0.5, -y * 0.5 + p.z * C30]; };
/** Pieces that hang on a wall come out flat and upright: x along the wall, y up. `side` is the wall. */
const onWall = (side) => (p) => { const x = p.x + 0.5 - 240, y = 180 - (p.y + 0.5), a = x * Math.SQRT2; return [a, (y - side * x * 0.5) / C30, 0]; };
export const WALL = { painting: onWall(1), pennant: onWall(-1) };
export { hash };
