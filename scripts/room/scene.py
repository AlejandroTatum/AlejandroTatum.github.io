"""Everything in the room that stays still, plus the small props that move.

Room coordinates: x runs down the right wall, y down the left wall, z up.
"""
import math
import random

from mathutils import Matrix, Vector

from kit import Kit, P, flat, glow, hash2, turn

FLOOR = 144
WALL = 68
SLAB = 4
WINDOW = {"y": 58, "half": 19, "sill": 25, "spring": 43}
#: Pixels per unit of height, as in bake.py.
RISE = 1.5 * math.sqrt(1.5)
LAMP_AT = (108, 13)
LAMP_LIGHT = (101, 21, 37)
SCREEN_LIGHT = (60, 24, 38)
DESK_TOP = 23


#: Where the cable of bulbs is nailed: (along the wall, height, how much it sags up to the next nail).
#: It runs taut above the painting, the curtain rail and the pennant, and loose everywhere else.
NAILS = {"y": [(0, 66.6, 2.2), (31, 67.2, 0.5), (89, 67.2, 4.6), (144, 66.6, 0)],
         "x": [(0, 66.6, 4.2), (30, 67.3, 0), (84, 66.4, 3.8), (114, 66.4, 4.4), (144, 66.6, 0)]}


def hang(along, wall):
    """Height of the cable of bulbs."""
    for (a, high, sag), (b, low, _) in zip(NAILS[wall], NAILS[wall][1:]):
        if along <= b:
            t = (along - a) / (b - a)
            return high + (low - high) * t - sag * 4 * t * (1 - t)
    return NAILS[wall][-1][1]


BULBS = [spot for n in range(15) for along in [5 + n * 9.6]
         for spot in ((0.9, along, hang(along, "y") - 1.9), (along, 0.9, hang(along, "x") - 1.9))]


def in_window(y, z):
    """Distance inside the arched opening, negative outside."""
    dy = abs(y - WINDOW["y"])
    if z < WINDOW["spring"]:
        return min(WINDOW["half"] - dy, z - WINDOW["sill"])
    return WINDOW["half"] - math.hypot(dy, z - WINDOW["spring"])


# ---- shell --------------------------------------------------------------------------------------

def planks(p, n):
    x, y = p.x, -p.y
    if n.z < 0.5:
        return ("wood", 3 if p.z > -1.2 else 1)
    row = math.floor(y / 9)
    in_row = y - row * 9
    along = x + hash2(row, 3) * 60
    board = math.floor(along / 52)
    in_board = along - board * 52
    if in_row < 0.7 or in_board < 0.7:
        return ("wood", 0)
    if 4 < in_row < 5 and (1.6 < in_board < 2.6 or in_board > 50.4):
        return ("wood", 1)
    grain = -1 if hash2(math.floor(x / 6) + row * 31, math.floor(in_row / 1.1)) > 0.88 else 0
    tone = hash2(row, board)
    if tone > 0.3 and math.hypot((in_board - 14 - tone * 20) / 2.2, in_row - 3 - tone * 3) < 0.9:
        return ("wood", 1)  # a knot
    # The 0.4 lands flat boards on a whole tone: only the light dithers.
    return ("wood", 0.4 + (3 if tone > 0.55 else 2) + grain + (1 if in_row < 1.5 and tone > 0.35 else 0))


def bricks(seed, axis):
    def paint(p, n):
        along, z = (-p.y if axis == "y" else p.x), p.z
        flat_face = n.x > 0.5 if axis == "y" else -n.y > 0.5
        if n.z > 0.5:
            return ("wall", 5)
        if not flat_face:
            return ("wall", 2)
        row = math.floor((WALL - z) / 5.8)
        shifted = along + (8 if row % 2 else 0)
        in_brick, in_row = shifted % 16, (WALL - z) % 5.8
        tone = hash2(math.floor(shifted / 16) + seed, row)
        if in_row < 0.8 or in_brick < 0.8:
            return ("wall", 1)
        return ("wall", (2 if tone < 0.22 else 3) + (1 if in_row < 1.6 and tone > 0.6 else 0))
    return paint


def shell():
    k = Kit("floor")
    k.box(P(0, 0, -SLAB), P(FLOOR, FLOOR, 0), planks)
    right = Kit("wall-right")
    right.box(P(-5, -5, -SLAB), P(FLOOR, 0, WALL), bricks(40, "x"))

    # The left wall is a grid with the arched opening cut out of it.
    left = Kit("wall-left")
    verts, faces, step = [], [], 1.0
    cols, rows = int(FLOOR / step), int((WALL + SLAB) / step)
    for r in range(rows + 1):
        for c in range(cols + 1):
            verts.append(P(0, c * step, -SLAB + r * step))
    for r in range(rows):
        for c in range(cols):
            if in_window((c + 0.5) * step, -SLAB + (r + 0.5) * step) > 0:
                continue
            i = r * (cols + 1) + c
            faces.append((i, i + cols + 1, i + cols + 2, i + 1))
    left.poly(verts, faces, bricks(5, "y"))
    left.box(P(-5, 0, WALL - 0.02), P(0, FLOOR, WALL), bricks(5, "y"))
    left.box(P(-5, FLOOR - 0.02, -SLAB), P(0, FLOOR, WALL), bricks(5, "y"))
    # Skirting boards.
    trim = Kit("skirting")
    trim.box(P(0, 0, 0), P(1.4, FLOOR, 5.5), flat("wood", 3))
    trim.box(P(0, 0, 0), P(FLOOR, 1.4, 5.5), flat("wood", 3))


