"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { CameraControls, ContactShadows, Outlines, RoundedBox } from "@react-three/drei";
import { Suspense, createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Box3, CanvasTexture, SRGBColorSpace, Vector3 } from "three";
import type { ObjectId } from "@/lib/content";
import { objectViews, roomLayout, type Geometry, type LayoutChildren, type LayoutNode } from "@/lib/layout";

type Props = {
  selected: ObjectId | null;
  resetKey: number;
  reducedMotion: boolean;
  onSelect: (id: ObjectId) => void;
  onHover: (id: ObjectId | null) => void;
  onReady: () => void;
  embedded?: boolean;
};

function ShapeGeometry({ geometry }: { geometry: Geometry }) {
  switch (geometry.kind) {
    case "cylinder": return <cylinderGeometry args={geometry.args} />;
    case "torus": return <torusGeometry args={geometry.args} />;
    case "plane": return <planeGeometry args={geometry.args} />;
  }
}

const HoverContext = createContext(false);

function HoverOutline() {
  const hovered = useContext(HoverContext);
  return hovered ? <Outlines {...roomLayout.hover.outline} /> : null;
}

function SurfaceMaterial({ material }: { material: Extract<LayoutNode, { kind: "mesh" }>["material"] }) {
  const hovered = useContext(HoverContext);
  const { kind, ...surface } = material;
  return kind === "basic" ? <meshBasicMaterial {...surface} color={hovered ? roomLayout.hover.outline.color : surface.color} opacity={hovered && surface.transparent ? roomLayout.hover.windowOpacity : surface.opacity} /> : <meshStandardMaterial {...surface} />;
}

function LayoutParts({ nodes, rounded = true }: { nodes: LayoutChildren; rounded?: boolean }): ReactNode {
  if (Array.isArray(nodes)) return nodes.map((node, index) => <LayoutParts key={index} nodes={node} rounded={rounded} />);
  const node = nodes;
  const defaults = roomLayout.primitives;
  switch (node.kind) {
    case "group": return <group position={node.position} rotation={node.rotation} scale={node.scale}><LayoutParts nodes={node.children} rounded={rounded} /></group>;
    case "box": {
      const material = <meshStandardMaterial color={node.color} roughness={node.roughness ?? defaults.boxRoughness} metalness={node.metalness ?? 0} emissive={node.emissive} emissiveIntensity={node.emissive ? defaults.boxEmissiveIntensity : 0} />;
      if (!rounded) return <mesh position={node.at} rotation={node.rotation} castShadow receiveShadow><boxGeometry args={node.size} />{material}</mesh>;
      const { radius, thinPartLimit, ...smoothing } = roomLayout.rounding;
      // Thin shelves and trim need a smaller radius to retain their exact bounds.
      return <RoundedBox position={node.at} rotation={node.rotation} args={node.size} radius={Math.min(radius, Math.min(...node.size) * thinPartLimit)} {...smoothing} castShadow receiveShadow>{material}<HoverOutline /></RoundedBox>;
    }
    case "ball": return <mesh position={node.at} scale={node.scale ?? defaults.ballScale} castShadow receiveShadow><sphereGeometry args={[node.radius, ...defaults.ballSegments]} /><meshStandardMaterial color={node.color} roughness={node.roughness ?? defaults.ballRoughness} /><HoverOutline /></mesh>;
    case "rod": {
      const radius = node.radius ?? defaults.rodRadius;
      return <mesh position={node.at} rotation={node.rotation} castShadow><cylinderGeometry args={[radius, radius, node.height, defaults.rodSegments]} /><meshStandardMaterial color={node.color} roughness={node.roughness ?? defaults.rodRoughness} /><HoverOutline /></mesh>;
    }
    case "mesh": return <mesh position={node.position} rotation={node.rotation} castShadow={node.castShadow}><ShapeGeometry geometry={node.geometry} /><SurfaceMaterial material={node.material} />{node.geometry.kind !== "plane" && <HoverOutline />}</mesh>;
    case "terminal": return <Terminal part={node} />;
    case "pointLight": return <pointLight position={node.position} color={node.color} intensity={node.intensity} distance={node.distance} decay={node.decay} />;
  }
}

