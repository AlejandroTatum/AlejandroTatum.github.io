"""Modelling helpers for the room. Everything is built in Blender space, where
the room's y axis points the other way: use P(x, y, z) for room coordinates.

Every object carries a `paint` function: given a point (and the normal there)
in the object's own space, it says which palette ramp and shade the surface
has. Blender only provides shape; colour comes from the site's palette.
"""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

PARTS = []  # every object, in creation order


class Part:
    def __init__(self, obj, paint, group, thing, space, smooth):
        self.obj, self.paint, self.group, self.thing = obj, paint, group, thing
        self.space, self.smooth = space, smooth


class Kit:
    """Builds parts for one thing, all sharing a space, an outline group and a name."""

    def __init__(self, group, thing="none", space=None):
        self.group, self.thing, self.space = group, thing, space or Matrix.Identity(4)

    def add(self, mesh_or_obj, paint, matrix=None, smooth=False):
        if isinstance(mesh_or_obj, bpy.types.Mesh):
            obj = bpy.data.objects.new(self.group, mesh_or_obj)
            bpy.context.scene.collection.objects.link(obj)
        else:
            obj = mesh_or_obj
        obj.matrix_world = self.space @ (matrix or Matrix.Identity(4))
        PARTS.append(Part(obj, paint, self.group, self.thing, self.space, smooth))
        return obj

    # ---- primitives, all given in the kit's own space ----

    def box(self, lo, hi, paint, bevel=0.0, rot=None, pivot=None):
        lo, hi = Vector(lo), Vector(hi)
        lo, hi = Vector(map(min, lo, hi)), Vector(map(max, lo, hi))
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=hi - lo, verts=bm.verts)
        if bevel:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect="EDGES")
        center = (lo + hi) / 2
        matrix = Matrix.Translation(center)
        if rot:
            pivot = Vector(pivot) if pivot else center
            matrix = Matrix.Translation(pivot) @ rot @ Matrix.Translation(center - pivot)
        return self.add(_mesh(bm), paint, matrix, smooth=False)

    def ball(self, center, radii, paint, rot=None):
        radii = (radii,) * 3 if isinstance(radii, (int, float)) else radii
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=1)
        matrix = Matrix.Translation(center) @ (rot or Matrix.Identity(4)) @ Matrix.Diagonal((*radii, 1))
        return self.add(_mesh(bm), paint, matrix, smooth=True)

    def tube(self, points, radius, paint, ends=None):
        """A round pipe through points; radius may be a list, one per point."""
        radii = radius if isinstance(radius, (list, tuple)) else [radius] * len(points)
        curve = bpy.data.curves.new("tube", "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth, curve.bevel_resolution, curve.resolution_u = 1.0, 3, 6
        curve.use_fill_caps = True
        spline = curve.splines.new("NURBS" if len(points) > 2 else "POLY")
        spline.points.add(len(points) - 1)
        for point, p, r in zip(spline.points, points, radii):
            point.co, point.radius = (*p, 1), r
        if len(points) > 2:
            spline.use_endpoint_u, spline.order_u = True, 3
        obj = bpy.data.objects.new(self.group, curve)
        bpy.context.scene.collection.objects.link(obj)
        return self.add(obj, paint, smooth=True)

    def lathe(self, center, profile, paint, segments=28, rot=None):
        """Spins (radius, height) pairs around the vertical."""
        bm = bmesh.new()
        rings = []
        for r, h in profile:
            rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), h))
                          for a in (2 * math.pi * k / segments for k in range(segments))])
        for low, high in zip(rings, rings[1:]):
            for k in range(segments):
                n = (k + 1) % segments
                bm.faces.new((low[k], low[n], high[n], high[k]))
        for ring in (rings[0], rings[-1]):
            bm.faces.new(ring)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return self.add(_mesh(bm), paint, Matrix.Translation(center) @ (rot or Matrix.Identity(4)), smooth=False)

    def torus(self, center, major, minor, paint, rot=None, squash=(1, 1, 1)):
        bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=36, minor_segments=10)
        obj = bpy.context.object
        return self.add(obj, paint, Matrix.Translation(center) @ (rot or Matrix.Identity(4)) @ Matrix.Diagonal((*squash, 1)),
                        smooth=True)

    def poly(self, verts, faces, paint, smooth=False):
        mesh = bpy.data.meshes.new("poly")
        mesh.from_pydata([tuple(v) for v in verts], [], faces)
        return self.add(mesh, paint, smooth=smooth)

    def blob(self, balls, paint, voxel=0.45, relax=6):
        """Ellipsoids (center, radii, rotation?) melted into one soft body."""
        bm = bmesh.new()
        for center, radii, *rot in balls:
            radii = (radii,) * 3 if isinstance(radii, (int, float)) else radii
            matrix = Matrix.Translation(center) @ (rot[0] if rot else Matrix.Identity(4)) @ Matrix.Diagonal((*radii, 1))
            bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=1, matrix=matrix)
        obj = self.add(_mesh(bm), paint, smooth=True)
        remesh = obj.modifiers.new("melt", "REMESH")
        remesh.mode, remesh.voxel_size = "VOXEL", voxel
        soft = obj.modifiers.new("relax", "SMOOTH")
        soft.factor, soft.iterations = 0.5, relax
        return obj


def _mesh(bm):
    mesh = bpy.data.meshes.new("part")
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def P(x, y, z=0.0):
    return Vector((x, -y, z))


def turn(axis, degrees):
    return Matrix.Rotation(math.radians(degrees), 4, axis)


def hash2(a, b):
    """The site's own integer noise, so both sides agree on patterns."""
    h = (int(a) * 374761393 + int(b) * 668265263) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return (h ^ (h >> 16)) / 4294967296


# ---- paints ----

def flat(ramp, shade=4):
    return lambda p, n: (ramp, shade)


def glow(color):
    return lambda p, n: ("glow", color)
