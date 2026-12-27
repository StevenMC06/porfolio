import * as T from "three";
import { camera as view } from "../../../public/models/room-v2/interactions.json";
import type { Interaction } from "./interactions";

// World-space center and visible span at the approved orthographic angle.
const targets: Record<Interaction,[number,number,number,number]> = {
  julio: [.30,.25,.62,1.68], desk: [1.76,.9,.19,3.25], laptop: [1.96,.94,1.04,1.22],
  radio: [-1.27,1.07,2.13,1.12], bookshelf: [2,1.24,-1.47,3.55],
  chess: [.64,.09,-.31,1.06], porsche: [-.64,.52,.37,.88],
  airplane: [0,.85,0,7.8], window: [0,1.35,-2.64,5.34], clothes: [-.7,.68,.62,3.75],
};

// The approved framing leaves a margin at each side. When width is the limit,
// as on phones, use most of it. The homepage still image matches this in CSS.
export function overviewZoom(width: number, height: number) {
  return Math.min(width * 1.15, height * view.aspect) / view.scale;
}

// Where a visitor has pinched or dragged to, in overview pixels from the center.
export type Look = { zoom: number; x: number; y: number };
export const zoomLimits = [1, 4] as const;

export function createView(look: Look) {
  const origin = new T.Vector3().fromArray(view.position);
  const rotation = new T.Quaternion().fromArray(view.quaternion);
  const right = new T.Vector3(1,0,0).applyQuaternion(rotation);
  const up = new T.Vector3(0,1,0).applyQuaternion(rotation);
  const start = origin.clone(), end = origin.clone();
  let active: Interaction | null = null;
  let w = 0, h = 0, from = 1, zoom = 1, began = 0;
  const seen = { ...look };
  return (camera: T.Camera & {zoom:number;updateProjectionMatrix():void}, width:number, height:number,
    id:Interaction|null, time:number, reduced:boolean) => {
    const looked = !id && (seen.zoom !== look.zoom || seen.x !== look.x || seen.y !== look.y);
    if (w !== width || h !== height || active !== id || looked) {
      const resized = w !== width || h !== height;
      // A rotated phone starts again from the whole room.
      if (resized && w) Object.assign(look, { zoom: 1, x: 0, y: 0 });
      Object.assign(seen, look);
      w = width;
      h = height;
      active = id;
      began = resized || looked ? time - 1 : time;
      start.copy(camera.position);
      from = camera.zoom;
      camera.quaternion.copy(rotation);
      Object.assign(camera,{near:view.near,far:view.far});
      end.copy(origin);
      zoom = overviewZoom(w,h);
      if (id) {
        const [x,y,z,span] = targets[id];
        const offset = new T.Vector3(x,y,z).sub(origin);
        const mobile = w <= 760;
        const widthAvailable = mobile ? w : w-400;
        const heightAvailable = mobile ? h*.58 - 64 : h-90;
        zoom = Math.max(1, Math.min(widthAvailable,heightAvailable)/span);
        end.addScaledVector(right, offset.dot(right) + (w-widthAvailable)/2/zoom);
        end.addScaledVector(up, offset.dot(up) - (mobile ? h*.21-32 : -22)/zoom);
      } else {
        end.addScaledVector(right, look.x / zoom);
        end.addScaledVector(up, -look.y / zoom);
        zoom *= look.zoom;
      }
    }
    const t = reduced ? 1 : T.MathUtils.smootherstep(time-began,0,.78);
    if (t === 1 && camera.position.equals(end) && camera.zoom === zoom) return false;
    if (t === 1) camera.position.copy(end);
    else camera.position.lerpVectors(start,end,t);
    camera.zoom = t === 1 ? zoom : T.MathUtils.lerp(from,zoom,t);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return t < 1;
  };
}
