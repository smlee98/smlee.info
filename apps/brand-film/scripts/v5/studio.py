"""Run with Blender 4.5 LTS in background mode. Units: nominal icon width 4."""

import bpy
import math
import os
import sys
from pathlib import Path
from math import cos, sin, pi, radians, sqrt
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
link = scene.collection.objects.link
scene.render.engine = "CYCLES"
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 3
scene.cycles.sample_clamp_indirect = 4
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.file_format = "PNG"
scene.render.resolution_percentage = 100
scene.render.filter_size = 1.35
device = os.getenv("FILM_DEVICE", "HIP")
if device != "CPU":
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = device
    prefs.get_devices()
    for gpu in prefs.devices:
        gpu.use = gpu.type == device
    if any(gpu.use for gpu in prefs.devices):
        scene.cycles.device = "GPU"


def new(name, data):
    obj = bpy.data.objects.new(name, data)
    link(obj)
    return obj


camera = new("Orthographic", bpy.data.cameras.new("Product lens"))
camera.data.type = "ORTHO"
camera.location.z = 14
camera.data.ortho_scale = 4.8
scene.camera = camera
scene.world = bpy.data.worlds.new("Skylight")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.52, 0.68, 1, 1)

lights = {}


def softbox(name, xyz, watts, width, height, color):
    light = bpy.data.lights.new(name, "AREA")
    lights[name] = light
    light.energy, light.shape, light.size, light.size_y = (
        watts,
        "RECTANGLE",
        width,
        height,
    )
    light.color = color
    obj = new(name, light)
    obj.location = xyz
    obj.rotation_euler = (-Vector(xyz)).to_track_quat("-Z", "Y").to_euler()


