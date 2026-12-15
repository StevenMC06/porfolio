import * as T from "three";
import type { Frame } from "./interactions";

const books = [
  "Die With Zero", "Power", "Designing Data-Intensive Applications",
  "Book 2.1", "Book 2.2", "Book 2.3", "Book 2.4",
];

// Split at the mechanical joints before batching. Parts within a rigid
// assembly can still be merged, e.g. all 40 strands in the mesh backrest.
export function protectStudy(root: T.Group): void {
  const chair = root.getObjectByName("Chair")!;
  const swivel = new T.Group();
  swivel.name = "Swivel";
  for (const part of [...chair.children]) {
    if (!/^(Caster|Gas lift|Piston)/.test(part.userData.sourceName)) swivel.add(part);
  }
  chair.add(swivel);
  const laptop = root.getObjectByName("Laptop")!;
  const hinge = new T.Group();
  hinge.name = "Hinge";
  for (const part of [...laptop.children]) {
    if (/^(Display|Terminal)/.test(part.userData.sourceName)) hinge.add(part);
  }
  laptop.add(hinge);
  root.traverse(part => {
    if (part.userData.sourceName === "Tuning knob") part.userData.noBatch = true;
  });
}

// A small unlit overlay leaves the exported day/night materials intact.
// Only repaint the canvas when the next character has actually appeared.
function screen(parent: T.Object3D, lines: string[], laptop = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  const material = new T.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false });
  const plane = new T.Mesh(new T.PlaneGeometry(.594, .37), material);
  plane.rotation.y = -Math.PI / 2;
  plane.position.x = laptop ? -.017 : -.057;
  if (laptop) {
    plane.position.y = .139;
    plane.scale.setScalar(.68);
  }
  plane.visible = false;
  parent.add(plane);
  const length = lines.join("").length;
  const palette = ["#88ecff", "#f3e5ff", "#d3a6ff", "#91fcb4", "#ffad73"];
  let previous = -1;
  return {
    update(opacity: number, progress: number, idleTime?: number) {
      plane.visible = opacity > 0;
      material.opacity = opacity;
      if (idleTime !== undefined) {
        // Staggered rows of syntax highlighting echo the original Blender screens.
        const tick = Math.floor(idleTime * 8);
        if (previous === -tick - 2) return;
        previous = -tick - 2;
        ctx.fillStyle = "#12192f";
        ctx.fillRect(0, 0, 512, 320);
        const row = Math.floor(tick / 12);
        for (let i = 0; i < 12; i++) {
          const line = row + i;
          const y = 20 + i * 24 - Math.max(0, tick % 12 - 8) * 6;
          ctx.fillStyle = "#535c78";
          ctx.fillRect(12, y, 14, 9);
          let x = 42 + line % 4 * 22;
          for (let j = 0; j < 3 + line % 3; j++) {
            const width = 24 + (line * 31 + j * 17) % 64;
            if (i === 11 && x > 44 + tick % 12 * 39) break;
            ctx.fillStyle = palette[(line + j * 3) % palette.length];
            ctx.fillRect(x, y, width, 10);
            x += width + 10;
          }
        }
        texture.needsUpdate = true;
        return;
      }
      const count = Math.floor(length * progress);
      if (!plane.visible || count === previous) return;
      previous = count;
      ctx.fillStyle = laptop ? "#1e3961" : "#101833";
      ctx.fillRect(0, 0, 512, 320);
      ctx.font = "bold 33px monospace";
      let left = count;
      for (let i = 0; i < lines.length && left >= 0; i++) {
        const line = lines[i];
        ctx.fillStyle = palette[i % 4];
        ctx.fillText(line.slice(0, left) + (left < line.length ? "▌" : ""), 24, 58 + i * 52);
        left -= line.length;
      }
      texture.needsUpdate = true;
    },
    dispose() {
      plane.removeFromParent();
      plane.geometry.dispose();
      material.dispose();
      texture.dispose();
    },
  };
}

