import * as T from "three";
import type { Frame } from "./interactions";

const planeId = "Airliner • Pacific";
const carId = "Porsche 911 GT3 RS";
const boardId = "Chess • Opera Game after 12...Rd8";

export function protectCollectibles(root: T.Group) {
  root.traverse(node => {
    if ([planeId, carId].includes(node.parent?.userData.interactionId)) node.userData.noBatch = true;
  });
}

// Opera Game, Paris 1858. The model's FEN is the position after 12...Rd8.
// Replay from the original square map so interruptions never accumulate drift.
const moves = ["d1d7", "d8d7", "h1d1", "e7e6", "b5d7", "f6d7", "b3b8", "d7b8", "d1d8"];
function operaGame(board: T.Object3D) {
  const pieces = board.children.filter(o => o.userData.square);
  const start = pieces.map(piece => ({ piece, at: piece.position.clone() }));
  const square = (key: string) => new T.Vector3(
    (key.charCodeAt(0) - 97 - 3.5) * .058, .026, (4.5 - Number(key[1])) * .058
  );
  let previous = 0;
  return (seconds: number) => {
    const playhead = T.MathUtils.clamp((seconds - .7) / .91, 0, moves.length);
    if (previous === playhead) return false;
    previous = playhead;
    board.userData.move = Math.floor(playhead);
    const occupied = new Map<string, T.Object3D>();
    for (const {piece, at} of start) {
      occupied.set(piece.userData.square, piece);
      piece.visible = true;
      piece.position.copy(at);
    }
    for (let i = 0; i < playhead; ++i) {
      const from = moves[i].slice(0, 2), to = moves[i].slice(2);
      const mover = occupied.get(from)!;
      const captured = occupied.get(to);
      const t = T.MathUtils.smootherstep(playhead - i, 0, .82);
      mover.position.lerp(square(to), t);
      mover.position.y += Math.sin(Math.PI * t) * (captured ? .094 : .04);
      if (captured && t >= .63) captured.visible = false;
      occupied.delete(from);
      occupied.set(to, mover);
    }
    return playhead < moves.length;
  };
}

function airliner(base: T.Object3D) {
  const jet = new T.Group();
  const center = new T.Vector3(0, .18, 0);
  jet.name = "Pacific aircraft";
  jet.position.copy(center);
  const created: T.BufferGeometry[] = [];
  for (const mesh of [...base.children]) {
    if (!(mesh instanceof T.Mesh) || !mesh.userData.name?.startsWith("Airliner")) continue;
    // Blender exported the stand joined to its matching paint and metal.
    // Separate the low disk and central pole, retaining both on the table.
    const alloy = mesh.userData.name.endsWith("Alloy");
    const livery = mesh.userData.name.endsWith("livery");
    if (alloy || livery) {
      const source = mesh.geometry as T.BufferGeometry;
      const index = source.index!;
      const vertices = source.getAttribute("position");
      const mount: number[] = [], flight: number[] = [];
      for (let i = 0; i < index.count; i += 3) {
        const v = index.getX(i);
        const stand = alloy ? Math.abs(vertices.getZ(v)) < .02 : vertices.getY(v) < .03;
        (stand ? mount : flight).push(v, index.getX(i+1), index.getX(i+2));
      }
      const stand = mesh.clone();
      stand.name += "_stand";
      stand.geometry = source.clone().setIndex(mount);
      mesh.geometry = source.clone().setIndex(flight);
      created.push(stand.geometry, mesh.geometry);
      base.add(stand);
    }
    jet.add(mesh);
    mesh.position.sub(center);
  }
  base.add(jet);

  // Local coordinates relative to the display. The model's nose faces -X.
  const path = new T.CatmullRomCurve3([
    center, new T.Vector3(-.42,.48,0), new T.Vector3(-.62,1.02,-.56),
    new T.Vector3(.1,1.44,-1.71), new T.Vector3(1.63,1.62,-1.69),
    new T.Vector3(2.14,1.25,-.28), new T.Vector3(1.74,1,.68),
    new T.Vector3(.89,.65,.19), new T.Vector3(.4,.38,0), center,
  ]);
  const up = new T.Vector3(0,1,0);
  const heading = new T.Matrix4(), right = new T.Vector3(), vertical = new T.Vector3();
  const tangent = new T.Vector3(), rest = new T.Quaternion();
  let previous = 0;
  return {
    fly(seconds: number) {
      const t = T.MathUtils.clamp(seconds / 6, 0, 1);
      if (previous === t) return false;
      previous = t;
      base.userData.flight = t;
      if (t === 0 || t === 1) {
        jet.position.copy(center);
        jet.quaternion.identity();
        return false;
      }
      const u = T.MathUtils.smoothstep(t, 0, 1);
      path.getPointAt(u, jet.position);
      path.getTangentAt(u, tangent).negate();
      right.crossVectors(tangent, up).normalize();
      vertical.crossVectors(right, tangent);
      jet.quaternion.setFromRotationMatrix(heading.makeBasis(tangent, vertical, right));
      jet.rotateX(-.46 * Math.sin(Math.PI * u));
      jet.quaternion.slerp(rest, 1 - T.MathUtils.smoothstep(Math.min(u, 1-u),0,.058));
      return true;
    },
    dispose() { created.forEach(geometry => geometry.dispose()); },
  };
}