def surface(name, rgb, rough, coat=0, metal=0, grain=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    graph = mat.node_tree
    shader = graph.nodes.get("Principled BSDF")
    for key, value in {
        "Base Color": (*rgb, 1),
        "Roughness": rough,
        "Metallic": metal,
        "IOR": 1.48,
        "Coat Weight": coat,
        "Coat Roughness": rough * 0.76,
    }.items():
        shader.inputs[key].default_value = value
    if grain:
        noise = graph.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 205
        noise.inputs["Detail"].default_value = 2
        bump = graph.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = 0.008
        graph.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        graph.links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return mat


def lighting(version):
    global blue, white, ice, silver, ink, paper, bluebell, cobalt
    cool = version != "A"
    hero = version not in "AB"
    scene.view_settings.view_transform = "Khronos PBR Neutral" if cool else "AgX"
    if not cool:
        scene.view_settings.look = "AgX - Medium High Contrast"
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = (
        0.32 if cool else 0.48
    )
    if hero:
        softbox("Canopy", (-3.6, 4.9, 3.85), 510, 6, 3.8, (0.85, 0.96, 1))
        softbox(
            "Soft fill",
            (3.8, -1, 6),
            142 if edition == "D" else 95,
            7,
            7,
            (0.73, 0.84, 1),
        )
        softbox("Edge", (4, 2, -3.6), 505, 1.5, 5, (0.48, 0.81, 1))
        softbox("Kicker", (-4, 2, -3.8), 260, 2, 6, (0.4, 0.72, 1))
        softbox("Floor", (0.5, -4.5, -4.2), 235, 7, 3, (0.29, 0.58, 1))
    else:
        softbox(
            "Silk",
            (-3, 5, 5),
            485 if cool else 620,
            5.6,
            3.4 if cool else 5,
            (1, 0.97, 0.95),
        )
        softbox("Bounce", (4, 0, 4), 105, 4, 5, (0.70, 0.85, 1))
        softbox("Strip", (-4.8, 2, -1.7), 580, 1, 6, (0.4, 0.76, 1))
        softbox("Edge", (4, 3, -2.2), 690 if cool else 370, 1.3, 4.5, (0.64, 0.87, 1))
        softbox("Floor", (-1, -5, -2.5), 390, 5, 2, (0.38, 0.58, 1))
    if version == "D":
        scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.41
        light = lights["Canopy"]
        light.energy, light.shape, light.size_y = 695, "ELLIPSE", 4.6
        lights["Soft fill"].energy = 215
        softbox("Sweep", (-2.5, 4.1, 1.65), 128, 5, 0.68, (0.45, 0.78, 1))
    blue = surface(
        "Lapis lacquer",
        (0.009, 0.128, 0.83) if cool else (0.012, 0.175, 0.96),
        0.29 if cool else 0.37,
        0.24 if cool else 0.12,
        0.045,
        0.032,
    )
    if hero:
        blue = surface("Marine satin", (0.006, 0.16, 0.82), 0.325, 0.175, 0.05, 0.042)
    white = surface("Porcelain", (0.89, 0.925, 1), 0.32, 0.19, 0, 0.02)
    ice = surface("Glacier", (0.12, 0.49, 1), 0.29, 0.21, 0.08)
    silver = surface("Frosted aluminium", (0.49, 0.67, 0.91), 0.29, 0.11, 0.71)
    ink = surface("Ultramarine", (0.008, 0.045, 0.31), 0.35, 0.12)
    paper = surface("Cold press", (0.83, 0.88, 0.98), 0.68, 0, 0, 0.23)
    bluebell = surface("Blueprint", (0.24, 0.45, 0.83), 0.52)
    cobalt = surface("Azure edge", (0.013, 0.28, 0.99), 0.27, 0.25, 0.06)


def mesh(name, vertices, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = new(name, data)
    obj.parent = rig
    data.materials.append(mat)
    for face in data.polygons:
        face.use_smooth = True
    return obj


def soften(obj, width, segments=8):
    edge = obj.modifiers.new("Machined edge", "BEVEL")
    edge.width = width
    edge.segments = segments
    edge.limit_method = "ANGLE"
    edge.angle_limit = 0.46
    edge.harden_normals = True
    obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def extrude(name, outline, z, thick, mat, bevel):
    n = len(outline)
    faces = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    return soften(
        mesh(name, [(x, y, d) for d in (z, z + thick) for x, y in outline], faces, mat),
        bevel,
    )


def roundrect(w, h, r):
    return [
        (sx * (w / 2 - r) + r * cos(a), sy * (h / 2 - r) + r * sin(a))
        for k, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)])
        for i in range(17)
        for a in [(k + i / 16) * pi / 2]
    ]


def plaque(x, y, z, w, h, r, depth, mat, bevel=0.026, rot=0):
    obj = extrude(
        mat.name, roundrect(w, h, min(r, w * 0.499, h * 0.499)), 0, depth, mat, bevel
    )
    obj.location = (x, y, z)
    obj.rotation_euler.z = radians(rot)
    return obj


def ball(x, y, z, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=160, ring_count=96, radius=r, location=(x, y, z)
    )
    obj = bpy.context.object
    obj.parent = rig
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return obj


def lathe(name, profile, mat, x=0, y=0, n=192):
    verts = [
        (x + r * cos(i * 2 * pi / n), y + r * sin(i * 2 * pi / n), z)
        for r, z in profile
        for i in range(n)
    ]
    faces = []
    for j in range(len(profile)):
        k = (j + 1) % len(profile)
        for i in range(n):
            a = (i + 1) % n
            faces.append((j * n + i, j * n + a, k * n + a, k * n + i))
    return mesh(name, verts, faces, mat)


def ring(inner, outer, z, thick, bevel, mat, x=0, y=0):
    if inner == 0.001 and edition == "D":
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=160, radius=outer, depth=thick, location=(x, y, z + thick / 2)
        )
        obj = bpy.context.object
        obj.parent = rig
        obj.data.materials.append(mat)
        bpy.ops.object.shade_smooth()
        return soften(obj, bevel, 10)
    p = roundrect(outer - inner, thick, bevel)
    return lathe(
        "Diamond turned",
        [(a + (outer + inner) / 2, b + thick / 2 + z) for a, b in p],
        mat,
        x,
        y,
    )


