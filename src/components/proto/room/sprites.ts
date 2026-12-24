import { glow, ink } from "./palette";

/** Hand-placed pixels: one character per pixel, "." is empty. */
export interface Sprite {
  rows: string[];
  inks: Record<string, number>;
}

const CAT_BODY = [
  "..............###########............",
  "..........####aabbaaabbaa####........",
  "........##aaaaabbaaaabbaaabba##......",
  ".......#aaaaaaabbaaaabbaaaabbaa#.....",
  "......#aaaaaaaabbaaaaabbaaaabbaa#....",
  ".....#aaaaaaaaabaaaaaabbaaaabbaaa#...",
  ".....#aaaaaaaaaaaaaaaaabaaaaabaaac#..",
  "....#aaaaaaaaaaaaaaaaaaaaaaaaaaaac#..",
  "....#aaaaaaaaaaaaaaaaaaaaaaaaaaaacc#.",
  "....#aaaaaaaaaaaaaaaaaaaaaaaaaaaacc#.",
  "....#aaaaaaaaaaaaaaaaaaaaaaaaaaaccc#.",
  "....#caaaaaaaaaaaaaaaaaaaaaaaaaaccc#.",
  ".....#caaaaaaaaaaaaaaaaaaaaaaaacccc#.",
  ".....#ccaaaaaaaaaaaaaaaaaaaaaacccc#..",
  "......#cccaaaaaaaaaaaaaaaaaaccccc#...",
  ".......##cccccaaaaaaaaaaccccccc##....",
  ".........###cccccccccccccccc###......",
  "............################.........",
  ".....................................",
];

/** Resting head and the tail wrapped in front; these stay still while the body breathes. */
const CAT_HEAD = [
  ".....................................",
  ".....................................",
  ".....................................",
  ".....................................",
  "..##.......##........................",
  "..#p#.....#p#........................",
  "..#pa#####ap#........................",
  ".#aabaabaabaa#.......................",
  ".#aabaabaabaa#.......................",
  "#aaaaaaaaaaaaa#......................",
  "#a#aa#aaa#aa#a#......................",
  "#aa##awwwa##aa#......................",
  "#aaaawwpwwaaaa#......................",
  ".#aaawwwwwaaa#.......................",
  "..##awwwwwa##..###############.......",
  "....#######..##bbaabbaaabbaaaa###....",
  "............#wbbbaabbaaabbaaaaacc#...",
  "............#wwbbaabbaaabbaaaccc#....",
  ".............##ccccccccccccccc##.....",
];

/** The body rises one pixel over its own lower rows, behind the head. */
function catFrame(raised: boolean): string[] {
  const empty = ".".repeat(CAT_BODY[0].length);
  const lying = [empty, ...CAT_BODY];
  const body = raised ? [...lying.slice(1, 9), ...lying.slice(8, 9), ...lying.slice(9)] : lying;
  return [empty, ...CAT_HEAD].map((row, r) =>
    Array.from(row, (key, c) => (key === "." ? body[r][c] : key)).join(""));
}

/** Curled up asleep. */
export const CAT: Sprite = {
  rows: catFrame(false),
  inks: {
    "#": ink("wall", 0), a: ink("fur", 4), b: ink("fur", 2), c: ink("fur", 3), w: ink("fur", 6),
    p: ink("love", 5),
  },
};
export const CAT_INHALED: Sprite = { rows: catFrame(true), inks: CAT.inks };

export const PENGUIN: Sprite = {
  rows: [
    "......#####......",
    "....##ddddd##....",
    "...#ddeeddddd#...",
    "...#deddddddd#...",
    "..#ddwwwdwwwdd#..",
    "..#dwwwwwwwwwd#..",
    "..#dww#www#wwd#..",
    "..#dww#www#wwd#..",
    "..#dwwwyyywwwd#..",
    "..#ddwwwywwwdd#..",
    "...#llllllllll#..",
    "..#dllLLllLLlld#.",
    ".#ddwwwwwllwwwdd#",
    ".#dewwwwwLlwwwed#",
    "#ddewwwwwllwwwedd",
    "#de#wwwwwwwwww#ed",
    "#d##wwwwwwwwww##d",
    ".#.#wwwwwwwwwx#..",
    "...#dwwwwwwwxd#..",
    "...#ddwwwwwxdd#..",
    "....#ddddddddd#..",
    "...#yyyy#.#yyyy#.",
    "...#######.#####.",
  ],
  inks: {
    "#": ink("wall", 0), d: ink("metal", 1), e: ink("metal", 4), w: ink("paper", 5), x: ink("paper", 2),
    y: ink("gold", 4), l: ink("love", 3), L: ink("love", 1),
  },
};

export const LAMP: Sprite = {
  rows: [
    "..........#####.......",
    "........##eeeee##.....",
    ".......#ee#####ee#....",
    ".......#e#.....#ee#...",
    ".....###e###....#e#...",
    "....#mmlllll#...#e#...",
    "...#mlllllLLl#..#e#...",
    "..#mllllllLLll#.#e#...",
    ".#mlllllllLLlll##e#...",
    ".#mlllllllllllm##e#...",
    "#yyyyyyyyyyyyyyy#e#...",
    ".##tttttttttttt##e#...",
    "....yttttttty...#e#...",
    "................#e#...",
    "................#e#...",
    "................#e#...",
    "...............#ee#...",
    "..............##ee##..",
    ".............#eeeeed#.",
    ".............#dddddd#.",
    "..............######..",
  ],
  inks: {
    "#": ink("wall", 0), l: ink("love", 3), L: ink("love", 4), m: ink("love", 1), y: glow("y"), t: glow("t"),
    e: ink("metal", 4), d: ink("metal", 2),
  },
};

export const PLANT: Sprite = {
  rows: [
    "........aa....a......",
    "..aa...abba..aba.....",
    ".abba..abca.abca.aa..",
    ".abcba.abca.abcaabba.",
    "..abcaaabcaabcaabcba.",
    "...abcaabcabcaabcaa..",
    "aaa.abcabbabcabca....",
    "abbaaabcabbcabca.aaa.",
    ".abbcaabcbbabcaabbca.",
    "..aabbcabbbcbabbcaa..",
    "....aabbcbbbbcbaa....",
    "......aabbbbbaa......",
    ".....###########.....",
    ".....#ppppppppq#.....",
    ".....##########......",
    "......#pppppqq#......",
    "......#pppppqq#......",
    ".......#pppqq#.......",
    "........#####........",
  ],
  inks: {
    "#": ink("wall", 0), a: ink("leaf", 1), b: ink("leaf", 4), c: ink("leaf", 6),
    p: ink("wood", 5), q: ink("wood", 3),
  },
};

export const MUG: Sprite = {
  rows: [
    ".#####..",
    "#ccccc#.",
    "#rrrrr##",
    "#rrrrs.#",
    "#rrrrs##",
    "#rrrrs#.",
    ".#####..",
  ],
  inks: { "#": ink("wall", 0), c: ink("wood", 2), r: ink("paper", 5), s: ink("paper", 3) },
};