# ---- window -------------------------------------------------------------------------------------

def night(p, n):
    """The view: a snowy ridge under the moon, dark hills and a sleeping town."""
    across = WINDOW["y"] + 28 - (-p.y) - 8
    up = p.z - WINDOW["sill"] + 1
    return ("sky", across, up)


def window():
    view = Kit("view", "window")
    view.poly([P(-4, 32, 18), P(-4, 84, 18), P(-4, 84, 66), P(-4, 32, 66)], [(0, 1, 2, 3)], night)
    k = Kit("window", "window")
    w = WINDOW
    arch = [(w["y"] - w["half"], w["sill"]), (w["y"] - w["half"], w["spring"])]
    arch += [(w["y"] - w["half"] * math.cos(a), w["spring"] + w["half"] * math.sin(a))
             for a in (math.pi * i / 16 for i in range(1, 16))]
    arch += [(w["y"] + w["half"], w["spring"]), (w["y"] + w["half"], w["sill"])]
    for (y0, z0), (y1, z1) in zip(arch, arch[1:]):
        k.tube([P(0.4, y0, z0), P(0.4, y1, z1)], 1.7, flat("metal", 5))
    k.box(P(-2.4, w["y"] - 0.7, w["sill"]), P(-1.0, w["y"] + 0.7, w["spring"] + w["half"]), flat("metal", 2))
    k.box(P(-2.4, w["y"] - w["half"], w["spring"] - 0.7), P(-1.0, w["y"] + w["half"], w["spring"] + 0.7), flat("metal", 2))
    k.box(P(-4, w["y"] - 23, w["sill"] - 3), P(6, w["y"] + 23, w["sill"] - 0.6), flat("wood", 5), bevel=0.5)
    k.box(P(0, w["y"] - 21, w["sill"] - 5), P(2.4, w["y"] + 21, w["sill"] - 3), flat("wood", 3))
    # A small cactus at the end of the sill, clear of the view.
    x, y, z = 3.6, w["y"] - 19.4, w["sill"] - 0.6
    pot = Kit("cactus", "window")
    pot.lathe(P(x, y, z), [(1.5, 0), (2.0, 2.4), (2.2, 2.4), (2.2, 3.2), (0.2, 3.2)], flat("love", 5))
    pot.ball(P(x, y, z + 5.2), (1.5, 1.5, 2.6), lambda p, n: ("leaf", 6))
    pot.ball(P(x, y, z + 8.0), 0.7, flat("love", 7))

    rail = Kit("rail")
    rail.tube([P(2.6, w["y"] - 31, 64), P(2.6, w["y"] + 31, 64)], 0.8, flat("wood", 4))
    for y in (w["y"] - 31, w["y"] + 31):
        rail.ball(P(2.6, y, 64), 1.6, flat("metal", 5))
    curtain(1)


def curtain(side, sway=0.0):
    """Gathered at one side of the opening; the loose end below the tie moves with the draught."""
    near, tie, top, drop, folds = WINDOW["y"] + side * 21, 45.0, 63.5, 41, 3

    def waist(z):
        return 5.2 + 3.4 * abs((top - z) / drop - 0.42) ** 0.8 * 2

    def adrift(z):
        return sway * max(0.0, tie - z) / 18

    def paint(p, n):
        if abs(p.z - tie) < 1.2:
            return ("gold", 5)
        fold = (side * (-p.y - near - adrift(p.z)) + 1.5) / waist(p.z) * folds % 1
        return ("iris", 2 if fold < 0.3 else 5 if 0.5 < fold < 0.8 or p.z < 24 else 4)

    verts, faces, cols, rows = [], [], 24, 14
    for r in range(rows + 1):
        z = top - r / rows * drop
        for c in range(cols + 1):
            s = c / cols
            verts.append(P(2.6 + 0.4 * math.sin(s * folds * 2 * math.pi), near + side * (s * waist(z) - 1.5) + adrift(z), z))
    for r in range(rows):
        for c in range(cols):
            i = r * (cols + 1) + c
            faces.append((i, i + cols + 1, i + cols + 2, i + 1))
    Kit("curtain").poly(verts, faces, paint, smooth=True)


# ---- on the walls -------------------------------------------------------------------------------

