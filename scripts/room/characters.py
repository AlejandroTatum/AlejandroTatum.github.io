"""The baker penguin and the cat. Local space: z up, the face looks towards -y."""
import math

from mathutils import Matrix, Vector

from kit import Kit, P, flat, glow, turn


def stand(at, yaw, scale):
    """Places a character; a yaw of 45 looks straight at the visitor."""
    return Matrix.Translation(P(*at)) @ turn("Z", yaw) @ Matrix.Scale(scale, 4)


# ---- El Horno del Pingüino's baker --------------------------------------------------------------

def penguin(at, yaw=38, scale=0.86, stir=0.0, blink=False, lean=0.0):
    """`stir` is how far round the bowl the whisk is, 0..1."""
    space = stand(at, yaw, scale) @ turn("Y", lean)
    k = Kit("penguin", "penguin", space)

    def coat(p, n):
        x, y, z = p
        if y < 1.5:
            face = min(math.hypot(abs(x) - 3.7, z - 24.6) / 5.0, math.hypot(x / 1.25, z - 21.4) / 5.6)
            if z > 16.5 and face < 1:
                if math.hypot(abs(x) - 6.2, (z - 20.8) * 1.2) < 1.8:
                    return ("love", 6)
                return ("paper", 6)
            if z <= 16.5 and (x / 7.4) ** 2 + ((z - 9.5) / 9.2) ** 2 < 1:
                return ("paper", 5)
        return ("night", 3)

    k.blob([((0, 0, 11), (9.8, 8.8, 11.2)), ((0, -0.4, 23.4), (10.0, 9.0, 8.8)), ((0, 7.5, 3.5), (3, 4, 2))], coat)

    # apron: a shell a little larger than the belly, cut to its front
    def apron(p, n):
        x, y, z = p
        if z < 3.6:
            return ("paper", 5)
        if z > 14.2:
            return ("love", 5)
        if math.hypot(x, z - 6.5) < 1.9 and y < 0:
            return ("gold", 6)
        return ("love", 3)

    verts, faces = [], []
    cols, rows = 18, 12
    for r in range(rows + 1):
        z = 2.6 + 12.2 * r / rows
        spread = 74 if r < 8 else 74 - (r - 7) * 9
        for c in range(cols + 1):
            a = math.radians(-spread + 2 * spread * c / cols)
            girth = math.sqrt(max(0.0, 1 - ((z - 11) / 12.6) ** 2))
            verts.append((10.7 * girth * math.sin(a), -9.8 * girth * math.cos(a), z))
    for r in range(rows):
        for c in range(cols):
            i = r * (cols + 1) + c
            faces.append((i, i + 1, i + cols + 2, i + cols + 1))
    k.poly(verts, faces, apron, smooth=True)

    # scarf
    k.torus((0, -0.3, 15.4), 7.5, 1.3, flat("gold", 5), squash=(1.05, 1, 1))

    # face
    for side in (-1, 1):
        if blink:
            k.ball((side * 3.9, -8.6, 23.4), (1.8, 0.7, 0.45), flat("night", 0))
        else:
            k.ball((side * 3.9, -8.2, 23.6), (1.65, 1.1, 2.15), glow("0"))
            k.ball((side * 3.9 - 0.4, -9.2, 24.7), 0.75, glow("t"))
    k.ball((0, -9.6, 21.3), (2.0, 2.2, 1.05), flat("gold", 6))
    k.ball((0, -9.2, 20.3), (1.4, 1.6, 0.7), flat("love", 4))

    # feet
    for side in (-1, 1):
        k.ball((side * 4.3, -5.4, 0.9), (3.2, 4.4, 1.15), flat("gold", 5), turn("Z", side * -12))

    # hat: a band and a cloud on top, tipped a little
    tip = Matrix.Translation((0, 0.8, 30.0)) @ turn("Y", 9)
    hat = Kit("penguin", "penguin", space @ tip)
    hat.lathe((0, 0, 0), [(6.2, 0), (6.5, 0.6), (6.3, 3.4)], lambda p, n: ("paper", 3 if p.z < 1.3 else 5))
    puffs = [((4.4 * math.cos(a), 4.4 * math.sin(a), 5.2), 3.7) for a in (math.pi / 3 * i for i in range(6))]
    hat.blob([*puffs, ((0, 0, 6.6), 4.8)],
             lambda p, n: ("paper", 4 if abs(math.sin(math.atan2(p.y, p.x) * 3)) < 0.16 and p.z < 8 else 6), relax=3)

    # the bowl, held against the belly, and what is in it
    bowl = (0, -12.4, 6.4)
    k.lathe(bowl, [(2.6, 0), (4.6, 1.2), (6.1, 3.4), (6.6, 5.6), (7.1, 5.9), (7.1, 6.5), (6.2, 6.5), (6.0, 5.2)],
            lambda p, n: ("iris", 6 if p.z > 11.9 else 4 if p.z > 10.0 or p.z < 8.6 else 7))
    k.lathe(bowl, [(0.1, 5.3), (6.1, 5.3), (6.1, 5.5), (0.1, 5.7)], flat("cream", 6))

    # flippers: one hugs the bowl, the other stirs
    a = 2 * math.pi * stir
    tip_at = Vector((2.6 * math.cos(a), -12.6 + 2.2 * math.sin(a), 12.2))
    hand = Vector((6.4 + 1.3 * math.cos(a), -9.8 + 1.1 * math.sin(a), 18.0))
    k.blob([((-9.3, -1.5, 14.6), (2.0, 2.6, 3.4)), ((-10.2, -5.2, 11.4), (1.8, 3.4, 2.6)),
            ((-8.0, -9.8, 9.6), (1.9, 3.0, 2.1))], flat("night", 4))
    k.blob([((9.2, -1.2, 15.2), (2.0, 2.6, 3.2)), (Vector((9.6, -4.8, 15.4)).lerp(hand, 0.25), (1.8, 3.0, 2.3)),
            (hand + Vector((0.6, 1.2, -0.4)), (1.8, 2.4, 1.8))], flat("night", 4))
    along = (tip_at - hand).normalized()
    k.tube([hand - along * 2.4, hand + along * 3.6], 0.62, flat("wood", 6))
    neck = hand + along * 3.4
    side = along.cross(Vector((0, 1, 0))).normalized()
    for lay in (side, along.cross(side)):
        k.tube([neck, neck.lerp(tip_at, 0.55) + lay * 1.9, tip_at + along * 0.6,
                neck.lerp(tip_at, 0.55) - lay * 1.9, neck], 0.3, flat("metal", 7))


