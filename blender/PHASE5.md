# Bedroom lighting review

Open [Phase 5](room-v2-phase5.blend) and use Blender’s scene selector to switch between **Phase 5 • Day** and **Phase 5 • Night**. Choose the Review camera and rendered shading. The scenes share the room, rig and camera. Each has its own world, lighting collection and object-level material overrides for the sky, monitors, keys, RGB strips and lamp. Adjusting shared furniture or camera data affects both scenes.

[Day](room-v2-phase5-day.png) · [Night](room-v2-phase5-night.png) · [Desk](room-v2-phase5-night-desk.png) · [Julio](room-v2-phase5-night-face.png) · [Comparison](room-v2-phase5-comparison.png)

The live reference did not load. I inspected the public [day atlas](https://github.com/geekzahra/myresume/blob/main/public/assets/textures/bakedTextureDaycmp.webp), [night atlas](https://github.com/geekzahra/myresume/blob/main/public/assets/textures/roomTextureNightcmp.webp) and [room shader](https://github.com/geekzahra/myresume/blob/main/src/RoomModel/shaders/Room/fragment.glsl). The warmer daylight, cooler night shadows and independent local light controls informed this setup. All lighting in these renders was created for this bedroom.

## Static lightmaps after approval

1. In a disposable scene copy, include only the 111 meshes with the custom property `lightmap_receiver` set to true, the world and the chosen lighting rig. These meshes cover the cutaway, base, oak planks, window frame and curtain track. The static bevels were converted to their evaluated meshes before unwrapping. Keep Phase 4 for the editable modifier stacks.
2. Use the second UV set, `Lightmap`, for the two identical 4096² layouts. The first UV set, `Surface`, is available for surface detail. The 666 charts have 12 pixels of separation at 4K. Allow up to 5 pixels of dilation per edge. Check seams, especially on narrow trim, before compressing.
3. Exclude every other mesh as both a receiver and a shadow caster. This includes Julio, toys, chess pieces, curtains, desk, collectibles, furniture, display surfaces and sky glass. Selecting only the receivers is insufficient if excluded objects remain visible to bake rays. Keep lamp and monitor spill adjustable by omitting those lights from the permanent pass.
4. Bake diffuse lighting without albedo, glass, glossy reflection or emission. Use static direct and indirect light. Test by hiding the dynamic group and checking the empty floor and walls for silhouettes. Keep contact shadows and reflections from movable objects dynamic.

## Proposed Three.js integration

Export one copy of the room and rig. Retain independent interaction roots, skin weights and emissive slots. Verify that the second UV set arrives as TEXCOORD_1. Blend decoded day and night irradiance in linear space with a single 0–1 time parameter before multiplying by diffuse albedo. Avoid adding direct lights to static surfaces a second time. Apply tone mapping once at output.

Drive the sky, background, probe lighting for dynamic meshes, keyboard, screens, RGB, lamp and bedside intensity from the same transition. Use a small number of runtime lights with shadow budgets, plus dynamic contact shadows beneath Julio and movable objects. Test midpoint exposure and a moving paw before enabling the transition on the website. Blender’s procedural materials and world nodes will need explicit web equivalents.

## Pre-bake budget and verification

Each scene has 252,017 evaluated triangles and 152 assigned materials. The two modes share 136 materials, with 168 distinct materials across both. Static receivers account for 47,508 triangles. Rigged meshes account for 72,604. Camera transforms, orthographic scale, object transforms and per-object triangle counts matched Phase 4 in both scenes. Julio’s fur uses softer shading normals without remeshing.

The UV check found 64.36% atlas coverage, zero overlapping triangle interiors, zero degenerate triangles and no out-of-bounds coordinates. A temporary day-only GLB test retained one skin and 111 meshes with TEXCOORD_1. It measured 7,837,324 bytes without materials, animations, lights or camera.

Allow roughly 8–10 MB for uncompressed geometry, skin and material definitions. Two 4K lightmaps at 4–8 bits per pixel with mipmaps would add roughly 22–45 MB, giving a 30–55 MB planning range before additional surface textures or transport compression. This is a budget, not a measured final download. Browser performance, material fidelity and seam quality after baking remain untested. Batch static draws by material in the export copy and profile on mobile before shipping.