def walls():
    painting = Kit("painting", "painting")
    painting.box(P(0, 5, 29), P(1.8, 29, 59), lambda p, n: ("gold", 5 if (p.y + p.z) % 5 > 1 else 3), bevel=0.4)
    painting.poly([P(1.9, 7, 31), P(1.9, 27, 31), P(1.9, 27, 57), P(1.9, 7, 57)], [(0, 1, 2, 3)],
                  lambda p, n: ("painting", 27 + p.y, 57 - p.z))

    portrait = Kit("portrait", "portrait")
    portrait.box(P(120, 0, 31), P(139, 1.6, 53), flat("wood", 6), bevel=0.4)

    def likeness(p, n):
        x, z = p.x - 129.5, p.z - 42
        if abs(x) > 7.6 or abs(z) > 9:
            return ("paper", 6)
        if z < -5.2:
            if abs(x) < 1.5:
                return ("paper", 7)
            return ("leaf", 2) if abs(x) < 6.4 else ("iris", 4)
        face = math.hypot(x / 4.3, (z - 0.2) / 5.0)
        hair = math.hypot(x / 5.3, (z - 3.4) / 4.2) < 1
        if hair and (z > 2.9 + 0.7 * math.sin(x * 1.7) or abs(x) > 4):
            return ("night", 1)
        if face < 1:
            if abs(z - 1.1) < 1.5 and 0.7 < abs(x) < 3.9:
                ring = abs(z - 1.1) > 0.85 or abs(abs(x) - 2.3) > 1.0
                return ("night", 0) if ring or abs(abs(x) - 2.3) < 0.45 else ("gold", 7)
            if abs(z + 2.4) < 0.5 and abs(x) < 1.4:
                return ("paper", 7)
            return ("gold", 6)
        return ("iris", 4)

    portrait.poly([P(121.5, 1.7, 32.5), P(137.5, 1.7, 32.5), P(137.5, 1.7, 51.5), P(121.5, 1.7, 51.5)], [(0, 1, 2, 3)],
                  likeness)

    # The association's pennant, with a ripple.
    letters = [".#. .## ###", "#.# #.. #.#", "### .#. #.#", "#.# ..# #.#", "#.# ##. ###"]

    def cloth(p, n):
        u, v = p.x - 34, p.z - 57.4
        if u < 2.6:
            return ("gold", 6)
        col, row = math.floor((u - 4.6) / 1.9), 2 - round(v / 1.4)
        if 0 <= row < 5 and 0 <= col < 11 and letters[row][col] == "#":
            return ("paper", 7)
        return ("ripple", u)

    verts, faces, cols = [], [], 26
    for c in range(cols + 1):
        t = c / cols
        x, half, y = 34 + 48 * t, 7.4 * (1 - t * 0.94), 1.2 + 0.7 * math.sin(t * 9)
        verts += [P(x, y, 57.4 - half), P(x, y, 57.4 + half)]
    for c in range(cols):
        faces.append((2 * c, 2 * c + 1, 2 * c + 3, 2 * c + 2))
    Kit("pennant", "pennant").poly(verts, faces, cloth, smooth=True)

    cable = Kit("cable")
    for wall in ("y", "x"):
        line = [P(0.8, a, hang(a, wall)) if wall == "y" else P(a, 0.8, hang(a, wall)) for a in range(0, FLOOR + 1, 3)]
        cable.tube(line, 0.5, flat("metal", 4))
    for n, (x, y, z) in enumerate(BULBS):
        # Each bulb is drawn on whole pixels, so that all of them have the same shape.
        across = round(1.5 * (x - y)) / 1.5
        x, y = (x, x - across) if n % 2 == 0 else (y + across, y)
        z = (0.75 * (x + y) - round(0.75 * (x + y) - z * RISE)) / RISE
        cable.ball(P(x, y, z), (0.95, 0.95, 1.35), (lambda i: lambda p, n: ("bulb", i, 0))(n))
        cable.ball(P(x, y, z + 1.5), (0.6, 0.6, 0.5), flat("metal", 2))


# ---- bookshelf ----------------------------------------------------------------------------------

