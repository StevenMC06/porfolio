import * as T from "three";
import type { Frame } from "./interactions";

const ease = T.MathUtils.smoothstep;
const { sin, cos, PI } = Math;

// A saddle-shaped garment in the armature's Y-up space. The rear cutout
// clears the folded hind leg, and the front curves up around the neck.
function garment(winter: boolean) {
  const cols = 80, rows = 32;
  const surface = new T.PlaneGeometry(1, 1, cols, rows);
  const positions = surface.getAttribute("position");
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const a = (i / cols - 0.5) * 4.02;
      const flank = ease(Math.abs(a), 0.4, 1.6);
      const hem = j <= 2 || j >= rows - 2 || i <= 1 || i >= cols - 1;
      const loft = hem ? 0.006 : winter ? 0.001 * cos(i * PI) : 0.014 * Math.abs(sin(j * PI / 8));
      const z = -0.226 + 0.319 * v + ease(-a, 0.6, 1.6) * (1 - ease(v, 0, 0.52)) * 0.168;
      const chest = ease(z, -0.2, -0.07);
      const neck = ease(z, -0.04, 0.06);
      const width = 0.164 + 0.019 * chest - 0.009 * neck + loft;
      const height = 0.156 + 0.026 * chest + 0.055 * neck + loft;
      positions.setXYZ(j * (cols + 1) + i, width * sin(a), 0.096 + height * cos(a) + 0.026 * neck * flank, z);
    }
  }
  surface.computeVertexNormals();
  // Color individual stitches without adding material groups or image requests.
  const geometry = surface.toNonIndexed();
  surface.dispose();
  const colors = new Float32Array(geometry.getAttribute("position").count * 3);
  const palette = ["#fff1d4", "#b32530", "#11644b", "#361368", "#120f1b", "#7852aa"].map(c => new T.Color(c));
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const edge = Math.min(j, rows - 1 - j);
      const x = Math.abs(i % 10 - 5), y = Math.abs(j - 16);
      let color;
      if (winter) {
        const diamond = x + y === 4 || (x + y < 3 && x * y === 0);
        color = edge === 3 || edge === 9 ? 2 : edge === 6 || diamond ? 1 : 0;
      } else {
        color = edge <= 2 || Math.abs(i - 40) <= 1 || i < 7 || i >= cols - 7 ? 4 : j % 8 === 1 ? 5 : 3;
      }
      for (let k = 0; k < 6; k++) palette[color].toArray(colors, ((j * cols + i) * 6 + k) * 3);
    }
  }
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({
    vertexColors: true, roughness: winter ? 1 : 0.65, side: T.DoubleSide,
  }));
  mesh.name = winter ? "Julio • Fair Isle knit" : "Julio • Quilted vest";
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function createJulio(root: T.Group) {
  const pivots = root.getObjectsByProperty("type", "Object3D");
  const pose = pivots.find(node => node.userData.interactionId === "Julio | Pose")!;
  const ball = pivots.find(node => node.userData.interactionId === "Julio • Teal football")!;
  const bone = (name: string) => pose.getObjectByName(name)!;
  const chest = bone("Breath"), front = bone("FrontL");
  const chestRest = chest.position.clone(), frontRest = front.position.clone();
  const ballRest = ball.position.clone(), orientation = ball.quaternion.clone();
  const direction = new T.Vector3(0.62, 0, 0.785).normalize();
  const rollAxis = new T.Vector3(direction.z, 0, -direction.x);
  // GLTFLoader strips periods from bone names. Apply only offsets from bind pose.
  function joint(name: string) {
    const node = bone(name), rest = node.quaternion.clone();
    const rotation = new T.Euler();
    return (x = 0, y = 0, z = 0) => {
      node.quaternion.setFromEuler(rotation.set(x, y, z)).premultiply(rest);
    };
  }
  const head = joint("Head"), neck = joint("Neck"), tail = joint("Tail"), tip = joint("Tailtip");
  const left = joint("BlinkL"), right = joint("BlinkR"), paw = joint("PawL");
  const garments = new Map<string, ReturnType<typeof garment>>();
  pose.updateWorldMatrix(true, true);
  const chestFromPose = chest.matrixWorld.clone().invert().multiply(pose.matrixWorld);
  let previous = "everyday";

  function update({ selected, elapsed, time, reduced, ball: play, outfit }: Frame) {
    if (outfit !== previous) {
      if (outfit !== "everyday" && !garments.has(outfit)) {
        const mesh = garment(outfit === "winter");
        mesh.applyMatrix4(chestFromPose);
        chest.add(mesh);
        garments.set(outfit, mesh);
      }
      garments.forEach((mesh, key) => { mesh.visible = key === outfit; });
      previous = outfit;
    }
    const t = selected === "julio" ? (reduced ? 1.2 : elapsed) : 10;
    const greet = ease(t, 0, 0.34) * (1 - ease(t, 1.65, 2.45));
    const tap = play ? ease(t, 0.14, 0.39) * (1 - ease(t, 0.4, 0.78)) : 0;
    const roll = play ? ease(t, 0.25, 1.14) * (1 - ease(t, 1.45, 2.42)) : 0;
    const breathing = reduced ? 0 : 0.003 * sin(time * 2.45);
    chest.position.copy(chestRest);
    chest.position.z += breathing;
    front.position.copy(frontRest);
    front.position.y += 0.038 * tap;
    front.position.z -= 0.016 * tap;
    paw(-0.13 * tap);
    neck(play ? 0.26 * greet : -0.075 * greet, play ? 0.41 * greet + 0.15 * roll : 0);
    head(0, play ? 0 : 0.32 * greet, play ? 0.17 * greet : 0);
    // The tip follows the base with a slight delay. Speed up for greetings.
    const phase = time * 6.8 + 0.55 * sin(time * 1.6);
    const wag = (lag: number) => reduced ? 0 :
      T.MathUtils.lerp(0.23 * sin(phase - lag), 0.38 * sin(17 * t - lag), greet);
    tail(0.08 * greet, 0, wag(0));
    tip(0, 0, wag(0.72));
    const blink = reduced ? 0 : 1 - ease(Math.min(Math.abs(time % 5.3 - 3.2), Math.abs(t - 0.68)), 0.025, 0.13);
    left(blink * 96 * PI / 180);
    right(blink * 96 * PI / 180);
    const distance = 0.245 * roll;
    ball.position.copy(ballRest).addScaledVector(direction, distance);
    ball.quaternion.setFromAxisAngle(rollAxis, distance / 0.073).multiply(orientation);
    return !reduced && t < 2.46;
  }

  function dispose() {
    chest.position.copy(chestRest);
    front.position.copy(frontRest);
    ball.position.copy(ballRest);
    ball.quaternion.copy(orientation);
    for (const reset of [head, neck, tail, tip, left, right, paw]) reset();
    garments.forEach(mesh => {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    garments.clear();
    previous = "everyday";
  }
  return { update, dispose };
}