def tile(mat, w=4, h=4, depth=0.72):
    if edition == "D":
        # Continuous superelliptic sections: a satin face with a shallow
        # crown rolls over a 0.29-unit shoulder, then into a shorter back.
        n = 160

        def power(u):
            return math.copysign(abs(u) ** 0.439, u)

        outline = [
            (power(cos(i * 2 * pi / n)), power(sin(i * 2 * pi / n))) for i in range(n)
        ]
        rings = [
            (1.71 + 0.29 * cos(t), -0.46 + 0.26 * sin(t))
            for t in [-pi / 2 + i * pi / 32 for i in range(17)]
        ]
        rings.extend(
            (1.71 + 0.29 * cos(t), -0.355 + 0.28 * sin(t))
            for t in [i * pi / 44 for i in range(23)]
        )
        rings.extend(
            (1.71 * t, -0.075 * t * t) for t in [i / 30 for i in range(29, 0, -1)]
        )
        verts = [(x * s, y * s, z) for s, z in rings for x, y in outline]
        faces = [tuple(reversed(range(n))), tuple(range(len(verts) - n, len(verts)))]
        for j in range(len(rings) - 1):
            for i in range(n):
                a = j * n + i
                b = j * n + (i + 1) % n
                faces.append((a, b, b + n, a + n))
        return mesh("Crowned superellipse", verts, faces, mat)
    # Parallel inset loops maintain the edge radius through each corner.
    outline = roundrect(w, h, min(w, h) * 0.268)
    return extrude("Casing", outline, -depth, depth, mat, min(0.235, depth * 0.423))


def tick():
    points = []
    # Ceramic inlay follows a rounded check centreline.
    for i in range(17):
        a = radians(-45 + 180 * i / 16)
        points.append((0.987 + 0.212 * cos(a), 0.696 + 0.212 * sin(a)))
    points.append((-0.245, -0.293))
    for i in range(17):
        a = radians(45 + 180 * i / 16)
        points.append((-0.965 + 0.212 * cos(a), 0.108 + 0.212 * sin(a)))
    for i in range(17):
        a = radians(225 + 90 * i / 16)
        points.append((-0.245 + 0.212 * cos(a), -0.612 + 0.212 * sin(a)))
    return extrude("Tick", points, -0.012, 0.19, white, 0.07)


def badge():
    tile(blue)
    tick()


def report():
    tile(blue)
    plaque(0, 0, -0.015, 1.91, 2.39, 0.34, 0.185, white, 0.07)
    plaque(-0.265, 0.724, 0.17, 0.88, 0.145, 0.072, 0.042, bluebell, 0.016)
    for x, h, m in [(-0.52, 0.62, ice), (0, 0.99, cobalt), (0.52, 1.28, blue)]:
        plaque(x, -0.748 + h / 2, 0.165, 0.323, h, 0.132, 0.15, m, 0.052)


def goal():
    ring(0.001, 1.96, -0.65, 0.61, 0.22, blue)
    ring(1.88, 1.961, -0.43, 0.105, 0.035, silver)
    ring(1.446, 1.91, -0.18, 0.38, 0.115, cobalt)
    ring(0.978, 1.441, -0.15, 0.29, 0.08, white)
    ring(0.511, 0.976, -0.14, 0.346, 0.092, blue)
    ring(0.001, 0.50, -0.15, 0.43, 0.13, white)
    ring(0.001, 0.234, 0.245, 0.104, 0.045, blue)
    if edition not in "AB":
        start = Vector((0, 0, 0.33))
        end = Vector((2.028, 1.67, 1.48))
        axis = end - start
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=80, radius=0.112, depth=axis.length, location=start + axis * 0.5
        )
        shaft = bpy.context.object
        shaft.parent = rig
        shaft.rotation_euler = axis.to_track_quat("Z", "Y").to_euler()
        shaft.data.materials.append(white)
        soften(shaft, 0.02)
        for angle in [0, pi]:
            fin = extrude(
                "Feather",
                [(-0.78, 0.01), (-0.04, 0.01), (0.23, 0.52), (-0.44, 0.52)],
                -0.06,
                0.12,
                ice if angle else white,
                0.043,
            )
            fin.location = end
            from mathutils import Quaternion

            fin.rotation_euler = (
                axis.to_track_quat("X", "Z") @ Quaternion((1, 0, 0), angle + 0.11)
            ).to_euler()