def shelf():
    k = Kit("shelf", "shelf")
    x1, y0, y1, height = 17, 92, 136, 58
    wood = flat("wood", 4)
    k.box(P(0, y0, 0), P(1.5, y1, height), flat("wood", 1))
    k.box(P(0, y0, 0), P(x1, y0 + 2, height), wood)

    def side(p, n):
        """Frame and panels on the side that faces the visitor."""
        if -n.y < 0.5:
            return ("wood", 4)
        x, z = p.x, p.z
        low = 3 if z < 29 else 31
        edge = min(x - 3, x1 - 3 - x, z - low - 1.5, low + 23.5 - z)
        if edge < 0:
            return ("wood", 4)
        if edge < 0.9:
            return ("wood", 1 if x - 3 < 0.9 or low + 23.5 - z < 0.9 else 5)
        streak = hash2(math.floor(x / 1.4), math.floor(z / 9 + hash2(math.floor(x / 1.4), low) * 5))
        return ("wood", 2 if streak > 0.72 else 3)

    k.box(P(0, y1 - 2, 0), P(x1, y1, height), side)
    k.box(P(-0.5, y0 - 1, height - 2), P(x1 + 1, y1 + 1, height), flat("wood", 5), bevel=0.4)
    k.box(P(0, y0, 0), P(x1 - 1, y1, 3), flat("wood", 3))
    bays = [3 + n * 13.4 for n in range(4)]
    for floor in bays[1:]:
        k.box(P(0, y0 + 2, floor - 1.4), P(x1 - 0.6, y1 - 2, floor), flat("wood", 5))

    rng = random.Random(7)
    ramps = ["love", "iris", "leaf", "gold", "paper", "night", "love", "iris"]
    for bay, floor in enumerate(bays):
        y, last = y1 - 3, ""
        stop = {1: y0 + 21, 2: y0 + 13}.get(bay, y0 + 3)
        while y > stop + 2.4:
            width = rng.uniform(1.9, 3.6)
            tall, deep = rng.uniform(7.2, 10.6), rng.uniform(9.5, 12.5)
            ramp, shade = rng.choice([r for r in ramps if r != last]), rng.choice([5, 6, 6])
            last = ramp
            tilt = turn("X", rng.choice([0, 0, 0, 0, -9]))
            band = rng.uniform(0.6, 0.85)

            style = hash2(round(y * 10), bay)

            def spine(p, n, ramp=ramp, shade=shade, low=floor, tall=tall, band=band, near=y - width, style=style):
                t = (p.z - low) / tall
                if n.z > 0.6:
                    return (ramp, 3)
                # A dark joint between books, then a plain spine, one with a band or one with a label.
                if -p.y - near < 0.6:
                    return (ramp, 1)
                if style > 0.65 and abs(t - band) < 0.07:
                    return ("gold", 6) if ramp != "gold" else ("love", 4)
                if style < 0.3 and abs(t - 0.6) < 0.16:
                    return ("paper", 5) if ramp != "paper" else ("love", 5)
                return (ramp, shade)

            Kit("shelf:book", "shelf").box(P(2, y - width, floor), P(2 + deep, y, floor + tall), spine, bevel=0.25, rot=tilt,
                                      pivot=P(2, y, floor))
            y -= width + (1.5 if rng.random() > 0.86 else 0.12)

    # A dev board standing on the second bay, as in the previous room.
    floor = bays[1]
    board = Kit("board", "shelf")

    def pcb(p, n):
        y, z = -p.y - (y0 + 4), p.z - floor
        if z < 1.6 or z > 8.2:
            return ("gold", 6) if math.floor(y * 1.2) % 2 else ("leaf", 2)
        return ("leaf", 4)

    board.box(P(9, y0 + 4, floor), P(10, y0 + 19, floor + 9.6), pcb)
    board.box(P(10, y0 + 5, floor + 2.6), P(11.4, y0 + 10.4, floor + 7.2), flat("metal", 6), bevel=0.3)
    board.box(P(10, y0 + 13, floor + 3.4), P(10.9, y0 + 16.4, floor + 6.6), flat("night", 1))
    for n, z in enumerate((2.6, 4.6, 6.6)):
        board.ball(P(10.3, y0 + 18, floor + z), 0.75, (lambda i: lambda p, nn: ("led", i, 0))(n))
    # A small globe and a leaning frame give the shelves some air.
    globe = Kit("globe", "shelf")
    globe.ball(P(9, y0 + 8, bays[2] + 5.6), 4.2, lambda p, n: ("gold", 5) if math.sin(p.y * 1.1 + p.z * 0.5) + math.sin(p.z * 1.3) > 0.7 else ("leaf", 5))
    globe.lathe(P(9, y0 + 8, bays[2]), [(2.6, 0), (2.4, 0.7), (0.5, 1.2), (0.5, 2)], flat("gold", 5))


# ---- desk ---------------------------------------------------------------------------------------

