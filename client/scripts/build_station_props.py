"""Build five voxel station props that match the voxel computer desk."""

import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "models"
PREVIEW_DIR = Path("/tmp/station-props")
OUT_DIR.mkdir(parents=True, exist_ok=True)
PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

# Front of every prop faces Blender -Y, matching the computer desk approach.
VOX = 0.1


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 960
    scene.render.resolution_y = 720
    scene.render.film_transparent = False
    world = bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.03, 0.035, 0.07, 1)
    bg.inputs[1].default_value = 0.55

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 45
    cam = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    key = bpy.data.lights.new("Key", "SUN")
    key.energy = 3.4
    key_obj = bpy.data.objects.new("Key", key)
    scene.collection.objects.link(key_obj)
    key_obj.rotation_euler = (0.75, 0.18, 0.5)

    fill = bpy.data.lights.new("Fill", "SUN")
    fill.energy = 0.9
    fill_obj = bpy.data.objects.new("Fill", fill)
    scene.collection.objects.link(fill_obj)
    fill_obj.rotation_euler = (0.35, -0.25, -2.3)

    rim = bpy.data.lights.new("Rim", "SUN")
    rim.energy = 0.45
    rim_obj = bpy.data.objects.new("Rim", rim)
    scene.collection.objects.link(rim_obj)
    rim_obj.rotation_euler = (0.2, 0.4, 2.6)

    return cam


