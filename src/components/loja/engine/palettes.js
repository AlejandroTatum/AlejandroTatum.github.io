// One day in Loja, one flat palette for each scene of the page. The landscape is the one of 3-un-dia: the hours marked
// with (3) keep its colours, with the earth a little lighter so that a shadow can be seen on it.
// far / mid: [haze, shade, body, light]. town: [hill, wall, roof, stone]. tree: [dark, light].
// side: where the mountains catch light, -1 morning (east) to 1 evening (west).
// ink: the huge line, on the sky. soil: the sentence, on the earth. light: sun or moon on the objects, air: from above.
const DARK = '#1c1430', CREAM = '#fff3df';
export const HOURS = {
  room: { at: 390, // 06:30 peach dawn (3)
    sky: '#ffb489', sky2: '#ffd0a0', disc: '#ffe88c', star: '#ffd0a0', cloud: ['#ffc49b', '#ffd3ae', '#ffe2c2', '#fff0d8'],
    far: ['#f58f86', '#d9607c', '#ea7a80', '#ffc09a'], mid: ['#b8457a', '#93306e', '#a83a74', '#e8708a'],
    town: ['#7d2565', '#9c3a72', '#d3586f', '#f08f84'], tree: ['#5b1753', '#86306b'], ground: '#6a1d60', shadow: '#360a37',
    glass: '#6b1f5c', ink: DARK, soil: CREAM, light: '#ffe0bd', air: '#ffeee6', power: 3.4, side: -1 },
  ask: { at: 510, // 08:30 yellow morning (3)
    sky: '#ffd21c', sky2: '#ffe25e', disc: '#fff8d6', star: '#ffe25e', cloud: ['#ffdd4a', '#ffe778', '#fff0a6', '#fffbe0'],
    far: ['#ffa62b', '#ee6c1d', '#f98a20', '#ffd769'], mid: ['#e8541f', '#c0321f', '#d8431f', '#ff9138'],
    town: ['#a81f27', '#c62f28', '#f26a2c', '#ffb14a'], tree: ['#7d1022', '#a81c28'], ground: '#b3172b', shadow: '#87091f',
    glass: '#8c1523', ink: DARK, soil: CREAM, light: '#fff0d2', air: '#fff8ea', power: 3.4, side: -.7 },
  f1: { at: 655, // 10:55 light blue (3)
    sky: '#83d3f7', sky2: '#a9e4fb', disc: '#fff6b8', star: '#a9e4fb', cloud: ['#b4e6fa', '#cdeffc', '#e6f8ff', '#ffffff'],
    far: ['#6fc6b8', '#2f9a8c', '#4bb39c', '#c8f0c0'], mid: ['#2f9e6b', '#15794f', '#1f8c5c', '#7fd07a'],
    town: ['#0f6a48', '#e8efe0', '#e2674a', '#ffffff'], tree: ['#064a39', '#0f6b48'], ground: '#0c6b4b', shadow: '#05432f',
    glass: '#4b8aa0', ink: DARK, soil: CREAM, light: '#fffaf0', air: '#ffffff', power: 3.4, side: -.45 },
  f2: { at: 800, // 13:20 lime
    sky: '#c4ee3c', sky2: '#dcf778', disc: '#fdffe0', star: '#dcf778', cloud: ['#cff25a', '#dcf680', '#eafbac', '#f8ffd8'],
    far: ['#8ed75a', '#3fa466', '#62bf60', '#e9fa8c'], mid: ['#1fa08a', '#0f7378', '#178a82', '#7fdc8c'],
    town: ['#0c5a6c', '#fdf6dc', '#ff7a4a', '#ffffff'], tree: ['#073f55', '#0c5a6e'], ground: '#0a6076', shadow: '#063c4e',
    glass: '#4f8f95', ink: DARK, soil: CREAM, light: '#ffffff', air: '#ffffff', power: 3.4, side: .05 },
  f3: { at: 948, // 15:48 deep Andean blue over red earth
    sky: '#3d9bff', sky2: '#6db6ff', disc: '#fff6b8', star: '#6db6ff', cloud: ['#5dafff', '#86c5ff', '#b9deff', '#f2faff'],
    far: ['#4b8bdc', '#2f5bb8', '#3b72cb', '#b4dcff'], mid: ['#2f9a86', '#1b706f', '#258478', '#79d0a0'],
    town: ['#7a2c20', '#ffe9d0', '#ff7a4a', '#ffffff'], tree: ['#0d4350', '#176266'], ground: '#a8371b', shadow: '#732010',
    glass: '#4a7fae', ink: DARK, soil: CREAM, light: '#fffaf0', air: '#ffffff', power: 3.4, side: .5 },
  trophy: { at: 1095, // 18:15 coral sunset (3)
    sky: '#ff6a48', sky2: '#ff9054', disc: '#ffd257', star: '#ff9054', cloud: ['#ff8159', '#ff9b66', '#ffb877', '#ffd993'],
    far: ['#d8417a', '#9d2f86', '#bb3782', '#ff9a62'], mid: ['#7e2a8e', '#571f7d', '#6b2486', '#e0567a'],
    town: ['#3c1a72', '#4c2182', '#84318f', '#d8517f'], tree: ['#1c1057', '#33196c'], ground: '#33207e', shadow: '#1c0f52',
    glass: '#32156a', ink: DARK, soil: CREAM, light: '#ffc999', air: '#ffe6dc', power: 3.4, side: 1 },
  pennant: { at: 1155, // 19:15 magenta, the last light
    sky: '#ad2079', sky2: '#bd2f80', disc: '#bb3584', star: '#ffc3dc', cloud: ['#b32880', '#b62d82', '#ba3184', '#bd3585'],
    far: ['#8c1f80', '#5f1670', '#751b79', '#d0558a'], mid: ['#521a7c', '#381264', '#451670', '#a03a92'],
    town: ['#280e56', '#3b186e', '#5c2486', '#9a47a0'], tree: ['#170942', '#26115e'], ground: '#2f1870', shadow: '#180a44',
    glass: '#240c4e', ink: '#ffffff', soil: CREAM, light: '#ffd0e6', air: '#f3dcf4', power: 2.9, side: .6 },
  cake: { at: 1245, // 20:45 violet, the first stars (3)
    sky: '#5a2fd0', sky2: '#6d3edc', disc: '#7a50ea', star: '#d9c8ff', cloud: ['#6236d6', '#683adb', '#6e42df', '#754ae4'],
    far: ['#4a25b4', '#34178e', '#3f1ea2', '#8a63f0'], mid: ['#34168c', '#25106e', '#2c137c', '#5c37c4'],
    town: ['#1f0c5e', '#2f1580', '#43209c', '#6a45d0'], tree: ['#12063f', '#200c5c'], ground: '#2b1573', shadow: '#150745',
    glass: '#1c0a58', ink: CREAM, soil: CREAM, light: '#dcd4ff', air: '#ddd6ff', power: 2.9, side: .3 },
  night: { at: 1410, // 23:30 teal, everyone asleep (3)
    sky: '#04707a', sky2: '#08797f', disc: '#0b7a81', star: '#b5fbe2', cloud: ['#07747c', '#08777e', '#09787f', '#0a7a81'],
    far: ['#046069', '#034a57', '#035460', '#2fa39d'], mid: ['#034953', '#023844', '#02404b', '#0f737a'],
    town: ['#022f3b', '#033f4b', '#05525e', '#0f7a82'], tree: ['#011f2a', '#02303b'], ground: '#064350', shadow: '#02232c',
    glass: '#022b36', ink: CREAM, soil: CREAM, light: '#c8f0f0', air: '#cfe9f0', power: 2.9, side: 0 },
  painting: { at: 1530, // 01:30 cobalt, all the stars
    sky: '#2453e0', sky2: '#2f5de4', disc: '#4069ea', star: '#ffe08a', cloud: ['#2957e1', '#2e5ce3', '#3361e5', '#3966e7'],
    far: ['#1f46c0', '#163193', '#1b3caa', '#5f86fa'], mid: ['#152d88', '#0f2168', '#122778', '#365acb'],
    town: ['#0b1a58', '#14297a', '#1d3799', '#4467d2'], tree: ['#070f40', '#0e1c5a'], ground: '#142a80', shadow: '#091650',
    glass: '#0a1650', ink: '#ffffff', soil: CREAM, light: '#d3dcff', air: '#d6deff', power: 2.9, side: -.2 },
  jarvis: { at: 1710, // 04:30 lavender, before the light
    sky: '#b79cff', sky2: '#d0bbff', disc: '#f4eeff', star: '#ffffff', cloud: ['#c3abff', '#d0bbff', '#ddccff', '#ece2ff'],
    far: ['#9a7ee6', '#6a4fc0', '#8266d4', '#f0b8e0'], mid: ['#5d3fae', '#432a8c', '#50349c', '#a277d8'],
    town: ['#301c70', '#4a2f92', '#7a4fb0', '#c79ae8'], tree: ['#1d1052', '#2c1a6a'], ground: '#43288f', shadow: '#26145e',
    glass: '#2a1762', ink: DARK, soil: CREAM, light: '#efe4ff', air: '#f0e8ff', power: 3.1, side: -.5 },
  cat: { at: 1785, // 05:45 raspberry, the edge of the sun
    sky: '#c4215f', sky2: '#d0305f', disc: '#d0365f', star: '#ffb0c0', cloud: ['#c92861', '#cc2c60', '#cf3060', '#d33760'],
    far: ['#a92468', '#7c1a5e', '#931f62', '#ff8a7a'], mid: ['#741a5a', '#561248', '#641650', '#c23a6a'],
    town: ['#3f0d40', '#571550', '#7a2060', '#c04a72'], tree: ['#2a0833', '#420f42'], ground: '#571451', shadow: '#2f0830',
    glass: '#380b3a', ink: '#ffffff', soil: CREAM, light: '#ffd3d6', air: '#ffe2ea', power: 3.0, side: -.9 },
};
HOURS.end = { ...HOURS.room, at: 1830, // dawn again, one shade pinker (3)
  sky: '#ffa595', sky2: '#ffc6a6', moon: '#ffb6a0', far: ['#f7828e', '#d5557f', '#ea6f86', '#ffbd9d'] };

