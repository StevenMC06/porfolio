import { Loader } from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

async function read(url: string) {
  const zipped = typeof DecompressionStream !== "undefined";
  const response = await fetch(zipped ? url + ".bin" : url);
  if (!response.ok || !response.body) throw new Error("The room model could not be loaded.");
  const body = zipped ? new Response(response.body.pipeThrough(new DecompressionStream("gzip"))) : response;
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await body.arrayBuffer(), "");
}

// Downloads the gzipped model, about a third of the original size.
export class RoomLoader extends Loader<GLTF> {
  load(url: string, onLoad: (data: GLTF) => void, _onProgress?: (event: ProgressEvent) => void, onError?: (error: unknown) => void) {
    read(url).then(onLoad, onError);
  }
}