def sphere():
    if edition == "D":
        for name, energy in [
            ("Canopy", 795),
            ("Edge", 138),
            ("Kicker", 80),
            ("Floor", 310),
            ("Sweep", 0),
        ]:
            lights[name].energy = energy
        lights["Canopy"].size = 7.8
        lights["Canopy"].size_y = 4.8
    ball(0, 0, 0, 2, blue)


def document(index=1, picked=False):
    # Trim each leaf at the tangent line of the roll, not the tip of the fold.
    def leaf(z, mat, angle):
        outline = roundrect(3.02, 3.94, 0.265)
        outline = [(1.51, 1.0), (0.54, 1.97)] + [p for p in outline if sum(p) < 2.51]
        page = extrude("Paper", outline, z, 0.052, mat, 0.018)
        page.rotation_euler.z = radians(angle)
        return page

    if edition in "AB":
        leaf(-0.18, bluebell, 5)
        leaf(-0.098, white, 2.4)
    else:
        second = leaf(-0.117, cobalt, 0)
        second.location = (0.068, -0.072, 0)
        second.scale = (0.988, 0.986, 1)
    leaf(-0.052, paper, 0)
    # Develop a triangular flap as a ruled surface. Its curved section
    # turns through 180 degrees, then falls back onto the face of the page.
    verts = []
    faces = []
    rad = 0.081
    for i in range(73):
        t = i / 72
        angle = min(1, t / 0.35) * pi
        f = max(0, (t - 0.35) / 0.65)
        dist = rad * sin(angle) - f * 0.621
        z = rad * (1 - cos(angle)) - 0.12 * f * f + 0.015 * f
        half = (0.97 / sqrt(2)) * (1 - 0.998 * (0.106 * min(1, t / 0.35) + 0.894 * f))
        for j in range(17):
            s = j / 8 - 1
            verts.append(
                (
                    1.025 + (dist + s * half) / sqrt(2),
                    1.485 + (dist - s * half) / sqrt(2),
                    z + 0.033 * (1 - s * s) * sin(pi * t),
                )
            )
            if i and j:
                n = i * 17 + j
                faces.append((n - 18, n - 17, n, n - 1))
    flap = mesh("Rolled corner", verts, faces, white if edition in "AB" else bluebell)
    skin = flap.modifiers.new("Paper stock", "SOLIDIFY")
    skin.thickness = 0.041
    skin.offset = -1
    soften(flap, 0.009, 4)

    def printline(y, w, h, mat, x=-1.12):
        plaque(x + w / 2, y, 0.001, w, h, h * 0.36, 0.028, mat, 0.009)

    printline(1.184, 1.235, 0.265, blue)
    lens = [
        [2.08, 1.35, 1.88, 1.48],
        [1.95, 2.2, 2.07, 1.45],
        [1.54, 2.15, 1.69, 2.17],
    ][index % 3]
    for n, (y, w) in enumerate(zip([0.478, 0.079, -0.535, -1.011], lens)):
        if edition in "AB":
            printline(y, w, 0.137, bluebell if n != 2 else cobalt)
        else:
            if n == 2:
                if picked:
                    plaque(0, y, 0.001, 2.54, 0.482, 0.138, 0.048, ice, 0.022)
                    plaque(-0.184, y, 0.049, 1.826, 0.167, 0.067, 0.042, ink, 0.016)
                    ring(0.001, 0.168, 0.053, 0.06, 0.025, white, 1.012, y)
                    ring(0.001, 0.098, 0.102, 0.042, 0.018, blue, 1.012, y)
                else:
                    printline(y, 1.82, 0.16, cobalt)
            else:
                split = w * (0.41 if n else 0.65)
                printline(y, split, 0.135, bluebell)
                printline(y, w - split - 0.088, 0.135, bluebell, -1.12 + split + 0.088)