// Preserve the current pose when a selection changes mid-animation.
function tween(duration: number) {
  let from = 0, to = 0, value = 0, start = 0;
  return (frame: Frame, active: boolean) => {
    if (to !== Number(active)) {
      from = value;
      to = Number(active);
      start = frame.time;
    }
    const t = frame.reduced ? 1 : T.MathUtils.smootherstep(frame.time - start, 0, duration);
    value = T.MathUtils.lerp(from, to, t);
    return value;
  };
}

export function createStudy(root: T.Group) {
  const nodes = new Map<string, T.Object3D>();
  root.traverse(part => {
    nodes.set(part.userData.interactionId ?? part.userData.sourceName ?? part.name, part);
  });
  const swivel = nodes.get("Swivel")!;
  const hinge = nodes.get("Hinge")!;
  const radio = nodes.get("Radio")!;
  const knob = nodes.get("Tuning knob")!;
  const original = knob.quaternion.clone();
  const marker = new T.Mesh(new T.BoxGeometry(.004, .002, .016), new T.MeshBasicMaterial({ color: 0x401c0b }));
  marker.position.set(0, .024, -.013);
  knob.add(marker);
  const dial = new T.Mesh(new T.BoxGeometry(.115, .041, .002), new T.MeshBasicMaterial({color: 0xffbc59}));
  dial.position.set(.146, .195, -.119);
  dial.visible = false;
  radio.add(dial);
  const terminals = [
    screen(nodes.get("Monitor 1")!, ["$ python agent.py", "  loading tools…", "  planning tasks", "✓ ready", "$ _"]),
    screen(nodes.get("Monitor 2")!, ["$ git status", "  on branch main", "$ npm run build", "✓ compiled", "$ _"]),
  ];
  const laptop = screen(hinge, ["STEVEN CARMONA", "University of", "Washington", "", "Résumé  ↗"], true);
  const volumes = books.map(id => {
    const node = nodes.get(id)!;
    return { node, x: node.position.x, slide: tween(.45) };
  });
  const clothes = [...nodes.entries()].filter(([name]) => name.startsWith("Clothes •") && name !== "Clothes • rail")
    .map(([, node]) => ({ node, z: node.position.z })).sort((a,b) => a.z - b.z);
  const desk = tween(.7), lid = tween(.6), tune = tween(.7), slide = tween(.65);
  return {
    update(frame: Frame): boolean {
      const { selected, time, elapsed, reduced, playing, book } = frame;
      let moving = false;
      function pose(animate: ReturnType<typeof tween>, active: boolean) {
        const value = animate(frame, active);
        if (value !== Number(active)) moving = true;
        return value;
      }

      const typing = selected === "desk";
      const turn = pose(desk, typing);
      swivel.rotation.y = -.55 * turn;
      const progress = reduced || !typing ? 1 : Math.min(1, elapsed / 2.5);
      terminals.forEach((terminal, i) => {
        if (typing || reduced) terminal.update(typing ? 1 : 0, progress);
        else terminal.update(1, 1, time * (1 + i * .17) + i * 4);
      });
      const open = pose(lid, selected === "laptop");
      hinge.rotation.z = -.28 * open;
      laptop.update(open, 1);

      volumes.forEach(({node, x, slide}, index) => {
        const amount = pose(slide, selected === "bookshelf" && book === index);
        node.position.x = x - .21 * amount;
      });
      const spread = pose(slide, selected === "clothes");
      clothes.forEach(({node, z}, i) => {
        const side = i < clothes.length / 2 ? -1 : 1;
        node.position.z = z + side * .07 * spread;
        node.rotation.x = reduced ? 0 : side * .06 * Math.sin(Math.PI * spread);
      });

      // The radio normally faces into the room, away from the review camera.
      const facing = pose(tune, selected === "radio");
      radio.rotation.y = 2.35 * facing;
      knob.quaternion.copy(original);
      knob.rotateY((playing ? 1.7 : .35) * facing);
      dial.visible = playing;
      const beat = playing && !reduced ? Math.sin(time * Math.PI * 3) : 0;
      dial.material.color.setRGB(1, .48 + .13 * beat, .06);
      radio.rotation.z = .018 * beat;
      return moving || progress < 1 || (playing && !reduced);
    },
    dispose() {
      for (const display of [...terminals, laptop]) display.dispose();
      for (const mesh of [marker, dial]) {
        mesh.removeFromParent();
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
    },
  };
}
