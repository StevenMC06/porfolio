"""Run in a disposable background Blender process on the Phase 6 copy."""
import bpy
from pathlib import Path
import sys

mode = sys.argv[-1]
scene = bpy.data.scenes["Phase 5.5 • " + mode.title()]
bpy.context.window.scene = scene
dest = Path(bpy.data.filepath).parent / "phase6"
scene.render.engine = "CYCLES"
scene.cycles.samples = 32
scene.cycles.max_bounces = 5
scene.cycles.use_adaptive_sampling = True
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = -1
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.color_depth = "16"
bpy.ops.object.select_all(action="DESELECT")
targets = [o for o in scene.objects if o.get("lightmap_receiver")]
assert len(targets) == 111
for o in scene.objects:
    if o.type == "LIGHT":
        # Keep environmental light. In particular the desk, bedside and rim
        # sources must follow their respective objects at runtime.
        o.hide_render = o.name not in {"Sun through mullions", "Sky window", "Open sky", "Oak bounce", "Moonlight", "Blue hour", "Warm return", "Sofa edge"}
    elif o in targets:
        o.select_set(True)
    else:
        o.hide_render = True
bpy.context.view_layer.objects.active = targets[0]
bpy.ops.object.join()
atlas = bpy.context.active_object
atlas.data.uv_layers.active = atlas.data.uv_layers["Lightmap"]
image = bpy.data.images.new(mode, width=4096, height=4096, float_buffer=True, alpha=False)
for mat in set(atlas.data.materials):
    nodes = mat.node_tree.nodes
    dst = nodes.new("ShaderNodeTexImage")
    dst.image = image
    nodes.active = dst
status = bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"},
                             margin=5, margin_type="EXTEND", uv_layer="Lightmap",
                             use_clear=True)
assert status == {"FINISHED"}
image.save_render(str(dest / (mode + ".png")), scene=scene)
print("Cycles baked", mode, len(atlas.data.loop_triangles), flush=True)
