# Seattle bedroom · Phase 6

[Local preview](http://127.0.0.1:3000/room-v2/) · [Day](room-v2-phase6-day.png) · [Night](room-v2-phase6-night.png) · [Mobile](room-v2-phase6-mobile.png) · [Manifest](../public/models/room-v2/interactions.json)

## Source and recovery

Blender MCP found 898 day objects and 908 night objects, 804 meshes per scene, 134,481 evaluated vertices, 252,017 triangles and 152 assigned materials per mode. Julio accounts for 72,604 triangles. The 14-bone skin and 25 individual chess pieces are present. There are no animation clips. All 127 interaction entries were found in the exported hierarchy. Use the interactionId extras for lookup because Three.js can normalize node names. Pivots are world positions in Y-up meters. The GLB retains local transforms and includes the approved camera. The manifest stores its Three.js pose, 8.86 m horizontal span, 8:7 framing and clip planes.

The on-disk Phase 5.5 file already differed from its historical checksum. The original 5.5 backup still matches that checksum. The Phase 6 starting copy matches the current 5.5 file byte for byte. Background Blender initially exposed only the day bedroom. Both approved scenes were recovered from live Blender as a separate library and saved with persistent users in [Phase 6](room-v2-phase6.blend). Verified both scenes reopen and the new backup is identical. The historical checksum list is unchanged. Verify the new files from this directory with `shasum -a 256 -c SHA256SUMS.phase6`.

## Reproduction

From the repository root, run these in separate background Blender 5.3 processes. The scripts modify only in-memory working data. The PNG masters are external.

```sh
blender -b blender/room-v2-phase6.blend --python-exit-code 1 -P blender/phase6/bake.py -- day
blender -b blender/room-v2-phase6.blend --python-exit-code 1 -P blender/phase6/bake.py -- night
blender -b blender/room-v2-phase6.blend --python-exit-code 1 -P blender/phase6/export.py
node blender/phase6/textures.mjs
```

Cycles baked direct and indirect diffuse lighting at 32 samples on 111 static meshes with 47,508 triangles using the same Lightmap UV channel. All other geometry was excluded from both bakes. WebP maps comprise two 4096² lightmaps, two 1920 × 1350 skies and two 960 × 675 reflection maps. The glass uses the approved projected reflections and a Fresnel approximation. Reflections do not track moved furnishings. The preview interpolates maps in linear space and updates the 15 emissive variants independently. Shadows are computed separately and cached while poses remain fixed. When adding motion, invalidate the shadow map on pose changes and request a frame.

## Measurements and limits

The Meshopt GLB is 3,676,888 bytes. All exported assets including the manifest total 6,801,500 bytes. The production Chrome run measured 4.13 MB encoded model resources and 5.00 MB including other resources, excluding the HTML document. The preview imports camera, emission and lighting data at build time. It batches rigid siblings and renders on demand. Main pass statistics were 252,017 triangles in 364 draw calls, excluding the initial shadow pass. The two 4K maps alone can occupy about 171 MiB with RGBA mipmaps. Texture memory, material switches and the skinned coat are the main remaining costs.

At 1024 × 896 on Playwright SwiftShader, the first geometry check took 2.33 seconds from navigation. The 850 ms transition produced six observed frames over 1.23 seconds under software rendering. Hardware and real phone performance are unmeasured. The mobile screenshot used a 390 × 844 viewport. Camera framing and the skyline match the reference visually. Simplified procedural surfaces and real-time lights give flatter fabric, contact shading and metal highlights than Cycles. The original homepage and room route remain unchanged.