function Interactive({ id, children, onSelect, onHover }: { id: ObjectId; children: ReactNode; onSelect: Props["onSelect"]; onHover: Props["onHover"] }) {
  const [hover, setHover] = useState(false);
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); onHover(id); };
  return <group onClick={e => { e.stopPropagation(); if ((e.delta ?? 0) < 5) onSelect(id); }} onPointerOver={over} onPointerOut={() => { setHover(false); onHover(null); }}>
    <HoverContext.Provider value={hover}>{children}</HoverContext.Provider>
  </group>;
}

function Terminal({ part }: { part: Extract<LayoutNode, { kind: "terminal" }> }) {
  const { small } = part;
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768; canvas.height = 480;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#141c21"; ctx.fillRect(0, 0, 768, 480);
    ctx.fillStyle = "#253139"; ctx.fillRect(0, 0, 768, 46);
    ["#d77d6b", "#d5b772", "#88a787"].forEach((color, i) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(25 + 26 * i, 23, 7, 0, Math.PI * 2); ctx.fill(); });
    ctx.font = "19px monospace";
    ctx.fillStyle = "#889b9e"; ctx.fillText("~/a-little-corner-of-the-internet", 135, 30);
    const lines = small ? ["$ npm run build", "", "✓ Compiled successfully", "✓ Generating static pages", "", "next stop: somewhere good.", "", "$ _"] : ["$ agents status", "", "  agent_01   building something", "  agent_02   thinking about it", "  human      making coffee", "", "✓ all systems (mostly) operational", "", "$ make something that matters", "> _"];
    lines.forEach((line, i) => { ctx.fillStyle = i === 0 || line.startsWith("$") ? "#a9d0a0" : line.includes("human") ? "#ddbe8f" : "#9bacb4"; ctx.fillText(line, 30, 88 + i * 34); });
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace;
    return map;
  }, [small]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={part.at} rotation={part.rotation}><planeGeometry args={part.size} /><meshBasicMaterial map={texture} /></mesh>;
}

function CameraRig({ selected, resetKey, reducedMotion, onReady, embedded }: Pick<Props, "selected" | "resetKey" | "reducedMotion" | "onReady" | "embedded">) {
  const controls = useRef<CameraControls>(null);
  useEffect(() => {
    const control = controls.current;
    if (!control) return;
    const { min, max } = roomLayout.camera.bounds;
    control.setBoundary(new Box3(new Vector3(...min), new Vector3(...max)));
    control.boundaryEnclosesCamera = true;
    onReady();
  }, [onReady]);
  useEffect(() => {
    const view = selected ? objectViews[selected] : roomLayout.camera.doorway;
    void controls.current?.setLookAt(...view.camera, ...view.target, !reducedMotion);
  }, [selected, resetKey, reducedMotion]);
  return <CameraControls ref={controls} makeDefault {...roomLayout.camera.controls} {...(embedded ? { mouseButtons: { left: 1, middle: 0, right: 0, wheel: 0 }, touches: { one: 0, two: 0, three: 0 } } : {})} />;
}

function Bedroom(props: Props) {
  const interactive = { onSelect: props.onSelect, onHover: props.onHover };
  const { lighting, parts } = roomLayout;
  return <>
    <color attach="background" args={[lighting.background]} />
    <ambientLight {...lighting.ambient} />
    <hemisphereLight args={lighting.hemisphere} />
    <directionalLight {...lighting.daylight} castShadow />
    <LayoutParts nodes={parts.shell} rounded={false} />
    <LayoutParts nodes={parts.background} />
    {roomLayout.objectOrder.map(id => <Interactive key={id} id={id} {...interactive}><LayoutParts nodes={parts[id]} /></Interactive>)}
    <ContactShadows {...lighting.contact} />
    <CameraRig selected={props.selected} resetKey={props.resetKey} reducedMotion={props.reducedMotion} onReady={props.onReady} embedded={props.embedded} />
  </>;
}

export default function RoomScene(props: Props) {
  return <div className="scene-canvas" style={{ cursor: "grab" }}>
    <Canvas shadows frameloop="demand" dpr={roomLayout.pixelRatio} camera={{ position: roomLayout.camera.doorway.camera, ...roomLayout.camera.projection }} gl={{ antialias: true, alpha: false }} onPointerMissed={() => props.onHover(null)} fallback={<div className="scene-placeholder"><h2>The text tour is open.</h2><p>Your browser doesn’t support WebGL. Read every story in the notes below.</p></div>}>
      <Suspense fallback={null}><Bedroom {...props} /></Suspense>
    </Canvas>
  </div>;
}
