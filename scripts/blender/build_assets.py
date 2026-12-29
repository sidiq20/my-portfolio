"""
Space-Age Roadside Poster — procedural Blender asset pipeline.

Usage (headless, reproducible):
  blender --background --factory-startup --python scripts/blender/build_assets.py

Outputs GLB files to public/models/:
  signal-core.glb
  tungsten.glb, trofida.glb, sevenedge.glb, stay-eko.glb, zikr-on-sol.glb, whisper-exam.glb, lasuth-emr.glb

Every model is built from scratch in code — no external textures, no downloads.
Palette: cream paper, flag red, midnight navy, steel, gold, warm signal glow.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OUT = os.path.join(ROOT, "public", "models")
os.makedirs(OUT, exist_ok=True)

TAU = math.tau
D = math.radians

# ---------------------------------------------------------------------------
# Scene / material helpers
# ---------------------------------------------------------------------------

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


_MATS = {}


def srgb(c):
    """Approx sRGB hex tuple (0-1) -> linear for Principled Base Color."""
    def conv(v):
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(conv(v) for v in c)


PALETTE = {
    # name: (sRGB rgb, metallic, roughness, emission rgb or None, emission strength)
    "cream": ((0.93, 0.88, 0.78), 0.05, 0.32, None, 0.0),
    "paper": ((0.86, 0.80, 0.68), 0.0, 0.55, None, 0.0),
    "red": ((0.76, 0.10, 0.08), 0.15, 0.26, None, 0.0),
    "navy": ((0.06, 0.10, 0.20), 0.25, 0.28, None, 0.0),
    "ink": ((0.025, 0.025, 0.03), 0.1, 0.45, None, 0.0),
    "steel": ((0.84, 0.84, 0.86), 1.0, 0.16, None, 0.0),
    "gunmetal": ((0.34, 0.35, 0.38), 1.0, 0.3, None, 0.0),
    "gold": ((0.90, 0.64, 0.22), 1.0, 0.22, None, 0.0),
    "glow": ((1.0, 0.86, 0.58), 0.0, 0.4, (1.0, 0.80, 0.45), 7.0),
    "glowred": ((1.0, 0.24, 0.12), 0.0, 0.4, (1.0, 0.16, 0.06), 6.0),
    "glass": ((0.95, 0.90, 0.78), 0.0, 0.06, None, 0.0),
}


def clear_mats():
    _MATS.clear()


def M(name):
    if name in _MATS:
        return _MATS[name]
    rgb, metallic, roughness, emit, strength = PALETTE[name]
    m = bpy.data.materials.new("AS · " + name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    if bsdf is None:
        m.node_tree.nodes.clear()
        out = m.node_tree.nodes.new("ShaderNodeOutputMaterial")
        bsdf = m.node_tree.nodes.new("ShaderNodeBsdfPrincipled")
        m.node_tree.links.new(bsdf.outputs[0], out.inputs["Surface"])
    lin = srgb(rgb)

    def setin(names, value):
        for n in names:
            if n in bsdf.inputs:
                try:
                    bsdf.inputs[n].default_value = value
                    return
                except Exception:
                    pass

    setin(["Base Color"], (*lin, 1.0))
    setin(["Metallic"], metallic)
    setin(["Roughness"], roughness)
    if name == "glass":
        setin(["Alpha"], 0.32)
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
        try:
            m.blend_method = "BLEND"
        except Exception:
            pass
    if emit is not None:
        setin(["Emission Color", "Emission"], (*emit, 1.0))
        setin(["Emission Strength"], strength)
    _MATS[name] = m
    return m


# ---------------------------------------------------------------------------
# Geometry helpers
# ---------------------------------------------------------------------------

def _finish(name, bm, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False, smooth_pred=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(mat))
    if smooth_pred is not None:
        for p in me.polygons:
            p.use_smooth = bool(smooth_pred(p))
    elif smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def mesh_from_data(name, verts, faces, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(mat))
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def add_ico(name, radius, mat, subdiv=2, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, scale=(1, 1, 1)):
    bm = bmesh.new()
    try:
        bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    except TypeError:
        bmesh.ops.create_icosphere(bm, subdivisions=subdiv, diameter=radius)
    if scale != (1, 1, 1):
        bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    return _finish(name, bm, mat, loc, rot, smooth=smooth)


def add_uv_sphere(name, radius, mat, segs=32, rings=20, loc=(0, 0, 0), scale=(1, 1, 1)):
    bm = bmesh.new()
    try:
        bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=radius)
    except TypeError:
        bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, diameter=radius)
    if scale != (1, 1, 1):
        bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    return _finish(name, bm, mat, loc, smooth=True)


def add_cyl(name, radius, depth, mat, loc=(0, 0, 0), rot=(0, 0, 0), vertices=48, smooth=True, radius2=None):
    bm = bmesh.new()
    r2 = radius if radius2 is None else radius2
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=vertices,
        radius1=radius, radius2=r2, depth=depth,
    )
    if smooth:
        return _finish(name, bm, mat, loc, rot, smooth_pred=lambda p: abs(p.normal.z) < 0.9)
    return _finish(name, bm, mat, loc, rot, smooth=False)


def add_box(name, size, mat, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector((size[0], size[1], size[2])), verts=bm.verts)
    if bevel > 0:
        try:
            bmesh.ops.bevel(
                bm, geom=list(bm.edges), offset=bevel, segments=2,
                profile=0.5, affect="EDGES", clamp_overlap=True,
            )
        except Exception as e:
            print("bevel skipped:", e)
    return _finish(name, bm, mat, loc, rot, smooth=bevel > 0)


def add_torus(name, R, r, mat, loc=(0, 0, 0), rot=(0, 0, 0), nmaj=96, nmin=12):
    verts, faces = [], []
    for i in range(nmaj):
        a = TAU * i / nmaj
        ca, sa = math.cos(a), math.sin(a)
        for j in range(nmin):
            b = TAU * j / nmin
            rad = R + r * math.cos(b)
            verts.append((rad * ca, rad * sa, r * math.sin(b)))
    for i in range(nmaj):
        i2 = (i + 1) % nmaj
        for j in range(nmin):
            j2 = (j + 1) % nmin
            faces.append((i * nmin + j, i2 * nmin + j, i2 * nmin + j2, i * nmin + j2))
    return mesh_from_data(name, verts, faces, mat, loc=loc, rot=rot, smooth=True)


def _signed_area(pts):
    a = 0.0
    n = len(pts)
    for i in range(n):
        x1, z1 = pts[i]
        x2, z2 = pts[(i + 1) % n]
        a += x1 * z2 - x2 * z1
    return a * 0.5


def add_extruded(name, points_xz, depth, mat, loc=(0, 0, 0), rot=(0, 0, 0), bevel_front=0.0):
    """Extrude a 2D polygon (x,z) along Y, centered on y=0. Front faces camera (-Y)."""
    pts = list(points_xz)
    if _signed_area(pts) < 0:
        pts.reverse()
    n = len(pts)
    h = depth * 0.5
    verts = [(x, -h, z) for x, z in pts] + [(x, h, z) for x, z in pts]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, n + i, n + j, j))
    ob = mesh_from_data(name, verts, faces, mat, loc=loc, rot=rot, smooth=False)
    # crisp edge shading: mark front/back flat already; nothing else to do
    return ob


# ---------------------------------------------------------------------------
# 2D shape generators (x, z) — counter-clockwise
# ---------------------------------------------------------------------------

def star_pts(n=5, r_out=1.0, r_in=0.42, rot=math.pi / 2):
    pts = []
    for k in range(n * 2):
        r = r_out if k % 2 == 0 else r_in
        a = rot + k * math.pi / n
        pts.append((r * math.cos(a), r * math.sin(a)))
    return pts


def cross_pts(arm=1.0, thick=0.36):
    a, t = arm, thick / 2
    return [(-t, a), (t, a), (t, t), (a, t), (a, -t), (t, -t), (t, -a), (-t, -a), (-t, -t), (-a, -t), (-a, t), (-t, t)]


def shield_pts(w=1.5, h=1.7, samples=16):
    hw, hh = w / 2, h / 2
    pts = [(-hw, hh), (hw, hh)]
    # right side curving to bottom point
    for i in range(1, samples + 1):
        t = i / samples
        # ease: starts nearly vertical, sweeps into the point
        x = hw * (1 - t ** 1.7)
        z = hh - (2 * hh) * (0.55 * t + 0.45 * t ** 2.2)
        pts.append((x, z))
    # left side mirror back up
    for i in range(samples - 1, -1, -1):
        t = i / samples
        x = -hw * (1 - t ** 1.7)
        z = hh - (2 * hh) * (0.55 * t + 0.45 * t ** 2.2)
        pts.append((x, z))
    return pts


def ellipse_pts(rx, rz, n=48):
    return [(rx * math.cos(TAU * i / n), rz * math.sin(TAU * i / n)) for i in range(n)]


def crescent_pts(R=0.44, r=0.36, d=0.16, samples=26):
    # outer circle at (0,0), cutting circle at (d,0)
    inter_x = (d * d + R * R - r * r) / (2 * d)
    inter_z = math.sqrt(max(R * R - inter_x * inter_x, 0.0))
    a_out = math.atan2(inter_z, inter_x)              # ~ upper intersection angle
    a_in = math.atan2(inter_z, inter_x - d)           # angle on cutting circle
    pts = []
    # outer arc: from upper intersection CCW all the way around to lower intersection
    for i in range(samples + 1):
        t = a_out + (TAU - 2 * a_out) * i / samples
        pts.append((R * math.cos(t), R * math.sin(t)))
    # inner arc: from lower inner intersection back up to upper inner intersection
    start = -a_in
    end = a_in
    for i in range(1, samples):
        t = start + (end - start) * i / samples
        pts.append((d + r * math.cos(t), r * math.sin(t)))
    return pts


def ribbon_pts(centerline, width):
    """Thicken an open polyline into a closed polygon."""
    left, right = [], []
    n = len(centerline)
    for i, (x, z) in enumerate(centerline):
        if i == 0:
            dx, dz = centerline[1][0] - x, centerline[1][1] - z
        elif i == n - 1:
            dx, dz = x - centerline[i - 1][0], z - centerline[i - 1][1]
        else:
            dx, dz = centerline[i + 1][0] - centerline[i - 1][0], centerline[i + 1][1] - centerline[i - 1][1]
        L = math.hypot(dx, dz) or 1.0
        nx, nz = -dz / L, dx / L
        left.append((x + nx * width / 2, z + nz * width / 2))
        right.append((x - nx * width / 2, z - nz * width / 2))
    return left + right[::-1]


def add_wire(obj, thickness):
    mod = obj.modifiers.new("Wire", "WIREFRAME")
    mod.thickness = thickness
    mod.use_replace = True
    mod.use_even_offset = True
    return obj


def export_glb(slug):
    path = os.path.join(OUT, slug + ".glb")
    kwargs = dict(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )
    try:
        bpy.ops.export_scene.gltf(**kwargs)
    except TypeError as e:
        print("export retry (fewer args):", e)
        bpy.ops.export_scene.gltf(filepath=path, export_format="GLB")
    size = os.path.getsize(path)
    tris = 0
    deps = bpy.context.evaluated_depsgraph_get()
    for ob in bpy.context.scene.objects:
        if ob.type == "MESH":
            me = ob.evaluated_get(deps).to_mesh()
            me.calc_loop_triangles()
            tris += len(me.loop_triangles)
            ob.evaluated_get(deps).to_mesh_clear()
    print(f"EXPORTED {slug}.glb  {size/1024:.1f} KB  {tris} tris")


# ===========================================================================
# 1. SIGNAL CORE — hero object
# ===========================================================================

def build_signal_core():
    reset(); clear_mats()
    # faceted emissive core
    add_ico("core", 0.62, "glow", subdiv=2, smooth=False)
    # inner red heart peeking through facets? small red glow dot at center behind
    add_ico("heart", 0.2, "glowred", subdiv=1, smooth=True)
    # halo ring
    add_torus("halo", 0.95, 0.018, "glow", rot=(D(72), D(10), D(18)))
    # outer steel cage
    cage = add_ico("cage", 2.02, "steel", subdiv=1, smooth=False)
    add_wire(cage, 0.036)
    # orbital rings
    add_torus("ring_steel", 1.48, 0.030, "steel", rot=(D(70), D(14), D(20)))
    add_torus("ring_gold", 1.72, 0.024, "gold", rot=(D(24), D(64), D(9)))
    add_torus("ring_red", 1.93, 0.020, "red", rot=(D(-36), D(20), D(54)))
    # signal nodes riding rings (fixed positions)
    nodes = [
        (1.48, 0.0, (D(70), D(14), D(20)), 0.075, "glow"),
        (1.48, D(150), (D(70), D(14), D(20)), 0.050, "steel"),
        (1.72, D(70), (D(24), D(64), D(9)), 0.058, "cream"),
        (1.93, D(240), (D(-36), D(20), D(54)), 0.055, "glow"),
    ]
    for i, (R, a, rot, rad, mat) in enumerate(nodes):
        ob = add_ico(f"node_{i + 1}", rad, mat, subdiv=2, smooth=True)
        ob.location = (R * math.cos(a), R * math.sin(a), 0.0)
        ob.rotation_euler = rot
        # bake ring transform into node position
        from mathutils import Euler
        e = Euler(rot, "XYZ")
        p = e.to_matrix() @ Vector(ob.location)
        ob.location = p
    export_glb("signal-core")


# ===========================================================================
# 2. TUNGSTEN — e-learning: lightbulb
# ===========================================================================

def build_tungsten():
    reset(); clear_mats()
    # glass bulb (slightly tall) + neck
    add_uv_sphere("bulb_glass", 0.62, "glass", segs=36, rings=24, loc=(0, 0, 0.22), scale=(1, 1, 1.06))
    add_ico("filament_core", 0.17, "glow", subdiv=2, loc=(0, 0, 0.16))
    # filament loops
    add_torus("filament_a", 0.2, 0.028, "glowred", loc=(0, 0, 0.16), rot=(D(78), 0, D(30)), nmaj=40, nmin=8)
    add_torus("filament_b", 0.2, 0.028, "glowred", loc=(0, 0, 0.16), rot=(D(78), 0, D(-60)), nmaj=40, nmin=8)
    # stem
    add_cyl("stem_a", 0.022, 0.42, "steel", loc=(-0.07, 0, -0.12), vertices=12)
    add_cyl("stem_b", 0.022, 0.42, "steel", loc=(0.07, 0, -0.12), vertices=12)
    # neck + screw base
    add_cyl("neck", 0.30, 0.30, "steel", loc=(0, 0, -0.5), vertices=36, radius2=0.26)
    add_cyl("base", 0.29, 0.44, "steel", loc=(0, 0, -0.84), vertices=36, radius2=0.22)
    add_torus("screw_1", 0.30, 0.036, "gold", loc=(0, 0, -0.70), nmaj=48, nmin=10)
    add_torus("screw_2", 0.285, 0.036, "gold", loc=(0, 0, -0.80), nmaj=48, nmin=10)
    add_torus("screw_3", 0.26, 0.034, "gold", loc=(0, 0, -0.90), nmaj=48, nmin=10)
    add_cyl("contact", 0.16, 0.10, "ink", loc=(0, 0, -1.09), vertices=32, radius2=0.12)
    export_glb("tungsten")


# ===========================================================================
# 3. TROFIDA — proof of discipline: star medal
# ===========================================================================

def build_trofida():
    reset(); clear_mats()
    # ribbon bar behind top
    add_box("ribbon_bar", (0.62, 0.12, 0.26), "red", loc=(0, 0.06, 0.72))
    add_box("ribbon_stripe", (0.16, 0.13, 0.26), "cream", loc=(0, 0.06, 0.72))
    # hanging loop
    add_torus("loop", 0.15, 0.035, "steel", loc=(0, 0, 0.94), rot=(D(90), 0, 0), nmaj=40, nmin=10)
    # big gold star
    add_extruded("star_gold", star_pts(5, 0.92, 0.40), 0.20, "gold", loc=(0, -0.02, 0.0))
    # red centre disc
    add_cyl("disc_red", 0.34, 0.24, "red", loc=(0, -0.03, 0.0), rot=(D(90), 0, 0), vertices=48)
    add_torus("disc_rim", 0.34, 0.028, "gold", loc=(0, -0.15, 0.0), rot=(D(90), 0, 0), nmaj=48, nmin=10)
    # small cream star on the disc
    add_extruded("star_cream", star_pts(5, 0.21, 0.09), 0.06, "cream", loc=(0, -0.17, 0.0))
    export_glb("trofida")


# ===========================================================================
# 4. SEVENEDGE — organisation website: heptagon prism badge
# ===========================================================================

def build_sevenedge():
    reset(); clear_mats()
    # navy heptagonal tile facing camera (axis along Y)
    add_cyl("heptagon_navy", 1.02, 0.34, "navy", loc=(0, 0, 0), rot=(D(90), D(12), 0), vertices=7, smooth=False)
    # cream inset heptagon
    add_cyl("heptagon_cream", 0.72, 0.10, "cream", loc=(0, -0.19, 0), rot=(D(90), D(12), 0), vertices=7, smooth=False)
    # red core
    add_cyl("core_red", 0.30, 0.12, "red", loc=(0, -0.24, 0), rot=(D(90), 0, 0), vertices=40)
    add_ico("core_star", 0.14, "gold", subdiv=2, loc=(0, -0.31, 0), smooth=True)
    # gold ring
    add_torus("ring_gold", 1.12, 0.045, "gold", rot=(D(90), 0, 0), nmaj=72, nmin=12)
    # 7 gold rivets around the ring
    for k in range(7):
        a = D(90) + k * TAU / 7
        add_ico(f"rivet_{k}", 0.075, "steel", subdiv=2, smooth=True,
                loc=(1.12 * math.cos(a), -0.02, 1.12 * math.sin(a)))
    export_glb("sevenedge")


# ===========================================================================
# 5. STAY EKO — house hosting: little house
# ===========================================================================

def build_stay_eko():
    reset(); clear_mats()
    # lot slab
    add_box("lot", (1.72, 1.1, 0.12), "ink", loc=(0, 0, -0.74), bevel=0.03)
    # body
    add_box("body", (1.3, 0.92, 0.92), "cream", loc=(0, 0, -0.2), bevel=0.035)
    # roof (triangular prism, extruded along Y)
    roof = [(-0.86, 0.26), (0.86, 0.26), (0.0, 0.98)]
    add_extruded("roof", roof, 1.06, "red", loc=(0, 0, 0.0))
    # roof trim
    add_box("roof_trim", (1.78, 0.10, 0.09), "navy", loc=(0, -0.52, 0.27))
    # chimney
    add_box("chimney", (0.22, 0.22, 0.48), "navy", loc=(0.46, 0.12, 0.82), bevel=0.02)
    add_box("chimney_cap", (0.28, 0.28, 0.08), "gold", loc=(0.46, 0.12, 1.07))
    # door + knob
    add_box("door", (0.3, 0.07, 0.52), "navy", loc=(-0.12, -0.47, -0.42))
    add_ico("knob", 0.04, "gold", subdiv=2, loc=(0.0, -0.52, -0.42), smooth=True)
    # glowing windows (front + side)
    add_ico("star_window", 0.115, "gold", subdiv=1, loc=(-0.12, -0.48, 0.06), smooth=False)
    add_box("window_frame", (0.4, 0.06, 0.36), "navy", loc=(0.38, -0.47, 0.03))
    add_box("window_glow", (0.28, 0.05, 0.24), "glow", loc=(0.38, -0.50, 0.03))
    add_box("window_side", (0.06, 0.42, 0.3), "navy", loc=(0.65, 0.0, 0.03))
    add_box("window_side_glow", (0.05, 0.3, 0.18), "glow", loc=(0.685, 0.0, 0.03))
    # star on gable
    add_extruded("gable_star", star_pts(5, 0.16, 0.07), 0.07, "gold", loc=(0, -0.54, 0.47))
    export_glb("stay-eko")


# ===========================================================================
# 6. ZIKR ON SOL — beads ring + crescent & star medallion
# ===========================================================================

def build_zikr():
    reset(); clear_mats()
    # navy medallion disc behind
    add_cyl("disc", 1.02, 0.14, "navy", loc=(0, 0.2, 0), rot=(D(90), 0, 0), vertices=64)
    add_torus("disc_rim", 1.02, 0.035, "gold", loc=(0, 0.13, 0), rot=(D(90), 0, 0), nmaj=72, nmin=12)
    # beads ring
    n = 16
    for k in range(n):
        a = math.pi / 2 + k * TAU / n
        mat = ["red", "steel", "gold", "steel"][k % 4]
        add_ico(f"bead_{k}", 0.145, mat, subdiv=2, smooth=True,
                loc=(0.80 * math.cos(a), 0.02, 0.80 * math.sin(a)))
    # tassel
    add_ico("tassel_ball", 0.11, "cream", subdiv=2, smooth=True, loc=(0, 0.02, -0.99))
    add_cyl("tassel_stem", 0.028, 0.18, "gold", loc=(0, 0.02, -0.84), vertices=12)
    # crescent + star
    add_extruded("crescent", crescent_pts(R=0.42, r=0.34, d=0.15), 0.12, "gold", loc=(-0.07, -0.02, 0.0))
    add_extruded("star", star_pts(5, 0.19, 0.082, rot=math.pi / 2 + 0.25), 0.10, "cream", loc=(0.24, -0.06, 0.02))
    export_glb("zikr-on-sol")


# ===========================================================================
# 7. WHISPER EXAM — shield + eye
# ===========================================================================

def build_whisper_exam():
    reset(); clear_mats()
    # cream border shield behind
    add_extruded("shield_border", shield_pts(1.72, 1.94), 0.10, "cream", loc=(0, 0.08, 0.0))
    # navy shield
    add_extruded("shield", shield_pts(1.5, 1.72), 0.22, "navy", loc=(0, 0.0, 0.0))
    # gold star at top
    add_extruded("top_star", star_pts(5, 0.15, 0.065), 0.06, "gold", loc=(0, -0.13, 0.56))
    # eye white
    add_extruded("eye_white", ellipse_pts(0.48, 0.235, 56), 0.08, "cream", loc=(0, -0.15, -0.06))
    # iris red + pupil navy + glint
    add_cyl("iris", 0.165, 0.10, "red", loc=(0, -0.21, -0.06), rot=(D(90), 0, 0), vertices=40)
    add_cyl("pupil", 0.075, 0.12, "navy", loc=(0, -0.225, -0.06), rot=(D(90), 0, 0), vertices=32)
    add_ico("glint", 0.038, "cream", subdiv=2, smooth=True, loc=(0.055, -0.295, 0.0))
    # two side tick marks (security scan)
    add_box("tick_l", (0.14, 0.05, 0.035), "gold", loc=(-0.56, -0.13, -0.36), rot=(0, D(28), 0))
    add_box("tick_r", (0.14, 0.05, 0.035), "gold", loc=(0.56, -0.13, -0.36), rot=(0, D(-28), 0))
    export_glb("whisper-exam")


# ===========================================================================
# 8. LASUTH EMR — red cross + pulse line badge
# ===========================================================================

def build_lasuth():
    reset(); clear_mats()
    # cream disc backing
    add_cyl("disc_cream", 0.98, 0.14, "cream", loc=(0, 0.05, 0), rot=(D(90), 0, 0), vertices=64)
    add_torus("disc_rim", 0.98, 0.04, "navy", loc=(0, -0.02, 0), rot=(D(90), 0, 0), nmaj=72, nmin=12)
    # red cross
    add_extruded("cross_red", cross_pts(0.86, 0.56), 0.24, "red", loc=(0, -0.07, 0.0))
    # cream pulse ribbon across the cross
    pulse = [(-0.66, 0.0), (-0.36, 0.0), (-0.22, 0.30), (-0.04, -0.34), (0.14, 0.16), (0.26, 0.0), (0.66, 0.0)]
    add_extruded("pulse", ribbon_pts(pulse, 0.085), 0.07, "cream", loc=(0, -0.215, 0.0))
    # navy star corners
    add_extruded("star_a", star_pts(5, 0.12, 0.05), 0.05, "navy", loc=(-0.62, -0.04, 0.55))
    add_extruded("star_b", star_pts(5, 0.12, 0.05), 0.05, "navy", loc=(0.62, -0.04, 0.55))
    export_glb("lasuth-emr")


BUILDERS = [
    ("signal-core", build_signal_core),
    ("tungsten", build_tungsten),
    ("trofida", build_trofida),
    ("sevenedge", build_sevenedge),
    ("stay-eko", build_stay_eko),
    ("zikr-on-sol", build_zikr),
    ("whisper-exam", build_whisper_exam),
    ("lasuth-emr", build_lasuth),
]

if __name__ == "__main__":
    only = None
    if "--" in sys.argv:
        extra = sys.argv[sys.argv.index("--") + 1:]
        if extra:
            only = set(extra)
    for slug, fn in BUILDERS:
        if only and slug not in only:
            continue
        try:
            fn()
        except Exception as e:
            import traceback
            traceback.print_exc()
            print(f"FAILED {slug}: {e}")
    print("ASSET BUILD COMPLETE ->", OUT)
