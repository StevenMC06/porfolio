"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { CameraControls, ContactShadows } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
};

function ShapeGeometry({ geometry }: { geometry: Geometry }) {
  switch (geometry.kind) {
    case "cone": return <coneGeometry args={geometry.args} />;
    case "torus": return <torusGeometry args={geometry.args} />;
    case "plane": return <planeGeometry args={geometry.args} />;
  }
}

function SurfaceMaterial({ material }: { material: Extract<LayoutNode, { kind: "mesh" }>["material"] }) {
  const { kind, ...surface } = material;
  return kind === "basic" ? <meshBasicMaterial {...surface} /> : <meshStandardMaterial {...surface} />;
}

function LayoutParts({ nodes }: { nodes: LayoutChildren }): ReactNode {
  if (Array.isArray(nodes)) return nodes.map((node, index) => <LayoutParts key={index} nodes={node} />);
  const node = nodes;
  const defaults = roomLayout.primitives;
  switch (node.kind) {
    case "group": return <group position={node.position} rotation={node.rotation} scale={node.scale}><LayoutParts nodes={node.children} /></group>;
    case "box": return <mesh position={node.at} rotation={node.rotation} castShadow receiveShadow><boxGeometry args={node.size} /><meshStandardMaterial color={node.color} roughness={node.roughness ?? defaults.boxRoughness} metalness={node.metalness ?? 0} emissive={node.emissive} emissiveIntensity={node.emissive ? defaults.boxEmissiveIntensity : 0} /></mesh>;
    case "ball": return <mesh position={node.at} scale={node.scale ?? defaults.ballScale} castShadow receiveShadow><sphereGeometry args={[node.radius, ...defaults.ballSegments]} /><meshStandardMaterial color={node.color} roughness={node.roughness ?? defaults.ballRoughness} /></mesh>;
    case "rod": {
      const radius = node.radius ?? defaults.rodRadius;
      return <mesh position={node.at} rotation={node.rotation} castShadow><cylinderGeometry args={[radius, radius, node.height, defaults.rodSegments]} /><meshStandardMaterial color={node.color} roughness={defaults.rodRoughness} /></mesh>;
    }
    case "mesh": return <mesh position={node.position} rotation={node.rotation} castShadow={node.castShadow}><ShapeGeometry geometry={node.geometry} /><SurfaceMaterial material={node.material} /></mesh>;
    case "terminal": return <Terminal part={node} />;
    case "pointLight": return <pointLight position={node.position} color={node.color} intensity={node.intensity} distance={node.distance} decay={node.decay} />;
  }
}

function Interactive({ id, children, onSelect, onHover, selected }: { id: ObjectId; children: ReactNode; onSelect: Props["onSelect"]; onHover: Props["onHover"]; selected: ObjectId | null }) {
  const [hover, setHover] = useState(false);
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); onHover(id); };
  const marker = roomLayout.marker;
  return <group onClick={e => { e.stopPropagation(); if ((e.delta ?? 0) < 5) onSelect(id); }} onPointerOver={over} onPointerOut={() => { setHover(false); onHover(null); }}>
    {children}
    {(hover || selected === id) && <mesh position={objectViews[id].target}><sphereGeometry args={[marker.radius, ...marker.segments]} /><meshBasicMaterial color={marker.color} depthTest={false} /></mesh>}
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

function CameraRig({ selected, resetKey, reducedMotion, onReady }: Pick<Props, "selected" | "resetKey" | "reducedMotion" | "onReady">) {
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
  return <CameraControls ref={controls} makeDefault {...roomLayout.camera.controls} />;
}

function Bedroom(props: Props) {
  const interactive = { onSelect: props.onSelect, onHover: props.onHover, selected: props.selected };
  const { lighting, parts } = roomLayout;
  return <>
    <color attach="background" args={[lighting.background]} />
    <ambientLight {...lighting.ambient} />
    <hemisphereLight args={lighting.hemisphere} />
    <directionalLight {...lighting.daylight} castShadow />
    <LayoutParts nodes={parts.shell} />
    <LayoutParts nodes={parts.background} />
    {roomLayout.objectOrder.map(id => <Interactive key={id} id={id} {...interactive}><LayoutParts nodes={parts[id]} /></Interactive>)}
    <ContactShadows {...lighting.contact} />
    <CameraRig selected={props.selected} resetKey={props.resetKey} reducedMotion={props.reducedMotion} onReady={props.onReady} />
  </>;
}

export default function RoomScene(props: Props) {
  return <div className="scene-canvas" style={{ cursor: "grab" }}>
    <Canvas shadows frameloop="demand" dpr={roomLayout.pixelRatio} camera={{ position: roomLayout.camera.doorway.camera, ...roomLayout.camera.projection }} gl={{ antialias: true, alpha: false }} onPointerMissed={() => props.onHover(null)} fallback={<div className="scene-placeholder"><h2>The text tour is open.</h2><p>Your browser doesn’t support WebGL. Read every story in the notes below.</p></div>}>
      <Suspense fallback={null}><Bedroom {...props} /></Suspense>
    </Canvas>
  </div>;
}
