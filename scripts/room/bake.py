"""Bakes the Blender room into the file the site relights in real time.

    blender -b --python scripts/room/bake.py -- public/room.bin.gz [room.blend]

One ray per pixel (2:1 isometric camera) finds what each pixel shows. The file
keeps, for every pixel of the still room and of every frame of each moving
thing: its palette ink, what it belongs to, the way it faces, its depth and the
permanent light it gets (lamp, bulbs, moon and screens) with real shadows.

File: gzip of [uint32 header length][JSON header][planes of bytes].
"""
import gzip
import json
import math
import random
import struct
import sys
import time
from collections import Counter
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).parent))
import characters
import kit
import scene
from kit import P

W, H = 480, 360
#: Screen pixels per unit of (x - y); vertical position of the room's corner.
SCALE, OX, OY = 1.5, 240.0, 134.0
RIGHT = Vector((1, 1, 0)) / math.sqrt(2)
AHEAD = Vector((-math.cos(math.pi / 6) / math.sqrt(2), math.cos(math.pi / 6) / math.sqrt(2), -0.5))
UP = RIGHT.cross(AHEAD)
FAR = 400.0
DEPTH_UNIT = 100.0

THINGS = ["none", "shelf", "screens", "window", "painting", "portrait", "pennant", "penguin", "cat", "trophy", "jarvis",
          "lamp", "plant", "mug", "cake", "none"]
#: The last entry is "none" again, for small parts: like every named thing, the site lights them in clean bands.
SMALL = len(THINGS) - 1
#: Surfaces that take dither instead of clean bands, and that get no outline.
BROAD = {"floor", "wall-left", "wall-right", "skirting", "rug", "desk", "view", "cable"}
BAYER = [(n + 0.5) / 16 for n in (0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5)]
NORMALS = []
for i in range(256):
    z = 1 - (2 * i + 1) / 256
    a = i * math.pi * (3 - math.sqrt(5))
    NORMALS.append(Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z)))


def ray_start(px, py):
    """Where the ray of a (fractional) pixel starts, far in front of the room."""
    return RIGHT * ((px - OX) / SCALE / math.sqrt(2)) - UP * ((py - OY) / SCALE / math.sqrt(2)) - AHEAD * FAR


class Soup:
    """All triangles of some parts, ready to be hit by rays."""

    def __init__(self, parts):
        verts, tris, self.normals, self.owner = [], [], [], []
        graph = bpy.context.evaluated_depsgraph_get()
        for part in parts:
            obj = part.obj.evaluated_get(graph)
            mesh = obj.to_mesh()
            world, turned = obj.matrix_world, obj.matrix_world.inverted_safe().transposed().to_3x3()
            mesh.calc_loop_triangles()
            base = len(verts)
            verts += [world @ v.co for v in mesh.vertices]
            around = [(turned @ v.normal).normalized() for v in mesh.vertices] if part.smooth else None
            for tri in mesh.loop_triangles:
                tris.append([base + i for i in tri.vertices])
                self.normals.append([around[i] for i in tri.vertices] if around else (turned @ tri.normal).normalized())
                self.owner.append(part)
            obj.to_mesh_clear()
        self.verts, self.tris = verts, tris
        self.tree = BVHTree.FromPolygons(verts, tris, all_triangles=True)

    def hit(self, start, ahead, reach=2 * FAR):
        return self.tree.ray_cast(start, ahead, reach)

    def normal(self, index, point):
        found = self.normals[index]
        if isinstance(found, list):
            a, b, c = (self.verts[i] for i in self.tris[index])
            area = (b - a).cross(c - a).length or 1e-9
            wa = (b - point).cross(c - point).length / area
            wb = (c - point).cross(a - point).length / area
            found = (found[0] * wa + found[1] * wb + found[2] * (1 - wa - wb)).normalized()
        return -found if found.dot(AHEAD) > 0 else found


class Occluders:
    def __init__(self, *soups):
        self.soups = soups

    def blocked(self, start, target):
        way = target - start
        reach = way.length
        way /= reach
        return any(soup.hit(start, way, reach)[0] is not None for soup in self.soups)


def falloff(light, point, normal, radius):
    way = light - point
    d2 = way.length_squared
    if d2 > radius * radius:
        return 0.0
    facing = way.dot(normal) / math.sqrt(d2 + 1)
    return 0.0 if facing < -0.1 else (1 - d2 / (radius * radius)) * (0.45 + 0.55 * facing)