def waiting():
    tile(white)
    for j in range(3):
        y = 0.78 - 0.78 * j
        plaque(
            0.41, y, 0.002, 1.48 if j != 1 else 1.18, 0.21, 0.105, 0.081, bluebell, 0.04
        )
        if j == 2:
            ring(0.124, 0.254, 0.001, 0.091, 0.038, bluebell, -0.865, y)
        else:
            obj = tick_mark()
            obj.location = (-0.87, y, 0)
            obj.scale = (0.28, 0.28, 0.59)


def tick_mark():
    obj = tick()
    obj.data.materials[0] = blue
    return obj


def waveform():
    tile(blue)
    for i, h in enumerate([0.69, 1.54, 2.42, 1.27, 0.65]):
        plaque(
            (i - 2) * 0.54,
            0,
            -0.015,
            0.316,
            h,
            0.158,
            0.218,
            white if i not in (0, 4) else ice,
            0.092,
        )


def writing():
    tile(blue)
    plaque(-0.235, 0.043, 0, 1.82, 2.3, 0.31, 0.151, white, 0.058)
    for y, w in [(0.72, 1.14), (0.227, 0.82), (-0.267, 0.465)]:
        plaque(-0.83 + w / 2, y, 0.151, w, 0.143, 0.069, 0.043, bluebell, 0.019)
    # A carved graphite point, exposed nib, metal collar and enamel barrel.
    o = Vector((0.195, -0.98, 0.236))

    def part(outline, mat, depth=0.225):
        obj = extrude("Fountain pen", outline, 0, depth, mat, 0.032)
        obj.location = o
        obj.rotation_euler.z = radians(51)

    part([(0, 0), (0.445, -0.207), (0.445, 0.207)], silver)
    part([(-0.06, 0), (0.179, -0.099), (0.179, 0.099)], ink, 0.246)
    part([(0.419, -0.224), (1.564, -0.224), (1.564, 0.224), (0.419, 0.224)], ice)
    part([(1.54, -0.226), (1.66, -0.226), (1.66, 0.226), (1.54, 0.226)], silver)
    part(
        [
            (1.66, -0.218),
            (1.874, -0.218),
            (1.957, -0.135),
            (1.957, 0.135),
            (1.874, 0.218),
            (1.66, 0.218),
        ],
        white,
    )


def lens():
    tile(blue)
    plaque(-0.28, 0.086, 0, 1.79, 2.27, 0.31, 0.147, white, 0.054)
    for y, w in [(0.763, 1.125), (0.275, 0.755)]:
        plaque(-0.88 + w / 2, y, 0.148, w, 0.154, 0.073, 0.055, bluebell, 0.017)
    ring(0.422, 0.606, 0.159, 0.23, 0.065, silver, 0.42, -0.136)
    ring(0.422, 0.548, 0.331, 0.085, 0.037, white, 0.42, -0.136)
    glass = surface("Lens", (0.1, 0.53, 1), 0.195, 0.33)
    glass.node_tree.nodes.get("Principled BSDF").inputs[
        "Transmission Weight"
    ].default_value = 0.55
    ball(0.42, -0.136, 0.253, 0.453, glass).scale.z = 0.232
    plaque(1.087, -0.824, 0.172, 0.303, 0.998, 0.15, 0.236, white, 0.083, 44)


def nodes():
    tile(blue)
    for sign in [-1, 1]:
        plaque(
            0, sign * 0.47, 0.012, 2.019, 0.209, 0.101, 0.114, white, 0.042, sign * 28
        )
    for x, y, r, m in [
        (-0.916, 0, 0.583, white),
        (0.883, 0.888, 0.48, ice),
        (0.883, -0.888, 0.48, white),
    ]:
        ring(0.001, r, 0.07, 0.305, 0.145, m, x, y)
        ring(0.001, r * 0.45, 0.352, 0.08, 0.035, cobalt, x, y)