def desk():
    k = Kit("desk")

    def grain(p, n):
        if n.z < 0.5:
            return ("wood", 4)
        return ("wood", 2 if hash2(math.floor(p.x / 9), math.floor(-p.y / 1.6)) > 0.76 else 3)

    k.box(P(12, 1, DESK_TOP - 2.6), P(118, 39, DESK_TOP), grain, bevel=0.7)
    for x, y in ((15, 4), (15, 33)):
        k.box(P(x, y, 0), P(x + 3.4, y + 3.4, DESK_TOP - 2.6), flat("wood", 4), bevel=0.4)
    drawers = Kit("drawers")
    drawers.box(P(92, 4, 1.4), P(116, 36, DESK_TOP - 2.6), flat("wood", 3), bevel=0.4)
    for n in range(3):
        z = 2.2 + n * 6.2
        drawers.box(P(93, 35.8, z), P(115, 37.2, z + 5.4), flat("wood", 5), bevel=0.4)
        drawers.tube([P(101.5, 38.2, z + 3), P(106.5, 38.2, z + 3)], 0.55, flat("gold", 6))

    # The PC, two lit fans behind its glass.
    pc = Kit("pc")
    pc.box(P(68, 8, 0.8), P(86, 34, 19.4), flat("night", 3), bevel=0.6)

    def glass(p, n):
        u, v = p.x - 77, p.z
        middle = 5.6 if v < 10.1 else 14.6
        far = math.hypot(u, v - middle)
        if 2.7 < far < 4.1:
            return ("fan", math.degrees(math.atan2(v - middle, u)) + (0 if middle < 10 else 120), 0)
        return ("night", 2 if far < 1.3 else 0)

    pc.poly([P(69.2, 34.1, 1.6), P(84.8, 34.1, 1.6), P(84.8, 34.1, 18.6), P(69.2, 34.1, 18.6)], [(0, 1, 2, 3)], glass)

    pad = Kit("pad")
    pad.box(P(28, 20, DESK_TOP), P(82, 37, DESK_TOP + 0.5), lambda p, n: ("iris", 2 if 29 < p.x < 81 and 21 < -p.y < 36 else 4))

    for m, x0 in enumerate((19, 62)):
        s = Kit(f"screen{m}", "screens")
        mid = x0 + 20
        s.box(P(mid - 7, 6, DESK_TOP), P(mid + 7, 17, DESK_TOP + 0.9), flat("metal", 4), bevel=0.4)
        s.box(P(mid - 1.6, 8.4, DESK_TOP), P(mid + 1.6, 10.4, DESK_TOP + 13), flat("metal", 3), bevel=0.3)
        s.box(P(x0, 10.4, DESK_TOP + 5.5), P(x0 + 40, 12.6, DESK_TOP + 28.5), flat("night", 3), bevel=0.6)
        s.poly([P(x0 + 1.3, 12.7, DESK_TOP + 6.9), P(x0 + 38.7, 12.7, DESK_TOP + 6.9), P(x0 + 38.7, 12.7, DESK_TOP + 27.4),
                P(x0 + 1.3, 12.7, DESK_TOP + 27.4)], [(0, 1, 2, 3)],
               (lambda i, x: lambda p, n: ("screen", i, (p.x - x - 1.3) / 37.4, 1 - (p.z - DESK_TOP - 6.9) / 20.5))(m, x0))

    keys = Kit("keyboard")
    keys.box(P(33, 22.5, DESK_TOP + 0.5), P(65, 33.5, DESK_TOP + 1.9), flat("night", 2), bevel=0.4)
    for r in range(4):
        for c in range(12):
            if r == 3 and 3 <= c <= 7:
                if c == 3:
                    keys.box(P(41.8, 31.0, DESK_TOP + 1.8), P(54.4, 33.0, DESK_TOP + 3.1), flat("paper", 5), bevel=0.25)
                continue
            accent = (r, c) in ((0, 0), (2, 11), (3, 11))
            x, y = 33.8 + c * 2.58, 23.2 + r * 2.6
            keys.box(P(x, y, DESK_TOP + 1.8), P(x + 2.1, y + 2.1, DESK_TOP + 3.1),
                     flat("love", 5) if accent else flat("paper", 5 if (r + c) % 5 else 4), bevel=0.25)
    mouse = Kit("mouse")
    mouse.ball(P(73.5, 28.5, DESK_TOP + 1.2), (2.7, 3.9, 1.7), lambda p, n: ("paper", 2 if abs(p.x - 73.5) < 0.35 and -p.y < 28.5 else 6))

    # A notebook with a pen, and a figure of what a small stack of paper costs a flat desk.
    notes = Kit("notes")
    notes.box(P(84, 24, DESK_TOP), P(93, 36, DESK_TOP + 1.1), flat("love", 4), bevel=0.2, rot=turn("Z", 12))
    notes.box(P(84.6, 24.6, DESK_TOP + 1.1), P(92.4, 35.4, DESK_TOP + 1.5), flat("paper", 5), rot=turn("Z", 12))
    notes.tube([P(85, 34, DESK_TOP + 2), P(91, 27, DESK_TOP + 2)], 0.45, flat("gold", 6))


