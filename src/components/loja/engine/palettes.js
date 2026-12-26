// One night in Loja in the colours of his desktop, Rosé Pine: from the last light to the first, one flat palette for each scene.
// The skies are its base, pine, iris, love and rose turned down to the night; the letters are its accents, whole.
// far / mid: [haze, shade, body, light]. town: [hill, wall, roof, stone]. tree: [dark, light].
// side: where the mountains catch light, -1 morning (east) to 1 evening (west).
// ink: the huge line, on the sky. soil: the sentence, on the earth. light: sun or moon on the objects, air: from above.
const TEXT = '#e0def4';
export const HOURS = {
  room: { at: 1215, // 20:15 the last light, rose over violet
    sky: '#2f2647', sky2: '#653757', disc: '#6b3d5b', star: '#e7cad1', cloud: ['#472e4e', '#5a3454', '#683858', '#6b3a5a'],
    far: ['#783f5f', '#28213b', '#2c2443', '#9d4f70'], mid: ['#28223c', '#211d31', '#251f37', '#6f3f60'],
    town: ['#1f1b2e', '#241e36', '#60395a', '#824668'], tree: ['#1c1929', '#201c30'], ground: '#27203a', shadow: '#181424',
    glass: '#1d1a2b', ink: '#ebbcba', soil: TEXT, light: '#e8d4e7', air: '#ddd8f2', power: 2.9, side: 0.8 },
  ask: { at: 1238, // 20:38 gold on wine
    sky: '#4d2c3d', sky2: '#66394a', disc: '#6c3f4c', star: '#edcda9', cloud: ['#583243', '#613647', '#693c4b', '#6c3f4c'],
    far: ['#7a4c50', '#3b2534', '#47293a', '#a2725d'], mid: ['#3d2635', '#2d1f2e', '#352232', '#865f51'],
    town: ['#281d2b', '#332230', '#79534c', '#976e57'], tree: ['#201a28', '#2b1e2c'], ground: '#392434', shadow: '#201621',
    glass: '#231b29', ink: '#f6c177', soil: TEXT, light: '#ebd5d3', air: '#ddd8f2', power: 2.9, side: 0.6 },
  f1: { at: 1266, // 21:06 pine and foam
    sky: '#1a465b', sky2: '#22566d', disc: '#275b72', star: '#b7d5e3', cloud: ['#1e4d63', '#205369', '#22576e', '#23576f'],
    far: ['#245a72', '#1a3648', '#1a4054', '#28637b'], mid: ['#1a384a', '#192939', '#1a3042', '#22566d'],
    town: ['#192433', '#1a2e40', '#205269', '#245a72'], tree: ['#191e2c', '#192737'], ground: '#1a3446', shadow: '#121d29',
    glass: '#19202f', ink: '#9ccfd8', soil: TEXT, light: '#d0d9f0', air: '#ddd8f2', power: 2.9, side: 0.5 },
  f2: { at: 1298, // 21:38 iris
    sky: '#3c316b', sky2: '#483b78', disc: '#4e407d', star: '#cfbdec', cloud: ['#413671', '#463975', '#4a3d7a', '#4e407d'],
    far: ['#594a88', '#302853', '#382e62', '#7c68a7'], mid: ['#322956', '#26213f', '#2c254a', '#6a5995'],
    town: ['#231e38', '#2a2448', '#5f508b', '#7865a2'], tree: ['#1e1b2e', '#25203c'], ground: '#2f2750', shadow: '#1b172e',
    glass: '#201c32', ink: '#c4a7e7', soil: TEXT, light: '#dccdf4', air: '#ddd8f2', power: 2.9, side: 0.35 },
  f3: { at: 1340, // 22:20 love
    sky: '#6b2446', sky2: '#7b2f52', disc: '#813658', star: '#f3d1de', cloud: ['#72294b', '#782d50', '#7d3053', '#803255'],
    far: ['#8b385b', '#4f203a', '#612242', '#aa4a6d'], mid: ['#52203c', '#381c31', '#451e36', '#973e60'],
    town: ['#301b2e', '#421e35', '#8c385a', '#a34567'], tree: ['#241929', '#351b30'], ground: '#4c1f39', shadow: '#281324',
    glass: '#291a2b', ink: '#ffc9cf', soil: TEXT, light: '#eed8ed', air: '#ddd8f2', power: 2.9, side: 0.2 },
  trophy: { at: 1384, // 23:04 the base of the desktop, gold letters
    sky: '#25223a', sky2: '#332e4d', disc: '#3c354f', star: '#edcda9', cloud: ['#2b2743', '#302c49', '#363050', '#3a3354'],
    far: ['#473f63', '#211e33', '#242137', '#70618e'], mid: ['#211f33', '#1e1b2c', '#1f1d30', '#5b4f75'],
    town: ['#1c1a2a', '#1f1c2f', '#4e4567', '#6b5d86'], tree: ['#1b1927', '#1d1b2b'], ground: '#201e32', shadow: '#141320',
    glass: '#1b1928', ink: '#f6c177', soil: TEXT, light: '#ebd5d3', air: '#ddd8f2', power: 2.9, side: 0.1 },
  pennant: { at: 1428, // 23:48 deep pine
    sky: '#174458', sky2: '#1f5268', disc: '#25586d', star: '#b7d5e3', cloud: ['#1b4a5f', '#1d4f65', '#22546a', '#25586d'],
    far: ['#306478', '#183546', '#173f52', '#548697'], mid: ['#183648', '#182838', '#182f40', '#447384'],
    town: ['#182433', '#182e3e', '#3a6879', '#528190'], tree: ['#191d2b', '#182636'], ground: '#183344', shadow: '#111c28',
    glass: '#19202e', ink: '#9ccfd8', soil: TEXT, light: '#d0d9f0', air: '#ddd8f2', power: 2.9, side: 0 },
  cake: { at: 1476, // 00:36 rose
    sky: '#74304f', sky2: '#83395a', disc: '#894060', star: '#f3dae2', cloud: ['#7b3454', '#803758', '#853c5c', '#883f5e'],
    far: ['#924b67', '#552840', '#692d4a', '#af7082'], mid: ['#592842', '#3c2034', '#4a243b', '#9c6073'],
    town: ['#321e30', '#46243a', '#93546b', '#a86e7e'], tree: ['#261a2a', '#382033'], ground: '#51263f', shadow: '#2a1726',
    glass: '#2b1c2d', ink: '#ffd7d6', soil: TEXT, light: '#eedcef', air: '#ddd8f2', power: 2.9, side: -0.05 },
  night: { at: 1536, // 01:36 everyone asleep
    sky: '#1f1d2e', sky2: '#2a2740', disc: '#332e45', star: '#e7cad1', cloud: ['#242236', '#28253c', '#2a2942', '#2a2a44'],
    far: ['#2b324b', '#1d1b2b', '#1e1c2d', '#2d4761'], mid: ['#1d1b2b', '#1b1928', '#1c1a29', '#253b4f'],
    town: ['#1b1927', '#1c1a29', '#243447', '#274359'], tree: ['#1a1825', '#1b1927'], ground: '#1d1b2a', shadow: '#13121d',
    glass: '#1a1826', ink: '#ebbcba', soil: TEXT, light: '#e8d4e7', air: '#ddd8f2', power: 2.9, side: -0.15 },
  painting: { at: 1590, // 02:30 all the stars, gold on blue
    sky: '#24406e', sky2: '#2d4c7c', disc: '#36517c', star: '#edcda9', cloud: ['#284574', '#2b4a79', '#2f4f7e', '#325280'],
    far: ['#3d5e89', '#203255', '#233b65', '#5c83a3'], mid: ['#213458', '#1d2740', '#1f2d4c', '#4d7192'],
    town: ['#1c2239', '#1e2c49', '#43658a', '#597f9d'], tree: ['#1b1d2e', '#1d253d'], ground: '#203052', shadow: '#141b2f',
    glass: '#1b1f33', ink: '#f6c177', soil: TEXT, light: '#ebd5d3', air: '#ddd8f2', power: 2.9, side: -0.3 },
  jarvis: { at: 1650, // 03:30 iris over violet
    sky: '#4a2f6b', sky2: '#583a7b', disc: '#5e4080', star: '#ded1f5', cloud: ['#503472', '#553878', '#5b3b7b', '#5f3c7c'],
    far: ['#6d417e', '#392753', '#442c62', '#965085'], mid: ['#3b2856', '#2c203f', '#33244a', '#814578'],
    town: ['#271e38', '#322348', '#744075', '#914b7c'], tree: ['#201a2e', '#2a1f3c'], ground: '#372650', shadow: '#1f172e',
    glass: '#231c32', ink: '#dcc8f5', soil: TEXT, light: '#e3d7f8', air: '#ddd8f2', power: 2.9, side: -0.5 },
  cat: { at: 1716, // 04:36 embers
    sky: '#5c3034', sky2: '#6e3b3c', disc: '#74413f', star: '#edcda9', cloud: ['#643538', '#6a393a', '#703c3e', '#743d40'],
    far: ['#804248', '#45282f', '#542d32', '#a25160'], mid: ['#48282f', '#32202a', '#3d242d', '#8d4554'],
    town: ['#2c1e28', '#3a242c', '#81404c', '#9b4c5d'], tree: ['#221a26', '#302029'], ground: '#43262e', shadow: '#24171f',
    glass: '#261c27', ink: '#f6c177', soil: TEXT, light: '#ebd5d3', air: '#ddd8f2', power: 2.9, side: -0.7 },
  end: { at: 1788, // 05:48 the first rose of the dawn
    sky: '#33294f', sky2: '#6e3957', disc: '#743f5b', star: '#e7cad1', cloud: ['#4e3053', '#623655', '#703a58', '#743b5a'],
    far: ['#80415f', '#2a2340', '#30274a', '#a25070'], mid: ['#2b2442', '#231e34', '#27213b', '#724166'],
    town: ['#201c30', '#26203a', '#633b60', '#84486c'], tree: ['#1d1a2a', '#221d33'], ground: '#29223f', shadow: '#181526',
    glass: '#1e1b2d', ink: '#ebbcba', soil: TEXT, light: '#e8d4e7', air: '#ddd8f2', power: 2.9, side: -1 },
};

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