def done():
    sphere()
    obj = tick()
    # Project the solid tick onto the resin instead of placing a decal.
    obj.modifiers["Machined edge"].width = 0.048
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier="Machined edge")
    obj.modifiers.clear()
    tri = obj.modifiers.new("Conform", "TRIANGULATE")
    subdiv = obj.modifiers.new("Conform resolution", "SUBSURF")
    subdiv.subdivision_type = "SIMPLE"
    subdiv.levels = subdiv.render_levels = 3
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=tri.name)
    bpy.ops.object.modifier_apply(modifier=subdiv.name)
    for v in obj.data.vertices:
        x, y, z = v.co
        v.co.z = sqrt(4 - x * x - y * y) + z * 1.16
    for face in obj.data.polygons:
        face.use_smooth = True


def pending():
    ball(0, 0, 0, 2, white)
    for x in [-0.642, 0, 0.642]:
        ball(x, 0, sqrt(4 - x * x) - 0.081, 0.209, bluebell)


def handle():
    ring(0.001, 1.95, -0.49, 0.61, 0.27, white)


def switch(value):
    m = surface(
        "Enable",
        (
            0.33 * (1 - value) + 0.007 * value,
            0.49 * (1 - value) + 0.17 * value,
            0.74 + 0.18 * value,
        ),
        0.36,
        0.14,
    )
    plaque(0, 0, -0.48, 4, 2.28, 1.125, 0.51, m, 0.175)
    x = 0.86 * (value * 2 - 1)
    ring(0.001, 0.946, 0.018, 0.312, 0.143, white, x)


def socket():
    plaque(0, 0, -0.54, 4, 1.269, 0.418, 0.45, white, 0.108)


def key():
    plaque(0, 0, -0.4, 4, 3.62, 1.013, 0.528, blue, 0.198)


def reference():
    plaque(0, 0.111, -0.012, 3.238, 0.494, 0.148, 0.096, white, 0.037)
    for x, w in [(-0.85, 1.032), (0.575, 1.516)]:
        plaque(x, 0.111, 0.084, w, 0.145, 0.066, 0.05, blue, 0.019)


def bubble(level):
    # A single continuous shell including the curved lower lip.
    shape = [(1.28, 1.451), (-1.28, 1.451)]

    def cubic(a, b, end):
        p = shape[-1]
        for i in range(1, 19):
            t = i / 18
            shape.append(
                tuple(
                    p[k] * (1 - t) ** 3
                    + 3 * a[k] * (1 - t) ** 2 * t
                    + 3 * b[k] * (1 - t) * t * t
                    + end[k] * t**3
                    for k in (0, 1)
                )
            )

    cubic((-1.864, 1.451), (-2.13, 1.161), (-2.13, 0.566))
    shape.append((-2.13, -0.24))
    cubic((-2.13, -0.707), (-1.933, -0.84), (-1.822, -0.967))
    cubic((-1.76, -1.069), (-1.85, -1.296), (-1.972, -1.482))
    cubic((-2.112, -1.727), (-1.521, -1.543), (-1.212, -1.307))
    cubic((-1.028, -1.173), (-0.936, -1.17), (-0.785, -1.17))
    shape.append((1.28, -1.17))
    cubic((1.906, -1.17), (2.13, -0.89), (2.13, -0.299))
    shape.append((2.13, 0.56))
    cubic((2.13, 1.12), (1.918, 1.451), (1.28, 1.451))
    extrude("Reply", shape[:-1], -0.668, 0.667, blue, 0.185)
    if not level:
        return
    reference()
    if level < 2:
        return
    for x in [-1.349, -0.943]:
        tail = [
            (0.108, 0.331),
            (0.144, 0.30),
            (0.139, 0.268),
            (0.068, 0.196),
            (0.019, 0.125),
            (-0.003, 0.082),
            (-0.005, 0.069),
        ]
        for i in range(32):
            a = 1.72 - i * 4.79 / 31
            tail.append((0.162 * cos(a), -0.093 + 0.162 * sin(a)))
        tail.extend([(-0.16, -0.04), (-0.138, 0.094), (-0.089, 0.193), (0.004, 0.28)])
        # Two corner cuts turn the bent stem into a continuous hook.
        for _ in range(2):
            tail = [
                (a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t)
                for a, b in zip(tail, tail[1:] + tail[:1])
                for t in (0.25, 0.75)
            ]
        obj = extrude("Quote", list(reversed(tail)), 0, 0.135, white, 0.026)
        obj.location = (x, 0.808, 0)
    plaque(0.505, 0.804, 0, 1.959, 0.167, 0.083, 0.069, white, 0.029)
    for x, y, w in [
        (-0.773, -0.435, 1.272),
        (0.607, -0.435, 1.19),
        (-0.658, -0.795, 1.49),
    ]:
        plaque(x, y, 0, w, 0.143, 0.064, 0.064, white, 0.03)