def desk_life():
    """What gathers on and around the desk of someone who works here every night."""
    # Headphones on their stand.
    x, y, z = 112.5, 31.5, DESK_TOP
    stand = Kit("stand")
    stand.lathe(P(x, y, z), [(2.6, 0), (2.6, 0.8), (0.6, 1.0)], flat("wood", 5))
    stand.tube([P(x, y, z + 0.8), P(x, y, z + 9.4)], 0.6, flat("wood", 6))
    phones = Kit("headphones")
    arc = [(-3.3, 4.6), (-3.4, 8.0), (-1.9, 10.6), (0, 11.2), (1.9, 10.6), (3.4, 8.0), (3.3, 4.6)]
    phones.tube([P(x + a * 0.71, y - a * 0.71, z + up) for a, up in arc], 0.75, flat("metal", 6))
    for side in (-1, 1):
        phones.ball(P(x + side * 2.4, y - side * 2.4, z + 4.4), (1.5, 1.5, 2.2), flat("iris", 6))

    # Notes stuck under the first monitor.
    for left, ramp in ((47.2, "gold"), (52.0, "love")):
        Kit("notes-" + ramp, "screens").box(P(left, 12.7, DESK_TOP + 3.0), P(left + 3.4, 13.0, DESK_TOP + 6.6), flat(ramp, 6))

    # Loja grows the coffee: a paper bag of it, folded shut, beside the mug.
    def paper(p, n):
        up = p.z - DESK_TOP
        if 6.6 < up < 7.4:
            return ("gold", 2)
        if up < 6 and math.hypot((p.x - 15) / 1.3, (up - 3.4) / 1.6) < 1:
            return ("gold", 1)
        return ("gold", 5)

    Kit("coffee").box(P(12.6, 13.4, DESK_TOP), P(17.4, 16.8, DESK_TOP + 9), paper)

    # The socket the lamp is plugged into.
    wall = Kit("socket")
    wall.box(P(129, 0, 13), P(135, 0.8, 18), flat("paper", 4))
    wall.box(P(130.4, 0.8, 14.4), P(132.4, 2.0, 16.6), flat("night", 2))
    Kit("cable").tube([P(131.4, 2.0, 15.4), P(131, 2.6, 7), P(126, 2.4, 5.8), P(119, 2.2, 5.8)], 0.5, flat("metal", 5))


def chair():
    k = Kit("chair")
    cx, cy = 58, 62
    for n in range(5):
        a = math.radians(72 * n + 20)
        end = P(cx + 11 * math.cos(a), cy + 11 * math.sin(a), 2.6)
        k.tube([P(cx, cy, 4.4), end], [1.5, 1.0], flat("metal", 3))
        k.ball(end + Vector((0, 0, -1.3)), 1.5, flat("night", 1))
    k.tube([P(cx, cy, 3.5), P(cx, cy, 14)], 1.3, flat("metal", 5))
    space = Matrix.Translation(P(cx, cy, 0)) @ turn("Z", 24)
    s = Kit("chair", "none", space)
    s.blob([((x, y, 15.8), (5.6, 5.4, 2.3)) for x in (-5, 0, 5) for y in (-4.6, 0.6, 5)], flat("love", 4), relax=8)
    # The back stands on the visitor's left, so the desk stays in view.
    back = [((-11.6 - 0.10 * (z - 24), y, z), (1.9, 4.6, 4.4)) for y in (-4.6, 0, 4.6) for z in (23.5, 28.5, 33.5, 38)]
    s.blob(back, lambda p, n: ("love", 2 if abs(p.z - 30.5) < 0.5 or abs(p.y) < 0.4 else 4), relax=8)
    s.tube([(-7, 0, 14), (-12.4, 0, 17), (-12.8, 0, 26)], 1.2, flat("metal", 3))
    for side in (-1, 1):
        s.tube([(-1, side * 9.6, 15), (-1.4, side * 11, 20.5), (0.5, side * 11, 22.6)], 0.9, flat("metal", 3))
        s.blob([((x, side * 11, 23.4), (2.4, 1.7, 1.0)) for x in (-3, 0, 3)], flat("night", 2))


# ---- floor --------------------------------------------------------------------------------------

def rug():
    cx, cy, r = 90, 104, 35

    def weave(p, n):
        x, y = p.x - cx, -p.y - cy
        inset = r - math.hypot(x, y)
        wedge = math.floor((math.atan2(y, x) + math.pi) * 28 / (2 * math.pi)) % 2
        if inset < 2.6:
            return ("iris", 5)
        if inset < 4.0:
            return ("iris", 2)
        if inset < 9.5:
            zig = abs(((math.atan2(y, x) * 14 / math.pi) % 1) - 0.5) * 2
            return ("love", 5) if (inset - 4) / 5.5 < zig else ("love", 2)
        if inset < 11:
            return ("iris", 5)
        if inset < 13.5:
            return ("gold", 4) if wedge else ("iris", 2)
        return ("iris", 3 if (math.floor(x) + math.floor(y) * 2) % 5 else 4)

    k = Kit("rug")
    k.lathe(P(cx, cy, 0), [(r, 0), (r, 0.7), (r - 0.4, 1.0)], weave, segments=64)