def mat(name, color, roughness=0.78, emission=None, emission_strength=0.0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    material.diffuse_color = (*color, 1)
    return material


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def cube(name, size, location, material, rotation=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    sx, sy, sz = size
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    verts = [
        (-hx, -hy, -hz),
        (hx, -hy, -hz),
        (hx, hy, -hz),
        (-hx, hy, -hz),
        (-hx, -hy, hz),
        (hx, -hy, hz),
        (hx, hy, hz),
        (-hx, hy, hz),
    ]
    faces = [
        (0, 1, 2, 3),
        (4, 7, 6, 5),
        (0, 4, 5, 1),
        (1, 5, 6, 2),
        (2, 6, 7, 3),
        (3, 7, 4, 0),
    ]
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj.location = location
    obj.rotation_euler = rotation
    obj.data.materials.append(material)
    for poly in mesh.polygons:
        poly.use_smooth = False
    return obj


def vox(name, ix, iy, iz, material, sx=1, sy=1, sz=1):
    """Place a voxel box. ix/iy are centers; iz is the bottom in voxel units."""
    return cube(
        name,
        (sx * VOX, sy * VOX, sz * VOX),
        (ix * VOX, iy * VOX, (iz + sz / 2) * VOX),
        material,
    )


def stack(prefix, cells, material):
    for i, (ix, iy, iz, sx, sy, sz) in enumerate(cells):
        vox(f"{prefix}{i}", ix, iy, iz, material, sx, sy, sz)


def marker_front(y=-1.05):
    empty = bpy.data.objects.new("Front", None)
    empty.empty_display_type = "ARROWS"
    empty.location = (0, y, 0.4)
    link(empty)
    return empty


def mesh_objects():
    return [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]


def ground_and_center():
    mins, maxs = bounds()
    dx = -((mins.x + maxs.x) / 2)
    dy = -((mins.y + maxs.y) / 2)
    dz = -mins.z
    for obj in bpy.context.scene.objects:
        if obj.type in {"MESH", "EMPTY"}:
            obj.location.x += dx
            obj.location.y += dy
            obj.location.z += dz
    bpy.context.view_layer.update()


def bounds():
    bpy.context.view_layer.update()
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for obj in mesh_objects():
        for corner in obj.bound_box:
            world = obj.matrix_world @ Vector(corner)
            mins.x = min(mins.x, world.x)
            mins.y = min(mins.y, world.y)
            mins.z = min(mins.z, world.z)
            maxs.x = max(maxs.x, world.x)
            maxs.y = max(maxs.y, world.y)
            maxs.z = max(maxs.z, world.z)
    return mins, maxs


def export_glb(path):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.context.scene.objects:
        if obj.type in {"MESH", "EMPTY"}:
            obj.select_set(True)
    bpy.context.view_layer.objects.active = mesh_objects()[0]
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )


def render_preview(cam, path, view="threequarter"):
    mins, maxs = bounds()
    center = (mins + maxs) / 2
    size = maxs - mins
    radius = max(size.x, size.y, size.z, 1.2)
    if view == "front":
        cam.location = (center.x, mins.y - radius * 1.85, center.z + radius * 0.28)
    else:
        cam.location = (
            center.x + radius * 1.45,
            mins.y - radius * 1.7,
            center.z + radius * 0.72,
        )
    direction = center - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def desk_palette(prefix):
    return {
        "wood": mat(f"{prefix}Wood", (0.72, 0.38, 0.16)),
        "wood_dark": mat(f"{prefix}WoodDark", (0.42, 0.22, 0.1)),
        "leg": mat(f"{prefix}Leg", (0.55, 0.28, 0.12)),
        "cream": mat(f"{prefix}Cream", (0.9, 0.84, 0.7)),
        "ink": mat(f"{prefix}Ink", (0.1, 0.1, 0.12)),
        "accent": mat(
            f"{prefix}Accent",
            (0.01, 0.25, 1.0),
            emission=(0.01, 0.28, 1.0),
            emission_strength=0.35,
        ),
        "metal": mat(f"{prefix}Metal", (0.62, 0.66, 0.7), roughness=0.4),
    }


def build_about():
    p = desk_palette("About")
    canvas = mat("AboutCanvas", (0.93, 0.89, 0.8))
    frame = mat("AboutFrame", (0.16, 0.14, 0.12))
    skin = mat("AboutSkin", (0.86, 0.64, 0.46))
    hair = mat("AboutHair", (0.1, 0.08, 0.07))
    shirt = mat("AboutShirt", (0.1, 0.28, 0.78))
    leaf = mat("AboutLeaf", (0.16, 0.55, 0.26))
    leaf_dark = mat("AboutLeafDark", (0.1, 0.38, 0.18))
    pot = mat("AboutPot", (0.7, 0.28, 0.16))
    blush = mat("AboutBlush", (0.82, 0.48, 0.4))

    # Grounded easel. Front faces -Y.
    for x in (-4, 3):
        vox(f"LegF{x}", x, -1, 0, p["leg"], 1, 1, 16)
    vox("LegBack", 0, 3, 0, p["wood_dark"], 1, 1, 15)
    vox("Brace", 0, 1, 6, p["wood_dark"], 8, 1, 1)
    vox("Shelf", 0, -2, 7, p["wood"], 11, 2, 1)

    vox("Frame", 0, -2, 8, frame, 12, 1, 13)
    vox("Canvas", 0, -2.6, 9, canvas, 10, 1, 11)

    # Block portrait.
    vox("HairTop", 0, -3.2, 16, hair, 6, 1, 2)
    vox("HairL", -3, -3.2, 14, hair, 1, 1, 3)
    vox("HairR", 3, -3.2, 14, hair, 1, 1, 3)
    vox("Head", 0, -3.2, 13, skin, 5, 1, 4)
    vox("EarL", -3, -3.2, 14, skin, 1, 1, 1)
    vox("EarR", 3, -3.2, 14, skin, 1, 1, 1)
    vox("EyeL", -1.2, -3.7, 15, p["ink"], 1, 1, 1)
    vox("EyeR", 1.2, -3.7, 15, p["ink"], 1, 1, 1)
    vox("BlushL", -2, -3.7, 14, blush, 1, 1, 1)
    vox("BlushR", 2, -3.7, 14, blush, 1, 1, 1)
    vox("Mouth", 0, -3.7, 13.4, p["ink"], 2, 1, 1)
    vox("Neck", 0, -3.2, 12, skin, 2, 1, 1)
    vox("Shirt", 0, -3.2, 9, shirt, 7, 1, 3)
    vox("Collar", 0, -3.6, 11, p["cream"], 3, 1, 1)

    vox("NamePlate", 0, -3.2, 7.2, p["accent"], 8, 1, 1)

    # Side table with plant and mug.
    vox("TableTop", 8, 0, 5, p["wood"], 5, 4, 1)
    vox("TableLegA", 6.5, -1.2, 0, p["leg"], 1, 1, 5)
    vox("TableLegB", 9.5, -1.2, 0, p["leg"], 1, 1, 5)
    vox("TableLegC", 6.5, 1.2, 0, p["leg"], 1, 1, 5)
    vox("TableLegD", 9.5, 1.2, 0, p["leg"], 1, 1, 5)
    vox("Pot", 8.4, 0.4, 6, pot, 2, 2, 2)
    vox("Soil", 8.4, 0.4, 8, p["wood_dark"], 2, 2, 1)
    vox("LeafA", 8.4, 0.4, 9, leaf, 3, 3, 2)
    vox("LeafB", 8.4, 0.4, 11, leaf_dark, 2, 2, 2)
    vox("Mug", 6.6, -0.8, 6, p["cream"], 1, 1, 2)
    vox("MugHandle", 6.0, -0.8, 6.4, p["cream"], 1, 1, 1)
    marker_front(-0.85)


def build_projects():
    p = desk_palette("Proj")
    dark = mat("ProjDark", (0.14, 0.15, 0.2))
    crate = mat("ProjCrate", (0.7, 0.46, 0.2))
    blue = mat("ProjBlue", (0.1, 0.32, 0.86), emission=(0.1, 0.35, 1.0), emission_strength=0.25)
    violet = mat("ProjViolet", (0.46, 0.24, 0.8), emission=(0.45, 0.25, 0.9), emission_strength=0.22)
    teal = mat("ProjTeal", (0.1, 0.62, 0.56), emission=(0.12, 0.7, 0.62), emission_strength=0.22)
    roof = mat("ProjRoof", (0.72, 0.22, 0.18))
    wall = mat("ProjWall", (0.88, 0.82, 0.7))
    glass = mat("ProjGlass", (0.45, 0.75, 0.9), emission=(0.4, 0.75, 0.95), emission_strength=0.3)
    flame = mat("ProjFlame", (0.95, 0.55, 0.12), emission=(1.0, 0.55, 0.1), emission_strength=0.7)
    body = mat("ProjBody", (0.86, 0.88, 0.9))
    pad = mat("ProjPad", (0.22, 0.24, 0.28))

    # Display table, same family as the computer desk.
    vox("TableTop", 0, 0, 7, p["wood"], 20, 9, 1)
    for x, y in ((-8.5, -3.5), (8.5, -3.5), (-8.5, 3.5), (8.5, 3.5)):
        vox(f"Leg{x}{y}", x, y, 0, p["leg"], 1, 1, 7)
    vox("Apron", 0, -4, 6, p["wood_dark"], 18, 1, 1)

    # Left diorama: tiny house / product.
    vox("PlinthL", -6, 0, 8, dark, 5, 5, 1)
    vox("HouseBase", -6, 0, 9, wall, 4, 3, 3)
    vox("HouseDoor", -6, -1.6, 9, p["wood_dark"], 1, 1, 2)
    vox("HouseWinL", -7.2, -1.6, 10.4, glass, 1, 1, 1)
    vox("HouseWinR", -4.8, -1.6, 10.4, glass, 1, 1, 1)
    vox("RoofL", -6, 0, 12, roof, 5, 4, 1)
    vox("RoofPeak", -6, 0, 13, roof, 3, 3, 1)
    vox("Chimney", -4.4, 0.8, 13, p["wood_dark"], 1, 1, 2)
    vox("TileL", -6, -2.2, 8.2, blue, 4, 1, 1)

    # Center diorama: rocket launch.
    vox("PlinthC", 0, 0.2, 8, dark, 5, 5, 2)
    vox("Pad", 0, 0.2, 10, pad, 4, 4, 1)
    vox("Rocket", 0, 0.2, 11, body, 2, 2, 5)
    vox("RocketNose", 0, 0.2, 16, roof, 2, 2, 1)
    vox("RocketTip", 0, 0.2, 17, roof, 1, 1, 1)
    vox("FinL", -1.4, 0.2, 11, blue, 1, 1, 2)
    vox("FinR", 1.4, 0.2, 11, blue, 1, 1, 2)
    vox("Window", 0, -0.9, 14, glass, 1, 1, 1)
    vox("Flame", 0, 0.2, 10.2, flame, 1, 1, 1)
    vox("TileC", 0, -2.2, 8.4, violet, 4, 1, 1)

    # Right diorama: handheld / game.
    vox("PlinthR", 6, 0, 8, dark, 5, 5, 1)
    vox("Console", 6, 0, 9, teal, 4, 2, 3)
    vox("Screen", 6, -1.1, 10, glass, 3, 1, 2)
    vox("Dpad", 4.6, -1.1, 9.4, p["ink"], 1, 1, 1)
    vox("BtnA", 7.3, -1.1, 9.6, roof, 1, 1, 1)
    vox("BtnB", 7.3, -1.1, 10.4, p["accent"], 1, 1, 1)
    vox("TileR", 6, -2.2, 8.2, teal, 4, 1, 1)

    # Shipping crate under the table.
    vox("Crate", -7.5, 2.4, 0, crate, 4, 3, 3)
    vox("CrateLid", -7.5, 2.4, 3, p["wood"], 4, 3, 1)
    vox("CrateBand", -7.5, 2.4, 1.4, p["wood_dark"], 4, 3, 1)
    marker_front(-0.95)


def build_skills():
    p = desk_palette("Skill")
    board = mat("SkillBoard", (0.18, 0.22, 0.28))
    hole = mat("SkillHole", (0.1, 0.12, 0.16))
    handle = mat("SkillHandle", (0.78, 0.22, 0.14))
    box = mat("SkillBox", (0.08, 0.32, 0.78))
    gear = mat("SkillGear", (0.86, 0.62, 0.14), roughness=0.45)
    chip = mat(
        "SkillChip",
        (0.1, 0.7, 0.42),
        emission=(0.1, 0.75, 0.4),
        emission_strength=0.4,
    )
    saw = mat("SkillSaw", (0.72, 0.74, 0.76), roughness=0.35)

    vox("BenchTop", 0, 0, 7, p["wood"], 18, 8, 1)
    for x, y in ((-7.5, -3), (7.5, -3), (-7.5, 3), (7.5, 3)):
        vox(f"Leg{x}{y}", x, y, 0, p["wood_dark"], 1, 1, 7)
    vox("Shelf", 0, 0, 2, p["wood_dark"], 16, 6, 1)

    vox("Pegboard", 0, 3.4, 8, board, 16, 1, 10)
    vox("PegTrim", 0, 3.2, 18, p["wood"], 17, 1, 1)
    for ix in range(-6, 7, 2):
        for iz in (10, 13, 16):
            vox(f"Hole{ix}{iz}", ix, 2.9, iz, hole, 1, 1, 1)

    # Hammer
    vox("HammerHead", -5, 2.6, 15, p["metal"], 3, 1, 1)
    vox("HammerHandle", -5, 2.6, 11, handle, 1, 1, 4)
    # Wrench
    vox("Wrench", -1.5, 2.6, 11, p["metal"], 1, 1, 5)
    vox("WrenchJawL", -2.2, 2.6, 16, p["metal"], 1, 1, 1)
    vox("WrenchJawR", -0.8, 2.6, 16, p["metal"], 1, 1, 1)
    vox("WrenchJawTop", -1.5, 2.6, 17, p["metal"], 2, 1, 1)
    # Screwdriver
    vox("Driver", 2, 2.6, 11, handle, 1, 1, 4)
    vox("DriverTip", 2, 2.6, 15, p["metal"], 1, 1, 2)
    # Saw
    vox("SawBlade", 5.2, 2.6, 13, saw, 1, 1, 5)
    vox("SawTeeth", 5.8, 2.6, 13, saw, 1, 1, 5)
    vox("SawHandle", 5.4, 2.6, 11, handle, 2, 1, 2)

    # Bench tools
    vox("Toolbox", -5.2, -1.2, 8, box, 5, 3, 3)
    vox("ToolboxLid", -5.2, -1.2, 11, p["metal"], 5, 3, 1)
    vox("ToolboxHandle", -5.2, -1.2, 12, p["metal"], 2, 1, 1)

    # Voxel gear with teeth.
    vox("GearHub", 0.4, -1.4, 8, gear, 2, 2, 1)
    for i, (dx, dy) in enumerate(
        ((0, 1.6), (0, -1.6), (1.6, 0), (-1.6, 0), (1.2, 1.2), (-1.2, 1.2), (1.2, -1.2), (-1.2, -1.2))
    ):
        vox(f"Tooth{i}", 0.4 + dx, -1.4 + dy, 8, gear, 1, 1, 1)

    vox("Chip", 5.4, -1.4, 8, chip, 3, 2, 1)
    vox("ChipPinA", 4.4, -2.4, 8, p["ink"], 1, 1, 1)
    vox("ChipPinB", 6.4, -2.4, 8, p["ink"], 1, 1, 1)
    vox("ChipPinC", 4.4, -0.4, 8, p["ink"], 1, 1, 1)
    vox("ChipPinD", 6.4, -0.4, 8, p["ink"], 1, 1, 1)
    marker_front(-0.9)


def build_education():
    p = desk_palette("Edu")
    shelf = mat("EduShelf", (0.38, 0.24, 0.12))
    books = [
        mat("EduBookA", (0.12, 0.32, 0.78)),
        mat("EduBookB", (0.74, 0.2, 0.18)),
        mat("EduBookC", (0.16, 0.55, 0.34)),
        mat("EduBookD", (0.84, 0.64, 0.16)),
        mat("EduBookE", (0.46, 0.22, 0.64)),
    ]
    page = mat("EduPage", (0.93, 0.9, 0.82))
    cap = mat("EduCap", (0.08, 0.08, 0.1))
    tassel = mat("EduTassel", (0.86, 0.68, 0.14))
    globe = mat("EduGlobe", (0.18, 0.42, 0.78))
    land = mat("EduLand", (0.22, 0.58, 0.3))
    diploma = mat("EduDiploma", (0.9, 0.86, 0.72))

    vox("Back", 0, 2.2, 0, p["wood_dark"], 14, 1, 18)
    vox("SideL", -6.5, 0.4, 0, p["wood"], 1, 5, 18)
    vox("SideR", 6.5, 0.4, 0, p["wood"], 1, 5, 18)
    vox("Top", 0, 0.4, 18, p["wood"], 14, 5, 1)
    vox("Mid", 0, 0.4, 11, shelf, 12, 4, 1)
    vox("Low", 0, 0.4, 5, shelf, 12, 4, 1)
    vox("Base", 0, 0.4, 0, p["wood_dark"], 14, 5, 1)

    # Lower shelf books
    heights = (4, 5, 3, 5, 4, 3, 5)
    for i, h in enumerate(heights):
        vox(f"BookLow{i}", -5 + i * 1.6, 0.2, 6, books[i % 5], 1, 3, h)
    # Upper shelf books
    heights_hi = (4, 3, 5, 4, 3, 5, 4)
    for i, h in enumerate(heights_hi):
        vox(f"BookHi{i}", -5 + i * 1.6, 0.2, 12, books[(i + 2) % 5], 1, 3, h)

    vox("OpenL", -1.4, -0.6, 12, page, 3, 2, 1)
    vox("OpenR", 1.4, -0.6, 12, page, 3, 2, 1)
    vox("OpenSpine", 0, -0.6, 12, p["wood_dark"], 1, 2, 1)

    # Graduation cap, large enough to read from the path.
    vox("CapBoard", 0, 0.4, 19, cap, 6, 6, 1)
    vox("CapTop", 0, 0.4, 20, cap, 3, 3, 2)
    vox("Tassel", 2.4, -1.6, 17, tassel, 1, 1, 3)
    vox("TasselTip", 2.4, -1.6, 16, tassel, 1, 1, 1)

    # Lectern
    vox("LecternPost", 9.2, -1.2, 0, p["wood_dark"], 1, 1, 9)
    vox("LecternTop", 9.2, -1.6, 9, p["wood"], 5, 4, 1)
    vox("LecternBook", 9.2, -2.2, 10, page, 3, 2, 1)
    vox("LecternPage", 9.2, -2.2, 11, diploma, 3, 2, 1)

    # Globe on the top-left of the case
    vox("GlobeStand", -4.6, 0.2, 19, p["metal"], 1, 1, 1)
    vox("Globe", -4.6, 0.2, 20, globe, 3, 3, 3)
    vox("LandA", -4.6, -1.2, 21, land, 1, 1, 1)
    vox("LandB", -3.4, 0.2, 21, land, 1, 1, 1)

    vox("Badge", 0, -2.2, 2, p["accent"], 4, 1, 1)
    marker_front(-0.9)


def build_experience():
    p = desk_palette("Exp")
    case = mat("ExpCase", (0.18, 0.2, 0.24))
    leather = mat("ExpLeather", (0.42, 0.22, 0.12))
    brass = mat("ExpBrass", (0.74, 0.56, 0.2), roughness=0.38)
    folder_a = mat("ExpFolderA", (0.84, 0.7, 0.28))
    folder_b = mat("ExpFolderB", (0.18, 0.42, 0.74))
    folder_c = mat("ExpFolderC", (0.72, 0.22, 0.2))
    plaque = mat("ExpPlaque", (0.12, 0.14, 0.18))
    year = mat("ExpYear", (0.88, 0.84, 0.74))

    vox("Cabinet", 0, 0.4, 1, p["wood"], 16, 7, 7)
    vox("CabinetTop", 0, 0.4, 8, p["wood_dark"], 17, 8, 1)
    vox("DoorL", -3.8, -3.2, 2, case, 7, 1, 5)
    vox("DoorR", 3.8, -3.2, 2, case, 7, 1, 5)
    vox("HandleL", -0.8, -3.8, 4, brass, 1, 1, 1)
    vox("HandleR", 0.8, -3.8, 4, brass, 1, 1, 1)
    vox("FootL", -6.5, -2.2, 0, p["wood_dark"], 1, 1, 1)
    vox("FootR", 6.5, -2.2, 0, p["wood_dark"], 1, 1, 1)
    vox("FootLB", -6.5, 3, 0, p["wood_dark"], 1, 1, 1)
    vox("FootRB", 6.5, 3, 0, p["wood_dark"], 1, 1, 1)

    vox("Briefcase", -4.4, -0.4, 9, leather, 5, 3, 4)
    vox("BriefcaseLid", -4.4, -0.4, 13, leather, 5, 3, 1)
    vox("BriefcaseHandle", -4.4, -0.4, 14, brass, 2, 1, 1)
    vox("BriefcaseLatch", -4.4, -2, 11, brass, 1, 1, 1)
    vox("BriefcaseBand", -4.4, -0.4, 11, p["wood_dark"], 5, 3, 1)

    vox("Folder1", 3.2, -0.2, 9, folder_a, 5, 3, 1)
    vox("Folder2", 3.4, 0.0, 10, folder_b, 5, 3, 1)
    vox("Folder3", 3.0, 0.2, 11, folder_c, 5, 3, 1)
    vox("FolderTab", 4.6, -1.4, 12, p["cream"], 2, 1, 1)

    vox("Mug", 0.2, -1.6, 9, p["cream"], 1, 1, 2)
    vox("MugHandle", -0.6, -1.6, 9.4, p["cream"], 1, 1, 1)

    # Career timeline board. Year marks face the front (-Y).
    vox("PlaqueBase", 10.2, 0.2, 0, p["wood_dark"], 3, 4, 1)
    vox("Plaque", 10.2, 0.4, 1, plaque, 3, 2, 15)
    vox("Rail", 10.2, -0.7, 2, p["metal"], 1, 1, 13)
    for i, iz in enumerate((3, 6, 9, 12)):
        vox(f"Year{i}", 10.2, -1.0, iz, p["accent"] if i == 3 else year, 2, 1, 1)
        vox(f"Tick{i}", 10.2, -0.7, iz, brass, 1, 1, 1)
    marker_front(-0.95)


BUILDERS = {
    "about": build_about,
    "projects": build_projects,
    "skills": build_skills,
    "education": build_education,
    "experience": build_experience,
}


def main():
    for station_id, builder in BUILDERS.items():
        cam = reset_scene()
        builder()
        ground_and_center()
        mins, maxs = bounds()
        size = maxs - mins
        print(
            f"{station_id} bounds {tuple(round(v, 3) for v in mins)} "
            f"{tuple(round(v, 3) for v in maxs)} size {tuple(round(v, 3) for v in size)}"
        )
        if mins.z < -0.02:
            print(f"WARNING {station_id} dips below ground: {mins.z:.3f}")
        glb = OUT_DIR / f"station_{station_id}.glb"
        export_glb(glb)
        render_preview(cam, PREVIEW_DIR / f"{station_id}-threequarter.png")
        render_preview(cam, PREVIEW_DIR / f"{station_id}-front.png", view="front")
        print("exported", glb, "bytes", glb.stat().st_size)


if __name__ == "__main__":
    main()
