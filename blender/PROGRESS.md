# Bedroom v2 progress

**2026-12-12 · Phase 6 approved.** [Open the browser preview](http://127.0.0.1:3000/room-v2/) or see the [export report](PHASE6.md).

## Version history

| Version | Changes | Scene and backup | Renders |
| --- | --- | --- | --- |
| 1 · Approved | Room shell, floor, curtains, furniture layout, orthographic camera and lighting | [Scene](room-v2.blend) · [Backup](room-v2-phase1-backup.blend) | [Room](room-v2.png) |
| 2 · Completed | Detailed furniture, desk equipment, bedding, books, clothing and radio | [Scene](room-v2-phase2.blend) · [Backup](room-v2-phase2-backup.blend) | [Room](room-v2-phase2.png) |
| 3 · Completed | Display models, watches, prints, UW pennant, desk accessories and materials | [Scene](room-v2-phase3.blend) · [Backup](room-v2-phase3-backup.blend) | [Room](room-v2-phase3-room.png) · [Desk](room-v2-phase3-desk.png) · [Models](room-v2-phase3-collectibles.png) · [Watches](room-v2-phase3-watches.png) |
| 4 · Intermediate | Rig, collar, toys and chessboard before modeling Julio from photos | [Checkpoint](room-v2-phase4-rig-checkpoint.blend) | — |
| 4 · Completed | Julio’s resting pose, modeled curls, silver muzzle, teal collar, toys and 25 selectable chess pieces | [Scene](room-v2-phase4.blend) · [Backup](room-v2-phase4-backup.blend) | [Room](room-v2-phase4-room.png) · [Face](room-v2-phase4-face.png) · [Play area](room-v2-phase4-play.png) |
| 5 · Lighting approved | Day and night lighting, emissive variants, surface shading and static lightmap UVs | [Scene](room-v2-phase5.blend) · [Starting copy](room-v2-phase5-start.blend) · [Backup](room-v2-phase5-backup.blend) | [Comparison](room-v2-phase5-comparison.png) · [All renders and report](PHASE5.md) |
| 5.5 · Approved | Seattle skyline, Mount Rainier, city lights and Fresnel reflections | [Scene](room-v2-phase5-5.blend) · [Backup](room-v2-phase5-5-backup.blend) | [Day](room-v2-phase5-5-day.png) · [Night](room-v2-phase5-5-night.png) · [Day window](room-v2-phase5-5-day-window.png) · [Night window](room-v2-phase5-5-night-window.png) |
| 6 · Approved | Cycles atlases, Meshopt GLB, fixed camera and browser lighting | [Scene](room-v2-phase6.blend) · [Backup](room-v2-phase6-backup.blend) · [Starting copy](room-v2-phase6-start.blend) | [Day](room-v2-phase6-day.png) · [Night](room-v2-phase6-night.png) · [Mobile](room-v2-phase6-mobile.png) |

## Seattle window for Three.js

The two scenes use the same existing glass mesh and its new `Window` UVs. The camera sees Seattle. Other rays still see the Phase 5 sky so the city cannot cast shadows or relight the room. The reflection is a stylized, static projection of the room. Its intensity responds to view angle, but the furnishings in the reflection will not track movement.

The four [window maps](room-v2-phase5-5-textures/) are also packed into the blend. For the web, sample the 1920 × 1350 day and night skies and 960 × 675 reflection pair with the same UVs. Decode sRGB, then crossfade each pair in linear space using the existing lighting transition parameter. Use a dielectric Fresnel term for IOR 1.46. Multiply by 1.94 during the day and 3.3 at night, with caps of 0.13 and 0.21 respectively. Interpolate both settings with the transition. Screen the reflection over the sky using that weight. Keep the result on the window surface and outside the static bake. No live reflection camera is required.

## Verification log

- 2026-12-12 — Phase 6 passed the production build, type check, lint with four existing warnings, all 10 production Playwright tests and a separate development preview test. Verified both scenes reopen and both new backup pairs match. See [Phase 6](PHASE6.md) for the historical checksum exception and browser limitations.

- 2026-12-12 — Saved Phase 5.5 separately. Compared camera, transforms, light energy and color with Phase 5. Confirmed that the four window maps are packed and the Phase 5.5 backup matches. No final lightmaps baked.

- 2026-12-12 — Checked both Phase 5 cameras, transforms and triangle counts against Phase 4. Inspected five renders, validated the UV atlas and tested a temporary geometry export. No baking or website changes. See [lighting notes](PHASE5.md).


- 2026-12-12 — Tested blinking and deformation on the 14-bone rig and restored the resting pose. Checked the original object transforms, camera scale and light power against Phase 3. Reviewed all three renders. GLB export and browser performance remain untested.
- 2026-12-12 — Compared all four scene and backup pairs byte for byte. Recorded and verified nine Blender files and nine renders in [SHA256SUMS](SHA256SUMS).

## Future revisions

1. Verify the saved backup and choose a new filename before editing. The next Phase 6 revision can use `room-v2-phase6-r02.blend`.
2. Save meaningful intermediate stages with a descriptive suffix. Give final previews the same version prefix as the scene. Create a matching backup and compare it with the saved scene.
3. From the blender directory, run `shasum -a 256 -c SHA256SUMS` to verify prior files. Append checksums for new files only, then verify again.
4. Add a dated update here with links, changes, checks, limitations and approval status. Share progress during work and stop for visual review before advancing.