def crate():
    k = Kit("crate")
    x0, x1, y0, y1 = 112, 136, 58, 82
    for n in range(3):
        z = 0.4 + n * 3.7
        k.box(P(x0, y1 - 1.4, z), P(x1, y1, z + 3.1), flat("wood", 5), bevel=0.25)
        k.box(P(x1 - 1.4, y0, z), P(x1, y1, z + 3.1), flat("wood", 4), bevel=0.25)
    for n in range(5):
        y = y0 + n * 4.85
        k.box(P(x0, y, 11.2), P(x1, y + 4.3, 12.4), flat("wood", 4), bevel=0.25)
    k.box(P(x0 + 1.5, y0 + 1.5, 0), P(x1 - 1.5, y1 - 1.5, 11.2), flat("wood", 0))
    for x, y in ((x1 - 2.4, y1 + 0.1), (x0, y1 + 0.1)):
        k.box(P(x, y - 0.3, 0.2), P(x + 2.4, y + 0.6, 11.2), flat("wood", 6), bevel=0.2)
    # A cheesecake on its stand, for El Horno del Pingüino.
    x, y, z = 124, 70, 12.4
    cake = Kit("cake", "cake")
    cake.lathe(P(x, y, z), [(4.4, 0), (1.3, 1.4), (1.3, 5.0), (9.6, 6.0), (9.6, 6.9)], flat("paper", 5), segments=36)

    def slice_of(p, n):
        if p.z < z + 8.6:
            return ("gold", 3)
        if p.z > z + 13.2 + 0.7 * math.sin(math.atan2(p.y + y, p.x - x) * 9):
            return ("love", 5)
        return ("cream", 5)

    cake.lathe(P(x, y, z + 6.9), [(8.0, 0), (8.0, 7.4), (7.6, 8.0)], slice_of, segments=36)
    for n in range(8):
        a = 2 * math.pi * n / 8
        cake.ball(P(x + 5.4 * math.cos(a), y + 5.4 * math.sin(a), z + 15.6), 1.5, flat("love", 6))
    cake.ball(P(x, y, z + 15.8), 1.9, flat("love", 6))
    cake.ball(P(x + 1.2, y - 0.6, z + 17.4), (1.4, 0.8, 0.4), flat("leaf", 6))


def floor_life():
    """Small things left on the floor."""
    # The backpack, dropped by the shelf.
    space = Matrix.Translation(P(41, 129, 0)) @ turn("Z", 38) @ turn("X", 6)
    bag = Kit("backpack", "none", space)

    def cloth(p, n):
        if abs(p.x) > 2.2 and abs(p.x) < 3.4 and p.y < -1 and p.z > 8.6:
            return ("gold", 4)
        return ("leaf", 2 if abs(p.z - 8.6) < 0.5 and p.y < 0 else 5)

    bag.blob([((x, 0, z), (3.6, 3.4, 3.6)) for x in (-2.9, 2.9) for z in (3.4, 7, 10.4)] + [((0, 0, 12), (4.4, 3.0, 2.8))],
             cloth, relax=5)
    pocket = Kit("pocket", "none", space)
    pocket.blob([((x, -3.4, 4.0), (2.6, 1.6, 2.7)) for x in (-1.6, 0, 1.6)],
                lambda p, n: ("gold", 5) if abs(p.z - 4.8) < 0.4 else ("leaf", 6), relax=4)
    Kit("backpack-handle", "none", space).tube([(-1.8, 0.2, 14), (-1.5, 0.2, 17), (1.5, 0.2, 17), (1.8, 0.2, 14)], 0.6, flat("leaf", 6))

    # The cat's things: a ball of yarn with its loose end, and a bowl.
    yarn = Kit("yarn")
    yarn.ball(P(50, 107, 3.0), 3.0, lambda p, n: ("iris", 6 if math.sin((p.x * 0.8 + p.z - p.y * 0.4) * 2.6) > -0.2 else 4))
    Kit("cable").tube([P(51, 109, 0.5), P(56, 114, 0.4), P(49, 119, 0.4), P(52, 125, 0.4), P(58, 123, 0.4)], 0.5, flat("iris", 6))
    bowl = Kit("bowl")
    bowl.lathe(P(133, 122, 0), [(5.4, 0), (4.6, 2.6), (3.9, 2.6), (3.7, 1.7)], lambda p, n: ("love", 5 if p.z < 2.0 else 6))
    bowl.lathe(P(133, 122, 0), [(0.1, 2.3), (3.8, 1.8), (3.8, 1.7), (0.1, 1.7)], flat("wood", 4))


def static_scene():
    for build in (shell, window, walls, shelf, desk, desk_life, chair, rug, crate, floor_life):
        build()


# ---- props that move ----------------------------------------------------------------------------

def plant(lean=0.0):
    x, y, z = 9, 122, 58
    k = Kit("plant", "plant")
    k.lathe(P(x, y, z), [(3.6, 0), (4.8, 5.4), (5.3, 5.4), (5.3, 7), (4.5, 7), (4.3, 6)],
            lambda p, n: ("love", 5 if p.z > z + 5.3 else 3 if (p.z - z) % 2.4 > 1.8 else 4))
    k.lathe(P(x, y, z), [(0.1, 6.0), (4.4, 6.0), (4.4, 6.2), (0.1, 6.4)], flat("wood", 1))
    rng = random.Random(3)
    for n in range(13):
        a = 2 * math.pi * n / 13 + rng.uniform(-0.2, 0.2)
        reach, tall = rng.uniform(5, 10.5), rng.uniform(9, 17)
        if n % 3 == 0:
            reach, tall = reach * 0.4, tall + 3
        tip = Vector((math.cos(a) * reach + lean * tall * 0.09, math.sin(a) * reach, tall))
        base = P(x, y, z + 6)
        bend = base + Vector((tip.x * 0.35, tip.y * 0.35, tall * 0.75))
        k.tube([base, bend, base + tip], [0.7, 1.35, 0.15], flat("leaf", 7 if n % 3 == 0 else 5 if n % 2 else 6))