def enter():
    tile(blue)
    outline = [
        (-1.22, -0.28),
        (-0.37, -1.13),
        (-0.1, -0.85),
        (-0.49, -0.46),
        (0.46, -0.46),
    ]
    outline.extend(
        [
            (0.46 + 0.7 * cos(a), 0.24 + 0.7 * sin(a))
            for a in [-pi / 2 + i * pi / 32 for i in range(1, 17)]
        ]
    )
    outline.extend([(1.16, 0.972), (0.764, 0.972), (0.764, 0.24)])
    outline.extend(
        [
            (0.46 + 0.304 * cos(a), 0.24 + 0.304 * sin(a))
            for a in [-i * pi / 32 for i in range(1, 17)]
        ]
    )
    outline.extend([(-0.49, -0.064), (-0.1, 0.326), (-0.37, 0.596)])
    extrude("Enter key", outline, -0.033, 0.218, white, 0.056)


def repeat():
    tile(blue)
    for angle in [0, pi]:
        # Tangent arrows share one circular centre and opposing clearances.
        a0, a1 = radians(39), radians(168)

        def arc(r, u, v):
            return [
                (r * cos(t), r * sin(t))
                for t in [u + (v - u) * i / 48 for i in range(49)]
            ]

        outline = (
            arc(1.169, a0, a1)
            + [(-1.429, 0.331), (-1.037, -0.333), (-0.498, 0.135)]
            + arc(0.796, a1, a0)
        )
        obj = extrude("Cycle", outline, -0.026, 0.21, white, 0.046)
        obj.rotation_euler.z = angle


models = {
    "sphere": sphere,
    "check": badge,
    "page": document,
    "report": report,
    "target": goal,
}
models.update(
    {
        "enter": enter,
        "repeat": repeat,
        "waiting": waiting,
        "write": writing,
        "wave": waveform,
        "search": lens,
        "nodes": nodes,
        "done": done,
        "pending": pending,
        "handle": handle,
        "socket": socket,
        "key": key,
        "blank": lambda: tile(blue),
        "ivory": lambda: tile(white),
        "picked": lambda: document(1, True),
        "page0": lambda: document(0),
        "page2": lambda: document(2),
        "excerpt": reference,
        "shell": lambda: bubble(0),
        "cited": lambda: bubble(1),
        "reply": lambda: bubble(2),
    }
)
for step in range(11):
    models["switch" + str(step)] = lambda step=step: switch(step / 10)


