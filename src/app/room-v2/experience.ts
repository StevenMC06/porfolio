import * as T from "three";
import { createView, type Look } from "./camera";
import { createCollectibles, protectCollectibles } from "./collectibles";
import { createStudy, protectStudy } from "./study";
import { createJulio } from "./julio";
import type { Controls, Frame, Interaction } from "./interactions";
import type { prepareRoom } from "./materials";

export function protectPivots(root: T.Group) {
  protectCollectibles(root);
  protectStudy(root);
}

const aliases: Record<string,Interaction> = {
  "Julio | Pose":"julio", "Julio • Teal football":"julio", "Julio • Chew bone":"julio",
  Desk:"desk", Keyboard:"desk", Mouse:"desk", Headphones:"desk", "Desk Lamp":"desk",
  "Monitor 1":"desk", "Monitor 2":"desk", Chair:"desk", "Coffee mug":"desk",
  Laptop:"laptop", Radio:"radio", Bookshelf:"bookshelf", Power:"bookshelf",
  "Die With Zero":"bookshelf", "Designing Data-Intensive Applications":"bookshelf",
  "Chess • Opera Game after 12...Rd8":"chess", "911 • Weissach":"porsche",
  "Porsche 911 GT3 RS":"porsche", "Airliner • Pacific":"airplane",
  "Flight • Seattle":"airplane", "Sky glass":"window",
};

export function identify(node: T.Object3D | null) {
  while (node) {
    const name: string = node.userData.interactionId ?? "";
    const id = aliases[name] ?? (/^(Book |Stack )/.test(name) ? "bookshelf" :
      /^(Clothes |Sneakers )/.test(name) ? "clothes" : null);
    if (id) return {id, name};
    node = node.parent;
  }
  return null;
}

// A tabletop model can be narrower than a fingertip. Expand its target only
// when a tap missed the selectable geometry, using the live camera projection.
function touchTargets(root: T.Group) {
  const small = new Set(["Airliner • Pacific", "Porsche 911 GT3 RS", "Chess • Opera Game after 12...Rd8", "Laptop", "Radio", "Julio | Pose"]);
  const anchors: {name: string; center: T.Vector3}[] = [];
  root.updateMatrixWorld(true);
  root.traverse(node => {
    const name = node.userData.interactionId;
    if (small.has(name)) anchors.push({name, center: new T.Box3().setFromObject(node).getCenter(new T.Vector3())});
  });
  return (pointer: T.Vector2, camera: T.Camera, width: number, height: number) => {
    let closest = 22;
    let target = null;
    for (const {name, center} of anchors) {
      const projected = center.clone().project(camera);
      const distance = Math.hypot((projected.x-pointer.x)*width/2, (projected.y-pointer.y)*height/2);
      if (distance < closest) {
        closest = distance;
        target = {name, id: aliases[name]};
      }
    }
    return target;
  };
}

// In debug previews, sample the actual pose relative to its resting transform.
function measure(root:T.Group) {
  const tracks: Array<{id: Interaction; node: T.Object3D; rest: T.Matrix4}> = [];
  root.updateMatrixWorld(true);
  root.traverse(node => {
    const hit = identify(node);
    if (hit && (node.userData.interactionId || node.userData.square || ["Head","Swivel","Hinge","Pacific aircraft"].includes(node.name)))
      tracks.push({ id:hit.id, node, rest:node.matrix.clone() });
  });
  let action = -1, max = 0;
  return (controls:Controls) => {
    if (action !== controls.action) { action = controls.action; max = 0; }
    for (const {id,node,rest} of tracks) {
      if (id !== controls.selected) continue;
      for (let i=0;i<16;i++) max = Math.max(max, Math.abs(rest.elements[i]-node.matrix.elements[i]));
      if (id === "porsche") max = Math.max(max, node.userData.lights ?? 0);
    }
    return JSON.stringify({[controls.selected ?? "none"]:max});
  };
}

export function createExperience(room: ReturnType<typeof prepareRoom>) {
  const {root} = room;
  const study = createStudy(root), julio = createJulio(root);
  const actors = [study, julio, createCollectibles(root)];
  const look: Look = { zoom: 1, x: 0, y: 0 };
  const view = createView(look);
  const sample = new URLSearchParams(location.search).has("debug") ? measure(root) : null;
  let last = -1, previous = 0, elapsed = 0, shadow = true;
  let mounted = false;
  return {
    look,
    // Strict Mode replays the effect synchronously with the same scene.
    mount() {
      mounted = true;
      return () => {
        mounted = false;
        queueMicrotask(() => {
          if (!mounted) actors.forEach(actor => actor.dispose());
        });
      };
    },
    sample,
    idle(night: boolean, reduced: boolean) {
      const frame: Frame = {
        selected: null, action: 0, ball: false, outfit: "everyday", book: 0, playing: false,
        headlights: false, chessPlaying: false, night, reduced, elapsed: 0, time: performance.now()/1000,
      };
      study.update(frame);
      julio.update(frame);
    },
    nearby: touchTargets(root),
    update(controls:Controls, camera:T.OrthographicCamera, width:number, height:number, software:boolean) {
      const time = performance.now() / 1000;
      if (last !== controls.action) {
        elapsed = 0;
        last = controls.action;
        shadow = true;
      } else {
        // A slow frame or a suspended tab should not skip a whole gesture.
        elapsed += Math.min(.32, time - previous);
      }
      previous = time;
      const frame = {...controls,time,elapsed};
      let moving = false;
      for (const actor of actors) if (actor.update(frame)) moving = true;
      if (moving || shadow || controls.reduced) room.sun.shadow.needsUpdate = true;
      shadow = moving;
      const changing = view(camera,width,height,controls.selected,time,controls.reduced);
      const weather = room.updateWeather(controls.weather,time,controls.reduced || software);
      return changing || moving || weather;
    },
  };
}