rng = random.Random(1)
SPHERE = [Vector([rng.gauss(0, 1) for _ in range(3)]).normalized() for _ in range(64)]
LAMP_POINTS = [P(*scene.LAMP_LIGHT) + s * 2.2 for s in SPHERE[:6]]
SCREEN_POINTS = [P(*scene.SCREEN_LIGHT) + Vector((s.x * 20, 0, s.z * 6)) for s in SPHERE[6:10]]
BULB_POINTS = [P(x, y, z) for x, y, z in scene.BULBS]
TO_MOON = P(-1, -0.42, 0.62).normalized()


def lights(point, normal, seed, occ):
    """Ambient openness, then lamp, bulbs and the cold lights, all 0..1."""
    start = point + normal * 0.25
    turned = seed * 7 % 64
    rays = [SPHERE[(turned + n * 5) % 64] for n in range(12)]
    rays = [r if r.dot(normal) > 0 else -r for r in rays]
    open_sky = sum(0 if occ["all"].blocked(start, start + (r + normal * 0.6).normalized() * 13) else 1 for r in rays) / 12

    lamp = sum(falloff(light, point, normal, 80) for light in LAMP_POINTS if not occ["lamp"].blocked(start, light)) / 6
    string = 0.0
    if point.z > 40:
        string = max(falloff(bulb, point, normal, 17) for bulb in BULB_POINTS) * 0.6
    screen = 0.0
    if -point.y > 13.5:
        screen = sum(falloff(light, point, normal, 62) for light in SCREEN_POINTS
                     if not occ["screens"].blocked(start, light)) / 4 * 0.62
    moon, facing = 0.0, TO_MOON.dot(normal)
    if facing > 0.05 and point.x > 1:
        sky = start + TO_MOON * (point.x / -TO_MOON.x)
        inset = scene.in_window(-sky.y, sky.z)
        bars = abs(-sky.y - scene.WINDOW["y"]) < 0.8 or abs(sky.z - scene.WINDOW["spring"]) < 0.8
        if inset > 1 and not bars and not occ["all"].blocked(start, sky + TO_MOON * -0.6):
            moon = 0.34 + 0.4 * facing
    if -4 < point.x < 1.8 and normal.z < 0.5:
        inset = scene.in_window(-point.y, point.z)
        moon = max(moon, 0.34 + inset / 30)
    return open_sky, lamp, string, max(screen, moon)


def owner(part):
    """Index in THINGS of what a part belongs to."""
    return SMALL if part.thing == "none" and part.group not in BROAD - {"cable"} else THINGS.index(part.thing)


#: The characters get a soft light from the visitor's side, so their faces always read.
CAST = {"penguin": 0.46, "cat": 0.5}


def key_light(thing, normal):
    return CAST[thing] * max(0.0, 0.35 + 0.65 * -normal.dot(AHEAD)) if thing in CAST else 0.0


#: The penguin's back has no face to show: one light from the desk's side gives it three bands.
BACK_LIGHT = (RIGHT * 0.75 + UP * 0.35 - AHEAD * 0.55).normalized()


def back_light(normal):
    return 0.1 + 0.44 * max(0.0, normal.dot(BACK_LIGHT))


def soften(planes, width, rounds=6):
    """Blurs the light inside a character, so the shadows of chairs and bars leave no patches on it."""
    inside = np.frombuffer(bytes(planes["ink"]), np.uint8).reshape(-1, width) > 0
    around = ((0, 0), (0, 1), (0, -1), (1, 0), (-1, 0))
    share = sum(np.roll(inside, step, (0, 1)).astype(np.float32) for step in around)
    for name in ("lamp", "string", "cool"):
        light = np.frombuffer(bytes(planes[name]), np.uint8).reshape(-1, width) * inside.astype(np.float32)
        for _ in range(rounds):
            light = sum(np.roll(light, step, (0, 1)) for step in around) / np.maximum(share, 1) * inside
        planes[name] = bytearray((np.round(light / 5) * 5).astype(np.uint8).tobytes())
    return planes


# ---- the view through the window ----------------------------------------------------------------