const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const gam = v => Math.round(255 * Math.min(1, Math.max(0, v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)));
function lab(hex) {
  const n = parseInt(hex.slice(1), 16), r = lin(n >> 16), g = lin(n >> 8 & 255), b = lin(n & 255);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function rgb([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [gam(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s), gam(-.0041960863 * l - .7034186147 * m + 1.707614701 * s)];
}
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const pack = c => { const [r, g, b] = rgb(c); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
export const css = c => `rgb(${rgb(c).join(' ')})`;
export { lab, rgb };

export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const LAB = Object.fromEntries(Object.entries(HOURS).map(([name, h]) => [name, Object.fromEntries(Object.entries(h).map(([k, v]) => [k, typeof v === 'string' ? lab(v) : Array.isArray(v) ? v.map(lab) : v]))]));
export const hour = name => LAB[name];

/** Colours never blend on the landscape: a dithered front of light sweeps it from the east, both sides stay flat. */
export const BAND = .3;
/** 0 before the front reaches a point of the screen (0 left, 1 right), 1 once it has passed. */
export const passed = (front, at) => Math.min(1, Math.max(0, (front * (1 + BAND) - at) / BAND));
export function blend(A, B, t) {
  if (t <= 0) return A; if (t >= 1) return B;
  const out = {};
  for (const key in A) {
    const a = A[key], b = B[key];
    out[key] = typeof a === 'number' ? a + (b - a) * t : Array.isArray(a[0]) ? a.map((v, i) => mix(v, b[i], t)) : mix(a, b, t);
  }
  return out;
}

/** Role of each index of the painted layers. The lit and the shaded faces trade places from morning to evening. */
export function layerInks(p) {
  const e = (p.side + 1) / 2, face = ([haze, shade, body, light]) => ({ haze, body, east: mix(light, body, e), west: mix(shade, light, e * .75), crest: mix(light, body, e * .55), shade });
  const F = face(p.far), M = face(p.mid), [hill, wall, roof, stone] = p.town, [dark, lit] = p.tree;
  const list = (...c) => Uint32Array.from([0, ...c.map(pack)]);
  return {
    far: list(F.body, F.haze, F.west, mix(F.body, F.east, .45), F.east, F.crest, mix(F.crest, p.sky2, .35)),
    mid: list(M.body, M.haze, M.shade, M.west, mix(M.body, M.east, .6), M.shade, M.east),
    town: list(hill, wall, hill, mix(wall, stone, .3), roof, mix(wall, stone, .55), p.glass, stone, p.glass, mix(wall, roof, .5), roof, p.glass),
    near: list(dark, mix(dark, p.ground, .5), mix(dark, lit, .5), lit, lit),
    cloud: list(...p.cloud),
  };
}
