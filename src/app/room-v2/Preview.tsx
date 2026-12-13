"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useState } from "react";
import { prepareRoom } from "./materials";
import { camera as view } from "../../../public/models/room-v2/interactions.json";
import styles from "./preview.module.css";

const base = "/models/room-v2/";
const maps = ["day-light","night-light","day-sky","night-sky","day-reflection","night-reflection"]
  .map(name => base + name + ".webp");

function Bedroom({ night, ready }: { night: boolean; ready: () => void }) {
  const { scene } = useGLTF(base + "room.glb", false, true);
  const textures = useTexture(maps);
  const room = useMemo(() => prepareRoom(scene, textures), [scene, textures]);
  const { camera, size, invalidate, gl } = useThree();

  useLayoutEffect(() => {
    camera.position.fromArray(view.position);
    camera.quaternion.fromArray(view.quaternion);
    Object.assign(camera, {near: view.near, far: view.far, zoom: Math.min(size.width, size.height * view.aspect) / view.scale});
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    invalidate();
  }, [camera, size, invalidate]);

  useLayoutEffect(() => {
    room.transition(night, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    invalidate();
  }, [night, room, invalidate]);

  useLayoutEffect(() => {
    ready();
  }, [gl, ready, room]);

  useFrame(({scene, gl, camera}) => {
    if (room.update()) invalidate();
    gl.render(scene, camera);
    const data = gl.domElement.dataset;
    data.calls = String(gl.info.render.calls);
    data.triangles = String(gl.info.render.triangles);
    data.blend = String(room.blend.value);
  }, 1);
  return <primitive object={room.root} dispose={null} />;
}

export function RoomCanvas({ night = false, ready }: { night?: boolean; ready: () => void }) {
  return (
    <Canvas orthographic flat shadows="percentage" frameloop="demand" dpr={[1, 1.75]}
      fallback={<p>This preview requires WebGL 2.</p>}>
      <Suspense fallback={null}><Bedroom night={night} ready={ready} /></Suspense>
    </Canvas>
  );
}

export default function Preview() {
  const [night, setNight] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const ready = useMemo(() => () => setLoaded(true), []);
  return <main className={styles.stage} data-night={night} aria-label="Seattle bedroom">
    <RoomCanvas night={night} ready={ready} />
    {!loaded && <span className={styles.loading} role="status">Loading bedroom…</span>}
    <div className={styles.switcher} role="group" aria-label="Lighting">
      {["Day","Night"].map((label, i) =>
        <button key={label} aria-pressed={night === Boolean(i)} onClick={() => setNight(Boolean(i))}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {i ? <path d="M21 14A9.4 9.4 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z"/> :
              <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>}
          </svg>{label}
        </button>)}
    </div>
  </main>;
}