def sky(across, up, px, py):
    """Palette key of the night view, whether it is a star, and whether it is open sky."""
    hills = 6 + 2.4 * math.sin(across * 0.32 + 2) + 1.2 * math.sin(across * 0.9)
    summit = 21 - abs(across - 13) * 0.8 - 1.2 * abs(math.sin(across * 1.3))
    shoulder = 15.5 - abs(across - 32) * 0.62 - abs(math.sin(across * 1.1))
    if up < hills:
        return ("y" if up < 4.6 and kit.hash2(px, py) > 0.86 else "n"), False, False
    if up < summit:
        lit = across > 13 + math.sin(up * 0.9) * 0.8
        if up > 15.5 - 2.2 * abs(math.sin(across * 1.7)):
            return ("t" if lit else "u"), False, False
        return ("q" if lit else "d"), False, False
    if up < shoulder:
        return "d", False, False
    if math.hypot(across - 30, up - 31) < 4.4:
        return ("2" if math.hypot(across - 28, up - 32.2) < 3.6 else "t"), False, True
    if kit.hash2(px * 3, py * 7) > 0.975:
        return "f", True, True
    height = up + BAYER[(py & 3) * 4 + (px & 3)] * 7
    return ("p" if height < 20 else "2" if height < 33 else "1"), False, True


# ---- baking -------------------------------------------------------------------------------------

INKS: list[tuple] = []


def ink(name, value):
    key = (name, value)
    if key not in INKS:
        INKS.append(key)
    return INKS.index(key) + 1  # 0 is empty


def bake(soup, occ, area, hidden_by=None):
    """Planes for a rectangle of pixels, plus the pixels the site animates."""
    x0, y0, x1, y1 = area
    width = x1 - x0
    size = width * (y1 - y0)
    seen: list = [None] * size
    for py in range(y0, y1):
        for px in range(x0, x1):
            samples = []
            for sx, sy in ((0.5, 0.5), (0.25, 0.3), (0.75, 0.3), (0.3, 0.75), (0.7, 0.7)):
                point, _, index, far = soup.hit(ray_start(px + sx, py + sy), AHEAD)
                samples.append((soup.owner[index], point, index, far) if point is not None else None)
            # What covers most of the pixel wins; ties go to its centre.
            votes = Counter(id(s[0]) if s else 0 for s in samples)
            best = max(samples, key=lambda s: votes[id(s[0]) if s else 0])
            if best is None or (hidden_by and _nearer(hidden_by, px, py, best[3])):
                continue
            part, point, index, far = best
            normal = soup.normal(index, point)
            local = part.space.inverted() @ point
            local_normal = (part.space.inverted().to_3x3() @ normal).normalized()
            seen[(py - y0) * width + px - x0] = (part, point, normal, far, part.paint(local, local_normal))

    planes = {name: bytearray(size) for name in ("ink", "thing", "normal", "near", "far", "lamp", "string", "cool")}
    moving = {"screens": [], "stars": [], "leds": [], "bulbs": [], "fans": [], "painting": [],
              "sky": [], "ripple": []}
    for at, found in enumerate(seen):
        if found is None:
            continue
        part, point, normal, far, color = found
        px, py = x0 + at % width, y0 + at // width
        open_sky, lamp, string, cool = lights(point, normal, px * 31 + py * 17, occ)
        string = back_light(normal) if part.thing == "penguin" else max(string, key_light(part.thing, normal))
        kind = color[0]
        if kind == "sky":
            key, star, is_open = sky(color[1], color[2], px, py)
            value = ink("glow", key)
            if star:
                moving["stars"].append([at, round(kit.hash2(px, py) * 628)])
            if is_open:
                moving["sky"].append([at, round(color[1] * 10), round(color[2] * 10)])
        elif kind == "screen":
            value = ink("glow", "b")
            moving["screens"].append([at, color[1], round(color[2] * 1000), round(color[3] * 1000)])
        elif kind == "painting":
            value = ink("glow", "2")
            moving["painting"].append([at, round(color[1] * 10), round(color[2] * 10)])
        elif kind in ("bulb", "led", "fan"):
            value = ink("glow", {"bulb": "y", "led": "f", "fan": "7"}[kind])
            moving[kind + "s"].append([at, round(color[1])])
        elif kind == "glow":
            value = ink("glow", color[1])
        elif kind == "ripple":
            shade = _shade(part, normal, open_sky, 4, seen, at, width, px, py)
            value = ink("leaf", shade)
            if shade > 0:
                moving["ripple"].append([at, round(color[1] * 10)])
        else:
            value = ink(kind, _shade(part, normal, open_sky, color[1], seen, at, width, px, py))
        depth = round(far * DEPTH_UNIT)
        planes["ink"][at] = value
        planes["thing"][at] = owner(part)
        room_normal = Vector((normal.x, -normal.y, normal.z))
        planes["normal"][at] = max(range(256), key=lambda i: NORMALS[i].dot(room_normal))
        planes["near"][at], planes["far"][at] = depth & 255, depth >> 8
        for name, amount in (("lamp", lamp), ("string", string), ("cool", cool)):
            planes[name][at] = round(min(1.0, max(0.0, amount)) * 50) * 5
    return planes, {name: found for name, found in moving.items() if found}