# ---- the cat ------------------------------------------------------------------------------------

def cat(at, yaw=34, scale=1.0, breath=0.0, ear=False, tail=0.0, awake=False):
    k = Kit("cat", "cat", stand(at, yaw, scale))
    up = 1 + 0.07 * breath
    head = Vector((-9.0, -8.0, 8.2 if awake else 6.4))

    def stripes(x, z):
        return math.sin(x * 1.05 + z * 0.22) > 0.62

    def coat(p, n):
        x, y, z = p
        if z < 2.2 and y < -4:
            return ("paper", 5)
        if z > 5.2 and stripes(x, z):
            return ("gold", 2)
        return ("gold", 5)

    k.blob([((0.5, 1, 5.2 * up), (11.5, 8.4, 6.2 * up)), ((7.6, -1.2, 5.4 * up), (7.2, 7.4, 6.6 * up)),
            ((-5.6, -0.6, 5.0 * up), (6.6, 6.8, 6.0 * up))], coat)

    def face(p, n):
        x, z, front = p.x - head.x, p.z - head.z, p.y < head.y - 1.5
        if front:
            if math.hypot(x / 3.9, (z + 2.3) / 2.5) < 1:
                if abs(x) < 0.4 and -3.6 < z < -1.8:
                    return ("gold", 1)
                return ("paper", 6)
            if not awake:
                ex = abs(x) - 3.4
                if abs(ex) < 1.9 and abs(z - 0.2 - 0.3 * ex * ex) < 0.62:
                    return ("night", 0)
        if z > 2.2 and (abs(x) < 0.55 or 1.5 < abs(x) < 2.5) and p.y < head.y + 2.5:
            return ("gold", 2)
        if abs(x) > 4.3 and abs(z + 0.4) < 0.5 and p.y < head.y + 1:
            return ("gold", 2)
        return ("gold", 5)

    k.blob([(head, (7.0, 6.0, 5.9)), (head + Vector((-1.8, -5.0, -2.2)), 2.2), (head + Vector((1.8, -5.0, -2.2)), 2.2)],
           face, voxel=0.35, relax=3)
    k.ball(head + Vector((0, -6.9, -1.0)), (1.1, 0.7, 0.75), flat("love", 6))
    for side in (-1, 1):
        flick = 26 if ear and side == 1 else 0
        root = head + Vector((side * 4.4, 0.0, 3.9))
        lean = turn("Y", side * (13 + flick))
        k.lathe(root, [(2.4, 0), (1.5, 2.3), (0.15, 4.6)], flat("gold", 4), rot=lean)
        k.lathe(root + Vector((-side * 0.1, -1.1, 0.3)), [(1.5, 0), (0.95, 1.7), (0.1, 3.4)], flat("love", 5), rot=lean)
        if awake:
            eye = head + Vector((side * 3.2, -4.95, 0.9))
            k.ball(eye, (1.85, 1.0, 1.85), flat("night", 0))
            k.ball(eye + Vector((0, -0.4, 0)), (1.5, 0.8, 1.5), glow("y"))
            k.ball(eye + Vector((0, -0.95, 0)), (0.6, 0.45, 1.3), glow("0"))

    def fringe(p, n):
        if p.x < -1.2:
            return ("paper", 6)
        return ("gold", 2 if math.sin(p.x * 1.4) > 0.55 else 5)

    lift = tail * 5.5
    k.tube([(12, 3, 3.4), (15, -3, 2.6), (12, -9, 2.2), (5, -11.6, 2.1), (-0.5, -11.8, 2.1 + lift * 0.4),
            (-3.6, -11.2, 2.3 + lift)], [2.3, 2.3, 2.2, 2.1, 1.9, 1.3], fringe)
    k.ball((-4.6, -9.6, 1.3), (2.0, 2.7, 1.3), flat("paper", 5))