def lamp(on=True):
    x, y = LAMP_AT
    k = Kit("lamp", "lamp")
    z = DESK_TOP
    k.lathe(P(x, y, z), [(4.6, 0), (4.6, 0.9), (3.6, 1.6), (0.8, 1.9)], flat("gold", 4))
    elbow, wrist = P(x + 5, y - 1.5, z + 12), P(x - 3.4, y + 5, z + 20)
    k.tube([P(x, y, z + 1.5), elbow], 0.75, flat("gold", 6))
    k.tube([elbow, wrist], 0.75, flat("gold", 6))
    k.ball(elbow, 1.35, flat("gold", 4))
    k.ball(wrist, 1.35, flat("gold", 4))
    head = Matrix.Translation(wrist) @ turn("Z", 40) @ turn("X", 24)
    h = Kit("lamp", "lamp", head)
    h.lathe((0, 0, -7.2), [(6.9, 0), (6.3, 1.6), (3.2, 5.4), (1.6, 6.6), (1.4, 8)],
            lambda p, n: ("love", 6 if p.z < -6.4 else 4))
    h.lathe((0, 0, -7.3), [(0.1, 0), (6.2, 0), (6.2, 0.1), (0.1, 0.1)], glow("t") if on else flat("night", 1))
    h.ball((0, 0, -6.9), 3.0, glow("t") if on else flat("paper", 2))


def jarvis(lead=0):
    """A voice puck with a ring of eight lights; `lead` is the brightest."""
    x, y = 99, 30
    k = Kit("jarvis", "jarvis")

    def body(p, n):
        if n.z > 0.5:
            far = math.hypot(p.x - x, -p.y - y)
            if 3.0 < far < 4.7:
                step = math.floor((math.atan2(-p.y - y, p.x - x) / (2 * math.pi)) * 8 + 8) % 8
                return ("glow", "ABBCCCCC"[(lead - step) % 8].translate(str.maketrans("ABC", "tf2")))
            return ("night", 1 if far < 3.0 else 4)
        return ("metal", 5 if p.z > DESK_TOP + 6.6 else 3 if (math.floor(math.degrees(math.atan2(p.y + y, p.x - x)) / 6)) % 2 else 2)

    k.lathe(P(x, y, DESK_TOP), [(5.0, 0), (5.7, 1.0), (5.7, 6.4), (5.2, 7.4), (4.9, 7.5)], body, segments=40)


def mug():
    x, y = 22, 29
    k = Kit("mug", "mug")
    k.lathe(P(x, y, DESK_TOP), [(2.6, 0), (3.0, 0.8), (3.0, 6.2), (2.4, 6.2), (2.4, 5.2)],
            lambda p, n: ("love", 5) if math.hypot(p.x - x - 2.1, p.z - DESK_TOP - 3.2) < 1.3 else ("paper", 6))
    k.lathe(P(x, y, DESK_TOP), [(0.1, 5.2), (2.5, 5.2), (2.5, 5.3), (0.1, 5.3)], flat("wood", 1))
    k.torus(P(x - 3.4, y + 0.6, DESK_TOP + 3.2), 1.7, 0.55, flat("paper", 5), rot=turn("X", 90))


def trophy():
    """Cata Club's cup, a table tennis ball on top, on its own stand."""
    x, y = 130, 27
    k = Kit("trophy", "trophy")
    k.box(P(x - 7, y - 7, 0), P(x + 7, y + 7, 9), lambda p, n: ("wood", 5 if n.z > 0.5 else 4), bevel=0.5)
    k.box(P(x - 4.6, y - 4.6, 9), P(x + 4.6, y + 4.6, 13.4), lambda p, n: ("night", 4 if n.z > 0.5 else 3), bevel=0.4)
    k.box(P(x - 2.8, y + 4.5, 10), P(x + 2.8, y + 4.9, 12.4), flat("gold", 6))
    k.lathe(P(x, y, 13.4), [(3.2, 0), (3.2, 0.8), (1.1, 2.0), (0.9, 5.0), (1.9, 5.8), (4.6, 8.4), (5.9, 12.2), (6.3, 16.2),
                            (6.8, 16.6), (6.3, 17.2), (5.3, 16.2)],
            lambda p, n: ("love", 5) if 23.0 < p.z < 24.6 else ("gold", 5))
    for side in (-1, 1):
        ear = Vector((side * 0.7071, side * 0.7071, 0))
        at = P(x, y, 25.2)
        k.tube([at + ear * 5.4 + Vector((0, 0, 3.0)), at + ear * 9.6 + Vector((0, 0, 3.2)), at + ear * 9.8 + Vector((0, 0, -1.6)),
                at + ear * 4.4 + Vector((0, 0, -4.2))], 0.85, flat("gold", 6))
    k.ball(P(x, y, 32.4), 3.3, flat("paper", 6))