def _nearer(soup, px, py, far):
    point, _, _, other = soup.hit(ray_start(px + 0.5, py + 0.5), AHEAD)
    return point is not None and other < far - 0.05


def _shade(part, normal, open_sky, base, seen, at, width, px, py):
    """The unlit tone: the paint's own, the way it faces, corners and edges."""
    # Inside the shelf and in the folds of the cloth, full corner shadows would only leave stains.
    corner = 1.3 if part.group == "shelf" else 0.6 if part.thing == "shelf" or part.group == "curtain" else 2.7
    value = base + 0.9 * normal.z - 0.35 * normal.x - 0.15 * -normal.y - 0.35 - (1 - open_sky) * corner
    if part.thing == "penguin" or part.group == "cable":  # The light alone gives these their bands.
        value = base
    if part.group in BROAD:
        # Dither only near each step, so flat areas stay clean.
        low = math.floor(value)
        value = low + ((value - low - 0.5) * 2.6 + 0.5 > BAYER[(py & 3) * 4 + (px & 3)])
    else:
        value = round(value)
        # A group named "shelf:book" is shaded apart but shares the outline of "shelf".
        far, outline, family = seen[at][3], False, part.group.split(":")[0]
        for step in (-1, 1, -width, width):
            other = seen[at + step] if 0 <= at + step < len(seen) else None
            if other is None or (other[0].group.split(":")[0] != family and other[3] > far + 0.4):
                outline = True
            elif part.thing != "penguin" and other[0].group == part.group and step in (-1, -width) and other[2].dot(normal) < 0.75 \
                    and normal.z > other[2].z + 0.2:
                value += 1
                break
        if outline:
            return 0
    return max(0, min(7, value))


# ---- what moves ---------------------------------------------------------------------------------

PENGUIN_AT = (15, 60, 0)
CAT_AT = (90, 104, 1.0)
ACTORS = [
    ("curtain", {"still": lambda: scene.curtain(-1), "in": lambda: scene.curtain(-1, 1.0), "out": lambda: scene.curtain(-1, -1.0)}),
    ("plant", {"left": lambda: scene.plant(-1), "still": scene.plant, "right": lambda: scene.plant(1)}),
    ("mug", {"still": scene.mug}),
    ("lamp", {"on": scene.lamp, "off": lambda: scene.lamp(False)}),
    ("jarvis", {str(n): (lambda n: lambda: scene.jarvis(n))(n) for n in range(8)}),
    ("trophy", {"still": scene.trophy}),
    ("cat", {
        **{f"breath{n}": (lambda n: lambda: characters.cat(CAT_AT, breath=n / 3))(n) for n in range(4)},
        "ear": lambda: characters.cat(CAT_AT, ear=True),
        "tail0": lambda: characters.cat(CAT_AT, tail=0.5),
        "tail1": lambda: characters.cat(CAT_AT, tail=1.0),
        "awake": lambda: characters.cat(CAT_AT, awake=True),
    }),
]


# ---- the penguin --------------------------------------------------------------------------------

#: Alejandro's own terminal mascot, one picture per mood, as (file, vertical stretch).
MOODS = {
    "coffee0": ("coffee", 1.0), "coffee1": ("coffee", 1.02), "wave": ("wave", 1.0), "cheer": ("morning", 1.0),
    "night0": ("night", 1.0), "night1": ("night", 1.02),
}
PENGUIN_HEIGHT = 78
#: What he does the rest of the time: watch the night, now and then looking aside.
WATCHING = {
    "watch0": {}, "watch1": {"breath": 1.0}, "aside0": {"look": -30}, "aside1": {"look": 26},
}