function porsche(car: T.Object3D) {
  // One shared radial texture provides lens bloom and soft pools on the tabletop.
  const size = 64;
  const pixels = new Uint8Array(size * size * 4).fill(255);
  for (let i = 0; i < size * size; i++) {
    const radius = Math.hypot((i % size) - 31.5, Math.floor(i / size) - 31.5) / 32;
    pixels[4*i+3] = 255 * Math.max(0, 1-radius) ** 2;
  }
  const glow = new T.DataTexture(pixels, size, size);
  glow.magFilter = T.LinearFilter;
  glow.needsUpdate = true;
  const surface = new T.PlaneGeometry(1, 1);
  const options = {map: glow, transparent:true, blending:T.AdditiveBlending, depthWrite:false};
  const groups = [false, true].map(rear => {
    const mesh = car.children.find(o => o instanceof T.Mesh &&
      o.material.name.endsWith(rear ? "Rear LED" : "Projector")) as T.Mesh;
    const lens = (mesh.material as T.MeshStandardMaterial).clone();
    mesh.material = lens;
    const initial = lens.emissive.clone();
    const tint = new T.Color(rear ? 0xff2214 : 0xfff6d8);
    const halo = new T.SpriteMaterial({...options, color:tint});
    const reflection = new T.MeshBasicMaterial({...options, color:tint});
    const lights = new T.Group();
    for (const side of [-1,1]) {
      const spot = new T.Sprite(halo);
      spot.position.set(rear ? .175 : -.163, rear ? .04 : .064, side * .05);
      spot.scale.setScalar(rear ? .064 : .085);
      const pool = new T.Mesh(surface,reflection);
      pool.rotation.x = -Math.PI/2;
      pool.position.set(rear ? .184 : -.19,.001,side*.05);
      pool.scale.set(rear ? .1 : .15,.091,1);
      lights.add(spot,pool);
    }
    lights.visible = false;
    car.add(lights);
    return {lens, halo, reflection, lights, tint, initial};
  });
  return {
    illuminate(value: number, night: boolean) {
      car.userData.lights = value;
      const intensity = value * (night ? 1 : .72);
      for (const {lens, halo, reflection, lights, tint, initial} of groups) {
        lights.visible = value > 0;
        lens.emissive.copy(tint).multiplyScalar(intensity*1.55).add(initial);
        halo.opacity = intensity*.72;
        reflection.opacity = intensity*.37;
      }
    },
    dispose() {
      glow.dispose();
      surface.dispose();
      for (const {lens, halo, reflection} of groups) {
        lens.dispose();
        halo.dispose();
        reflection.dispose();
      }
    }
  };
}

export function createCollectibles(root: T.Group) {
  const objects = new Map<string,T.Object3D>();
  root.traverse(node => {
    if (node.userData.interactionId) objects.set(node.userData.interactionId, node);
  });
  const chess = operaGame(objects.get(boardId)!);
  const flight = airliner(objects.get(planeId)!);
  const car = porsche(objects.get(carId)!);
  return {
    update(frame: Frame) {
      const {selected, elapsed, reduced} = frame;
      const playing = selected === "chess" && frame.chessPlaying;
      const animating = chess(playing ? (reduced ? 9 : elapsed) : 0);
      const airborne = flight.fly(selected === "airplane" ? (reduced ? 3 : elapsed) : 0);
      const intensity = reduced ? 1 : T.MathUtils.smoothstep(elapsed, 0, .24);
      car.illuminate(frame.headlights ? intensity : 0, frame.night);
      return (playing && !reduced && elapsed <= .7) || animating || airborne || (frame.headlights && intensity < 1);
    },
    dispose() { flight.dispose(); car.dispose(); },
  };
}
