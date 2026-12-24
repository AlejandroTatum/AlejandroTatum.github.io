"""Paints the landscape behind the desktop, one PNG per depth.

    python3 scripts/wallpaper/paint.py public/wallpaper     (numpy and Pillow)

The mountains are real height fields lit by the moon and drawn back to front,
then reduced to the site's palette with an ordered dither. The page places the
layers and moves each one at its own pace (src/components/proto/room/Wallpaper.tsx).
Also writes lights.json: the town windows that flicker, as [x, y] in its layer.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

WIDTH = 1280
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16
C = {
    "0": "#100e18", "n": "#15131f", "b": "#191724", "m": "#1f1d2e", "s": "#26233a", "d": "#322e45", "o": "#403d52",
    "6": "#2d2742", "7": "#574a75", "8": "#8d78b2", "i": "#c4a7e7", "t": "#e0def4", "u": "#908caa", "1": "#1d2a38",
    "2": "#264b5f", "p": "#31748f", "F": "#639fad", "y": "#f6c177", "w": "#cc9666", "k": "#a06f57", "e": "#6b4748",
}
RGB = {key: tuple(int(value[i:i + 2], 16) for i in (1, 3, 5)) for key, value in C.items()}
rng = np.random.default_rng(8)


def noise(shape, cell, seed):
    """Smooth value noise, 0..1."""
    source = np.random.default_rng(seed)
    rows, cols = shape
    grid = source.random((int(rows / cell[0]) + 3, int(cols / cell[1]) + 3))
    y, x = np.arange(rows) / cell[0], np.arange(cols) / cell[1]
    y0, x0 = y.astype(int), x.astype(int)
    fy, fx = (y - y0)[:, None], (x - x0)[None, :]
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a, b = grid[y0][:, x0], grid[y0][:, x0 + 1]
    c, d = grid[y0 + 1][:, x0], grid[y0 + 1][:, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def ridges(shape, cell, seed, octaves=6):
    """Ridged noise: sharp crests with spurs running down from them."""
    total, weight, size = np.zeros(shape), np.ones(shape), 1.0
    for octave in range(octaves):
        step = (max(1.01, cell[0] / 2 ** octave), max(1.01, cell[1] / 2 ** octave))
        crest = (1 - np.abs(noise(shape, step, seed + octave) * 2 - 1)) ** 2
        total += crest * weight * size
        weight = np.clip(crest * 1.6, 0, 1)
        size *= 0.5
    return total / 1.9


def quantize(tone, ramp, rows, cols):
    """Tone 0..1 to an index of the ramp, dithered near each step only."""
    value = np.clip(tone, 0, 0.9999) * (len(ramp) - 1)
    low = np.floor(value)
    step = (value - low - 0.5) * 1.9 + 0.5 > BAYER[rows & 3, cols & 3]
    return np.clip(low + step, 0, len(ramp) - 1).astype(int)


def range_layer(height, relief, cell, seed, ramp, haze, envelope, depth=170, snow=None):
    """A mountain range seen from the front. Returns RGBA."""
    shape = (depth, WIDTH)
    far = np.linspace(1, 0, depth)[:, None]
    land = ridges(shape, cell, seed) * envelope[None, :] * (0.35 + 0.65 * np.sin(np.clip(far, 0, 1) * np.pi * 0.62 + 0.1))
    dy, dx = np.gradient(land * relief)
    # The moon hangs to the right, a little behind: right hand slopes catch it.
    light = (-dx * 0.92 - dy * 0.16 + 0.32) / np.sqrt(dx * dx + dy * dy + 1)
    light = np.clip(0.16 + light * 0.86, 0, 1)
    out = np.zeros((height, WIDTH, 4), np.uint8)
    top = np.full(WIDTH, height)
    colors = np.array([RGB[key] for key in ramp])
    mist = np.array([RGB[key] for key in haze])
    cols = np.arange(WIDTH)
    screen = (height * 0.62 + (1 - far) * height * 0.36 - land * relief).round().astype(int)
    for row in range(depth):
        ys = screen[row]
        for x in cols:
            y0, y1 = max(0, ys[x]), height
            if y0 >= height:
                continue
            tone = light[row, x]
            if snow is not None and land[row, x] > snow:
                tone = min(1.0, tone + 0.42 * min(1, (land[row, x] - snow) * 9))
            out[y0:min(y1, y0 + 14), x, 3] = 255
            index = quantize(np.array(tone), ramp, np.array(y0), np.array(x))
            out[y0:min(y1, y0 + 14), x, :3] = colors[index]
            top[x] = min(top[x], y0)
    # Fill what the last row left open, then let the mist rise from the foot.
    for x in cols:
        column = out[:, x, 3] > 0
        first = np.argmax(column)
        for y in range(first, height):
            if not column[y]:
                out[y, x] = out[y - 1, x]
    rows = np.arange(height)[:, None]
    climb = np.clip((rows / height - 0.5) / 0.5, 0, 1) ** 1.3 + (noise((height, WIDTH), (26, 150), seed + 40) - 0.5) * 0.5
    level = climb * len(haze)
    for n in range(len(haze)):
        covered = (level - n > BAYER[rows & 3, cols[None, :] & 3]) & (out[:, :, 3] > 0)
        out[covered, :3] = mist[n]
    return out


def bumps(*peaks, floor=0.35):
    """An outline for a range: (centre, half width, height) in fractions of the width."""
    x = np.linspace(0, 1, WIDTH)
    shape = np.full(WIDTH, floor)
    for centre, half, high in peaks:
        shape = np.maximum(shape, high * np.clip(1 - np.abs(x - centre) / half, 0, 1) ** 0.8)
    return np.convolve(np.pad(shape, 20, "edge"), np.ones(41) / 41, "valid")


def put(image, x, y, key):
    if 0 <= x < image.shape[1] and 0 <= y < image.shape[0]:
        image[y, x] = (*RGB[key], 255)


def rect(image, x0, y0, x1, y1, key):
    image[max(0, y0):max(0, y1), max(0, x0):max(0, x1)] = (*RGB[key], 255)


def town(image, ground):
    """Houses in the valley around the Puerta de la Ciudad, Loja's castle gate."""
    lights = []
    middle = int(WIDTH * 0.63)
    for row, (lift, size) in enumerate(((20, 0.8), (13, 1.0), (5, 1.2))):
        x = int(WIDTH * 0.30)
        while x < WIDTH * 0.93:
            wide, tall = int(rng.integers(7, 14) * size), int(rng.integers(6, 12) * size)
            spread = np.exp(-(((x - middle) / (WIDTH * 0.2)) ** 2))
            if rng.random() < 0.25 + 0.8 * spread and abs(x + wide / 2 - middle) > 34:
                base = ground[min(WIDTH - 1, x)] - lift + rng.integers(-2, 3)
                wall = ("s", "m", "b")[row]
                rect(image, x, base - tall, x + wide, base + 26, wall)
                rect(image, x + wide - 2, base - tall, x + wide, base + 26, ("o", "d", "s")[row])
                for step in range(max(2, wide // 3)):
                    rect(image, x - 1 + step, base - tall - step - 1, x + wide + 1 - step, base - tall - step, ("d", "6", "m")[row])
                for wy in range(base - tall + 2, base - 1, 4):
                    for wx in range(x + 2, x + wide - 3, 4):
                        if rng.random() < 0.46:
                            glow = rng.choice(["y", "y", "w", "k"])
                            rect(image, wx, wy, wx + 2, wy + 2, glow)
                            if rng.random() < 0.3:
                                lights.append([int(wx), int(wy)])
            x += wide + int(rng.integers(0, 5))

    base = ground[middle] + 4
    stone, lit, shade = "o", "u", "d"

    def tower(x0, x1, top):
        rect(image, x0, top, x1, base + 24, stone)
        rect(image, x0, top, x0 + 2, base + 24, shade)
        rect(image, x1 - 2, top, x1, base + 24, lit)
        for x in range(x0 - 1, x1 + 1, 4):
            rect(image, x, top - 3, x + 2, top, stone)
        rect(image, x0 - 1, top, x1 + 1, top + 1, lit)

    tower(middle - 30, middle - 18, base - 30)
    tower(middle + 18, middle + 30, base - 30)
    rect(image, middle - 18, base - 22, middle + 18, base + 24, stone)
    for x in range(middle - 18, middle + 18, 4):
        rect(image, x, base - 25, x + 2, base - 22, stone)
    tower(middle - 8, middle + 8, base - 50)
    for step in range(9):
        rect(image, middle - 8 + step, base - 54 - step, middle + 8 - step, base - 53 - step, "7")
    rect(image, middle - 4, base - 44, middle + 4, base - 36, "y")
    rect(image, middle - 3, base - 45, middle + 3, base - 35, "y")
    for dx, dy in ((0, -41), (0, -40), (0, -39), (1, -39), (2, -39), (0, -42)):
        put(image, middle + dx, base + dy, "e")
    for y in range(base - 14, base + 24):
        half = 7 if y > base - 8 else int(7 * np.sqrt(max(0.0, 1 - ((base - 8 - y) / 7) ** 2)))
        rect(image, middle - half, y, middle + half, y + 1, "y" if half < 7 or y > base else "w")
        rect(image, middle - max(0, half - 2), y, middle + max(0, half - 2), y + 1, "y")
    for x in (middle - 25, middle + 23):
        for y in (base - 22, base - 11):
            rect(image, x, y, x + 2, y + 4, "y")
    return lights


def pines(image, ground, count, tall, ramp, clearing):
    order = sorted((int(x), int(rng.integers(*tall))) for x in rng.uniform(0, WIDTH, count))
    for x, high in order:
        away = abs(x / WIDTH - clearing)
        high = int(high * (0.16 + min(1, away * 3.4) * 1.1))
        foot = ground[min(WIDTH - 1, max(0, x))] + 3
        for step in range(high):
            t = step / high
            half = (t * high * 0.27) * (0.62 + 0.38 * ((step % 6) / 5)) + 0.5
            for dx in range(-int(half), int(half) + 1):
                edge = dx > half * 0.35 and (step + dx) % 3 == 0
                put(image, x + dx, foot - high + step, ramp[1] if edge else ramp[0])


def ground_line(image):
    return np.where(image[:, :, 3].any(0), image[:, :, 3].argmax(0), image.shape[0] - 1)


def clouds(height, seed, keys, cover):
    field = noise((height, WIDTH), (height / 3, 170), seed) * 0.6 + noise((height, WIDTH), (height / 7, 62), seed + 1) * 0.4
    # Blend the ends so that the strip can wrap round.
    blend = np.clip(np.arange(WIDTH) / 200, 0, 1)[None, :]
    field = field * blend + np.roll(field, 200, 1) * (1 - blend)
    middle = 1 - np.abs(np.linspace(-1, 1, height))[:, None] ** 2
    level = (field * middle - cover) * 9
    out = np.zeros((height, WIDTH, 4), np.uint8)
    rows, cols = np.arange(height)[:, None], np.arange(WIDTH)[None, :]
    for n, key in enumerate(keys):
        out[level - n > BAYER[rows & 3, cols & 3]] = (*RGB[key], 255)
    return out


def save(folder, name, image):
    flat = Image.fromarray(image, "RGBA")
    flat.quantize(64, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(folder / f"{name}.png", optimize=True)
    print(name, image.shape[:2], (folder / f"{name}.png").stat().st_size // 1024, "KB")


def main():
    folder = Path(sys.argv[1])
    folder.mkdir(parents=True, exist_ok=True)
    save(folder, "far", range_layer(
        230, 150, (74, 210), 21, "11dd67778it", "12", bumps((0.17, 0.2, 1.0), (0.45, 0.16, 0.62), (0.74, 0.2, 0.86), (0.97, 0.13, 0.74)),
        snow=0.62))
    save(folder, "mid", range_layer(
        190, 104, (60, 150), 52, "nbmsdo77", "16", bumps((0.05, 0.2, 0.95), (0.33, 0.15, 0.7), (0.6, 0.12, 0.42), (0.9, 0.2, 1.0))))

    hills = range_layer(170, 44, (70, 190), 77, "0nbmms", "0n", bumps((0.0, 0.3, 1.0), (0.62, 0.3, 0.35), (1.0, 0.2, 1.0), floor=0.3))
    ground = ground_line(hills)
    before = hills.copy()
    lights = town(hills, ground + 12)
    # The hill itself keeps covering the feet of the houses.
    rows = np.arange(hills.shape[0])[:, None]
    hills[(rows > ground[None, :] + 19) & (before[:, :, 3] > 0)] = before[(rows > ground[None, :] + 19) & (before[:, :, 3] > 0)]
    save(folder, "town", hills)
    (folder / "lights.json").write_text(json.dumps(lights, separators=(",", ":")))

    near = range_layer(150, 34, (60, 230), 95, "00nnb", "0", bumps((0.0, 0.34, 1.0), (1.0, 0.3, 0.9), floor=0.12))
    ground = ground_line(near)
    pines(near, ground, 130, (20, 36), ("b", "d"), 0.6)
    pines(near, ground + 16, 110, (34, 62), ("0", "s"), 0.6)
    save(folder, "near", near)
    save(folder, "clouds", clouds(70, 5, ("n", "b", "s", "d"), 0.37))


main()
