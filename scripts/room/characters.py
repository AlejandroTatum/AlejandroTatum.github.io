"""The cat, and the penguin from behind. Local space: z up, the face looks towards -y."""
import math

from mathutils import Matrix, Vector

from kit import Kit, P, flat, glow, turn


def stand(at, yaw, scale):
    """Places a character; a yaw of 45 looks straight at the visitor."""
    return Matrix.Translation(P(*at)) @ turn("Z", yaw) @ Matrix.Scale(scale, 4)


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


# ---- the penguin, looking out of the window -----------------------------------------------------

def penguin_from_behind(at, yaw=-72, scale=1.0, breath=0.0, look=0.0):
    """The mascot of scripts/room/penguin, seen from the side his pictures do not show."""
    k = Kit("penguin", "penguin", stand(at, yaw, scale))
    up = 1 + 0.025 * breath
    # One pear-shaped body, as in his pictures.
    k.blob([((0, 0, 10.2), (9.2, 8.4, 9.0)), ((0, 0.1, 13.9 * up), (8.5, 7.8, 9.0)), ((0, 0.1, 18.5 * up), (7.2, 6.7, 7.4))],
           flat("down", 3), relax=14)
    # Flippers, tail and feet are outlined apart, or they drown in the body.
    tail = Kit("penguin-tail", "penguin", k.space)
    tail.ball((0, 8.4, 5.6), (2.6, 3.0, 1.7), flat("down", 2), rot=turn("X", -24))
    for side in (-1, 1):
        flipper = Kit("penguin-flipper", "penguin", k.space)
        flipper.ball((side * 9.3, 0.8, 14.2 * up), (1.8, 3.5, 7.4), flat("down", 2), rot=turn("Y", side * -9))
        foot = Kit("penguin-foot", "penguin", k.space)
        foot.ball((side * 5.0, 3.6, 1.2), (3.1, 4.6, 1.4), flat("night", 5))

    head = Kit("penguin", "penguin", k.space @ Matrix.Translation((0, -0.6, 26.4 * up)) @ turn("Z", look) @ turn("X", -6))

    def skull(p, n):
        cheek = math.hypot(abs(p.x) - 3.6, (p.z + 1.2) * 0.9) < 4.3 and p.y < -2.2
        return ("paper", 6) if cheek else ("night", 3)

    head.blob([((0, 0, 0), (6.9, 6.7, 6.3))], skull, relax=2)
    head.ball((0, -7.0, -1.2), (1.9, 2.4, 1.2), flat("night", 1))

    def knit(p, n):
        ribs = math.sin(math.atan2(p.y, p.x) * 15) > 0
        return ("love", (5 if ribs else 3) if p.z < 5.0 else (4 if ribs else 3))

    head.lathe((0, 0.3, 0), [(7.0, 1.2), (7.4, 2.0), (7.4, 4.6), (6.9, 5.1), (6.2, 7.0), (4.6, 9.2), (2.4, 10.6), (0.2, 11.0)],
               knit, segments=44)
    head.blob([((0, 0.3, 12.2), 2.4), ((1.0, 0.8, 12.8), 1.6), ((-1.0, -0.4, 11.8), 1.6)],
              lambda p, n: ("love", 5 if (math.floor(p.x * 1.6) + math.floor(p.z * 1.6)) % 2 else 4), relax=1)