def picture(name, stretch):
    """A cut-out picture shrunk to room pixels: colour and coverage, top row first."""
    image = bpy.data.images.load(str(Path(__file__).parent / "penguin" / f"{name}.png"))
    w, h = image.size
    data = np.array(image.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]
    out_h, out_w = round(PENGUIN_HEIGHT * stretch), round(PENGUIN_HEIGHT * w / h)
    rows = np.linspace(0, h, out_h + 1).astype(int)
    cols = np.linspace(0, w, out_w + 1).astype(int)
    small = np.zeros((out_h, out_w, 4), np.float32)
    for r in range(out_h):
        for c in range(out_w):
            cell = data[rows[r]:rows[r + 1], cols[c]:cols[c + 1]].reshape(-1, 4)
            cover = cell[:, 3].mean()
            small[r, c, 3] = cover
            if cover > 0:
                small[r, c, :3] = (cell[:, :3] * cell[:, 3:]).sum(0) / cell[:, 3].sum()
    return small


def material(red, green, blue, height):
    """Which palette ramp and tone a colour of the picture belongs to; height is 1 at its top."""
    light = 0.3 * red + 0.59 * green + 0.11 * blue
    if red - blue > 0.2 and height < 0.6:
        return "gold", 1 + 5 * light
    if red - green > 0.075 and height > 0.62:
        return "love", 0.6 + 7.6 * light
    if light < 0.33:
        return "night", 1 + 8 * light
    if light > 0.74 and height > 0.5:
        return "paper", 5.6
    return "down", 0.2 + 3.7 * light


def bake_picture(name, stretch, occ, area):
    small = picture(name, stretch)
    rows, cols = small.shape[:2]
    solid = np.pad(small[:, :, 3] > 0.5, 1)
    # Inflate the silhouette: how round the body is at each pixel gives its direction.
    deep = np.zeros(solid.shape, np.float32)
    left = solid.copy()
    while left.any():
        deep += left
        left = left & np.roll(left, 1, 0) & np.roll(left, -1, 0) & np.roll(left, 1, 1) & np.roll(left, -1, 1)
    bulge = np.sqrt(1 - (1 - np.minimum(deep / 15, 1)) ** 2) * 15
    for _ in range(4):
        bulge = (bulge + np.roll(bulge, 1, 0) + np.roll(bulge, -1, 0) + np.roll(bulge, 1, 1) + np.roll(bulge, -1, 1)) / 5
    down, across = np.gradient(bulge)

    x0, y0, x1, y1 = area
    width = x1 - x0
    planes = {key: bytearray(width * (y1 - y0)) for key in ("ink", "thing", "normal", "near", "far", "lamp", "string", "cool")}
    base = P(*PENGUIN_AT)
    foot_x, foot_y = round(OX + base.dot(RIGHT) * SCALE * math.sqrt(2)), round(OY - base.dot(UP) * SCALE * math.sqrt(2))
    for r in range(rows):
        for c in range(cols):
            if not solid[r + 1, c + 1]:
                continue
            px, py = foot_x - cols // 2 + c, foot_y + 4 - rows + r
            ramp, tone = material(*small[r, c, :3], 1 - r / rows)
            edge = not (solid[r, c + 1] and solid[r + 2, c + 1] and solid[r + 1, c] and solid[r + 1, c + 2])
            shade = 0 if edge else max(0, min(7, round(tone)))
            normal = (RIGHT * float(-across[r + 1, c + 1]) + UP * float(down[r + 1, c + 1]) - AHEAD * 0.9).normalized()
            start = ray_start(px + 0.5, py + 0.5)
            point = base + RIGHT * ((px - foot_x) / SCALE / math.sqrt(2)) + Vector((0, 0, (foot_y - py) / SCALE / math.sqrt(2) / UP.z))
            far = (point - start).dot(AHEAD)
            _, lamp, string, cool = lights(point, normal, px * 31 + py * 17, occ)
            string = max(string, key_light("penguin", normal))
            at = (py - y0) * width + px - x0
            depth = round(far * DEPTH_UNIT)
            planes["ink"][at], planes["thing"][at] = ink(ramp, shade), THINGS.index("penguin")
            room_normal = Vector((normal.x, -normal.y, normal.z))
            planes["normal"][at] = max(range(256), key=lambda i: NORMALS[i].dot(room_normal))
            planes["near"][at], planes["far"][at] = depth & 255, depth >> 8
            for key, amount in (("lamp", lamp), ("string", string), ("cool", cool)):
                planes[key][at] = round(min(1.0, max(0.0, amount)) * 50) * 5
    return planes


def model(build):
    first = len(kit.PARTS)
    build()
    bpy.context.view_layer.update()
    return kit.PARTS[first:]


