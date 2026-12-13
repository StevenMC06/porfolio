"""Export one common model. Only run on a disposable Blender copy."""
import bpy, json, struct
from pathlib import Path
from mathutils import Matrix
from math import pi

scene = bpy.data.scenes["Phase 5.5 • Day"]
night = bpy.data.scenes["Phase 5.5 • Night"]
bpy.context.window.scene = scene
dest = Path(bpy.data.filepath).parents[1] / "public/models/room-v2"
dest.mkdir(exist_ok=True, parents=True)
for sc in (night, scene):
    bpy.context.window.scene = sc
    bpy.context.view_layer.update()
camera = scene.camera
axis = Matrix.Rotation(-pi / 2, 4, 'X')
view = axis @ camera.matrix_world
manifest = dict(camera=dict(name=camera.name, position=list(view.translation),
    quaternion=list(view.to_quaternion())[1:] + [view.to_quaternion().w],
    scale=camera.data.ortho_scale, near=camera.data.clip_start, far=camera.data.clip_end,
    aspect=scene.render.resolution_x/scene.render.resolution_y),
    interactions=[], emission={}, lights={})
for sc, key in [(scene,'day'),(night,'night')]:
    manifest["lights"][key] = [dict(name=o.name,position=list(axis @ o.location),
        energy=o.data.energy,color=list(o.data.color)) for o in sc.objects if o.type=='LIGHT']
def emission(m):
    node=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not node:return [0]*3
    return [v*node.inputs['Emission Strength'].default_value for v in node.inputs['Emission Color'].default_value[:3]]
for o in scene.objects:
    if o.type in ('EMPTY','ARMATURE') or o.get('square') or o.name.startswith(('Sky glass','Hour','Minute','Seconds')):
        o['interactionId']=o.name
        manifest['interactions'].append(dict(name=o.name, parent=o.parent.name if o.parent else None,
           pivot=list(axis @ o.matrix_world.translation),square=o.get('square'),bones=list(o.data.bones.keys()) if o.type=='ARMATURE' else None))
    if o.name=='Sky glass':
        o['windowSurface']=True
        o.material_slots[0].material=bpy.data.materials.new('Seattle window')
        continue
    other=night.objects.get('Night | '+o.name)
    if other:
        for slot,b in zip(o.material_slots,other.material_slots):
            manifest['emission'][slot.material.name]=[emission(slot.material),emission(b.material)]
    if o.type=='MESH':
        o['sourceName']=o.name

# Shared parents can pull night-only children into the active glTF scene.
for o in list(night.objects):
    if o.name not in scene.objects:
        bpy.data.objects.remove(o, do_unlink=True)
# Keep per-object overrides on the evaluated mesh through modifier application.
for o in scene.objects:
    if o.type == "MESH" and any(slot.link == "OBJECT" for slot in o.material_slots):
        mats = [slot.material for slot in o.material_slots]
        o.data = o.data.copy()
        for slot, mat in zip(o.material_slots, mats):
            slot.link = "DATA"
            slot.material = mat
# Flatten procedural node networks to portable PBR constants in the export process.
for m in set(slot.material for o in scene.objects for slot in o.material_slots if slot.material):
    if not m.use_nodes:continue
    shader=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not shader:continue
    for socket in shader.inputs:
        for link in list(socket.links):
            if socket.name=='Base Color' and link.from_node.type=='MIX_RGB':
                socket.default_value=link.from_node.inputs[1].default_value
            m.node_tree.links.remove(link)
target=dest/'room.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_active_scene=True,
    export_apply=True,export_extras=True,export_animations=False,export_cameras=True,
    export_lights=False,export_meshopt_compression_enable=True,export_meshopt_extension='EXT_meshopt_compression')
with open(target,'rb') as f:
    f.seek(12)
    length=struct.unpack('<I',f.read(4))[0]
    f.read(4)
    model=json.loads(f.read(length))
names={n.get('name') for n in model['nodes']}
print('missing roots',[r['name'] for r in manifest['interactions'] if r['name'] not in names])
print(target.stat().st_size,model.get('extensionsRequired'),len(model.get('skins',[])),len(model.get('materials',[])),model.get('cameras'))
(dest/'interactions.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
assert not set(manifest['emission']).difference(m['name'] for m in model['materials'])
assert len(model['skins'][0]['joints']) == 14
assert sum(model['accessors'][p['indices']]['count'] for n in model['nodes'] if 'mesh' in n for p in model['meshes'][n['mesh']]['primitives']) == 252017 * 3