def shoot(name, edition, res, samples, archive=False):
    global rig
    for o in list(scene.objects):
        if o != camera:
            bpy.data.objects.remove(o, do_unlink=True)
    lighting(edition)
    rig = new("Pivot", None)
    root, _, pose = name.partition("-")
    models[root]()
    yaw = {"target": -19, "check": 15, "report": 14, "page": -11}.get(name, 0)
    if edition == "D":
        yaw = {
            "target": -15,
            "report": -16,
            "write": -16,
            "search": -16,
            "nodes": -16,
            "wave": -16,
            "enter": -9,
            "repeat": -9,
            "waiting": -9,
            "check": -9,
            "blank": -9,
            "ivory": -9,
            "page": -7,
            "page2": -9,
            "page0": -5,
            "picked": -7,
            "excerpt": -11,
            "shell": -11,
            "cited": -11,
            "reply": -11,
        }.get(name, 0)
    if edition in "AB":
        yaw = {"target": -18, "check": -12, "report": -14, "page": -12}.get(name, 0)
    rig.rotation_euler = (
        radians(9 if yaw else 0),
        radians(yaw),
        radians(-3 if yaw else 0),
    )
    if edition == "D":
        roll = -3 if root in ("wave", "write", "search", "nodes", "report") else 0
        tilt = 12 if root in ("wave", "write", "search", "nodes", "report") else 5
        if pose:
            amount = int(pose) / 6
            yaw, tilt, roll = (-16 + 12 * amount, 9 + 10 * amount, -3 + 9 * amount)
        rig.rotation_euler = (radians(tilt if yaw else 0), radians(yaw), radians(roll))
    scene.render.resolution_x = scene.render.resolution_y = res
    scene.cycles.samples = samples
    output = Path("renders/v5") / (edition + "-" + name + ".png")
    if edition == "D":
        output = Path("public/v5") / (name + ".png")
    scene.render.filepath = str(output.resolve())
    if not archive:
        bpy.ops.render.render(write_still=True)
        return

    # Store one complete studio per scene. The mesh, modifiers, light rig
    # and orthographic camera remain independently editable in the handoff.
    scene.name = name
    scene.render.filepath = "//" + name + ".png"
    bpy.ops.scene.new(type="EMPTY")
    return bpy.context.scene


args = sys.argv[sys.argv.index("--") + 1 :]
Path("public/v5").mkdir(parents=True, exist_ok=True)
Path("renders/v5").mkdir(parents=True, exist_ok=True)
if args == ["library"]:
    edition = "D"
    # Create independent datablocks rather than linking the geometry to the
    # next shot, which would dispose of the previous scene's light rig.
    names = "sphere check page report target waiting write search wave nodes picked reply pending done".split()
    first = scene
    for name in names:
        empty = shoot(name, edition, 1024, 56, True)
        scene = empty
        scene.render.engine = "CYCLES"
        scene.render.image_settings.color_mode = "RGBA"
        scene.render.resolution_percentage = 100
        scene.render.film_transparent = True
        scene.cycles.use_denoising = True
        scene.world = bpy.data.worlds.new("Skylight")
        scene.world.use_nodes = True
        scene.world.node_tree.nodes["Background"].inputs[0].default_value = (
            0.52,
            0.68,
            1,
            1,
        )
        link = scene.collection.objects.link
        camera = new("Orthographic", bpy.data.cameras.new("Product lens"))
        camera.data.type = "ORTHO"
        camera.location.z = 14
        camera.data.ortho_scale = 4.8
        scene.camera = camera
    bpy.context.window.scene = first
    bpy.data.scenes.remove(empty)
    bpy.ops.wm.save_as_mainfile(
        filepath=str(Path("renders/v5/Studio.blend").resolve()), compress=True
    )
elif args == ["final"]:
    edition = "D"
    stills = "sphere check page report target waiting wave write search nodes reply picked shell cited page0 page2 pending done".split()
    controls = "enter repeat excerpt blank ivory handle socket key".split() + [
        "switch" + str(i) for i in range(11)
    ]
    for name in stills:
        shoot(name, edition, 1024, 56)
    for name in controls:
        shoot(name, edition, 512, 32)
    for name in ["report", "write", "search", "wave", "nodes"]:
        for i in range(1, 7):
            shoot(name + "-" + str(i), edition, 448, 24)
else:
    version, size, samples, *names = args
    for edition in version:
        for name in names:
            shoot(name, edition, int(size), int(samples))