def bounds(parts):
    xs, ys = [], []
    graph = bpy.context.evaluated_depsgraph_get()
    for part in parts:
        obj = part.obj.evaluated_get(graph)
        for corner in obj.bound_box:
            point = obj.matrix_world @ Vector(corner)
            xs.append(OX + point.dot(RIGHT) * SCALE * math.sqrt(2))
            ys.append(OY - point.dot(UP) * SCALE * math.sqrt(2))
    return (max(0, int(min(xs)) - 2), max(0, int(min(ys)) - 2), min(W, int(max(xs)) + 3), min(H, int(max(ys)) + 3))


def main():
    out, *blend = sys.argv[sys.argv.index("--") + 1:]
    began = time.time()
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj)

    still = model(scene.static_scene)
    frames = {name: {frame: model(build) for frame, build in builds.items()} for name, builds in ACTORS}
    resting = {name: next(iter(found.values())) for name, found in frames.items()}
    resting["plant"] = frames["plant"]["still"]
    if blend:
        shown = {id(p.obj) for p in still} | {id(p.obj) for parts in resting.values() for p in parts}
        for part in kit.PARTS:
            part.obj.hide_viewport = part.obj.hide_render = id(part.obj) not in shown
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(blend[0]).resolve()))
        for part in kit.PARTS:
            part.obj.hide_viewport = False
        bpy.context.view_layer.update()

    solid = [p for p in still if p.group not in ("view", "cable")]
    ground = Soup(still)

    def occluders(extra, skip=None):
        """Shadow casters: the still room, the moving things at rest and `extra`."""
        moving = [p for name, parts in resting.items() if name != skip for p in parts]
        every = Soup(solid + moving + extra)
        no_lamp = Soup([p for p in solid + moving + extra if p.thing != "lamp"])
        no_screens = Soup([p for p in solid + moving + extra if p.group not in ("screen0", "screen1", "keyboard")])
        return {"all": Occluders(every), "lamp": Occluders(no_lamp), "screens": Occluders(no_screens)}

    print(f"modelled {len(kit.PARTS)} parts in {time.time() - began:.0f}s", flush=True)
    planes, moving = bake(ground, occluders([]), (0, 0, W, H))
    chunks = [planes]
    print(f"room {time.time() - began:.0f}s", flush=True)

    actors = []
    for name, found in frames.items():
        area = bounds([p for parts in found.values() for p in parts])
        entry = {"name": name, "left": area[0], "top": area[1], "width": area[2] - area[0], "height": area[3] - area[1],
                 "frames": list(found)}
        shadows = occluders(resting[name], skip=name)
        for parts in found.values():
            chunks.append(bake(Soup(parts), shadows, area, hidden_by=ground)[0])
        actors.append(entry)
        print(f"{name} {entry['width']}x{entry['height']} x{len(found)} {time.time() - began:.0f}s", flush=True)

    base = P(*PENGUIN_AT)
    middle, foot = OX + base.dot(RIGHT) * SCALE * math.sqrt(2), OY - base.dot(UP) * SCALE * math.sqrt(2)
    area = (int(middle) - 46, int(foot) - 98, int(middle) + 46, int(foot) + 20)
    shadows = occluders([])
    for name, stretch in MOODS.values():
        chunks.append(soften(bake_picture(name, stretch, shadows, area), area[2] - area[0], 3))
    for pose in WATCHING.values():
        parts = model(lambda pose=pose: characters.penguin_from_behind(PENGUIN_AT, **pose))
        chunks.append(soften(bake(Soup(parts), shadows, area, hidden_by=ground)[0], area[2] - area[0]))
    actors.append({"name": "penguin", "left": area[0], "top": area[1], "width": area[2] - area[0],
                   "height": area[3] - area[1], "frames": [*MOODS, *WATCHING]})
    print(f"penguin {time.time() - began:.0f}s", flush=True)

    header = json.dumps({
        "width": W, "height": H, "scale": SCALE, "ox": OX, "oy": OY, "far": FAR, "depthUnit": DEPTH_UNIT,
        "things": THINGS, "inks": INKS, "lampLight": scene.LAMP_LIGHT, "actors": actors, "moving": moving,
    }, separators=(",", ":")).encode()
    data = b"".join(bytes(plane) for planes in chunks for plane in planes.values())
    packed = gzip.compress(struct.pack("<I", len(header)) + header + data, 9, mtime=0)
    Path(out).write_bytes(packed)
    print(f"{out}: {len(packed) / 1024:.0f} KB ({len(data) / 1024:.0f} KB raw), {time.time() - began:.0f}s")


main()
