// Builds the smaller files the website downloads. Run after export.py and textures.mjs.
import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import sharp from "sharp";

const dir = "public/models/room-v2/";
// Named .bin so hosts do not add their own Content-Encoding.
await writeFile(dir + "room.glb.bin", gzipSync(await readFile(dir + "room.glb"), { level: 9 }));
for (const mode of ["day", "night"]) {
  await sharp(`${dir}${mode}-light.webp`).resize(2048).webp({ quality: 88 }).toFile(`${dir}${mode}-light-small.webp`);
}
