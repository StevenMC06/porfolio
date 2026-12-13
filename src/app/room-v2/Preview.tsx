"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef, useState } from "react";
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
  const { camera, size, invalidate } = useThree();
  const rendered = useRef(false);

  useLayoutEffect(() => {
    camera.position.fromArray(view.position);
    camera.quaternion.fromArray(view.quaternion);
    Object.assign(camera, {near: view.near, far: view.far, zoom: Math.min(size.width, size.height * view.aspect) / view.scale});
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    invalidate();
  }, [camera, size, invalidate]);

  useLayoutEffect(() => {
    room.transition(night, !rendered.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    invalidate();
  }, [night, room, invalidate]);

  useFrame(({scene, gl, camera}) => {
    if (room.update()) invalidate();
    gl.render(scene, camera);
    if (!rendered.current) {
      rendered.current = true;
      ready();
    }
    const data = gl.domElement.dataset;
    data.calls = String(gl.info.render.calls);
    data.triangles = String(gl.info.render.triangles);
    data.blend = String(room.blend.value);
  }, 1);
  return <primitive object={room.root} dispose={null} />;
}

function RoomCanvas({ night = false, ready }: { night?: boolean; ready: () => void }) {
  return (
    <Canvas orthographic flat shadows="percentage" frameloop="demand" dpr={[1, 1.75]}
      fallback={<p>This preview requires WebGL 2.</p>}>
      <Suspense fallback={null}><Bedroom night={night} ready={ready} /></Suspense>
    </Canvas>
  );
}

type RoomViewProps = {
  night: boolean;
  setNight: (night: boolean) => void;
  ready: () => void;
  loaded: boolean;
  href?: string;
};

const spring = { type: "spring", stiffness: 470, damping: 36, mass: 0.9 } as const;

export function RoomView({ night, setNight, ready, loaded, href }: RoomViewProps) {
  const reduced = useReducedMotion();
  const Tag = href ? "div" : "main";
  const canvas = <RoomCanvas night={night} ready={ready} />;
  return <Tag className={styles.stage} data-night={night} data-inline={!!href} aria-label={href ? undefined : "Seattle bedroom"}>
    <motion.div className={styles.scene} initial={false}
      animate={{ opacity: loaded ? 1 : 0, scale: loaded || reduced ? 1 : 0.985 }}
      transition={{ duration: reduced ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}>
      {href ? <Link className="scene-canvas" href={href} aria-label="Open Seattle bedroom">{canvas}</Link> : canvas}
    </motion.div>
    {!loaded && <span className={styles.loading} role="status">Loading bedroom…</span>}
    <div className={styles.switcher} role="group" aria-label="Lighting">
      <motion.span aria-hidden className={styles.thumb} initial={false}
        animate={{ x: night ? "100%" : "0%" }} transition={reduced ? { duration: 0 } : spring} />
      {["Day", "Night"].map((label, i) => {
        const selected = night === Boolean(i);
        return <motion.button key={label} type="button" aria-pressed={selected}
          onClick={() => setNight(Boolean(i))} whileTap={reduced ? undefined : { scale: 0.94 }}
          transition={spring}>
          <motion.span initial={false} animate={{ rotate: reduced || selected ? 0 : i ? -22 : 22, scale: reduced || selected ? 1 : 0.9 }}
            transition={reduced ? { duration: 0 } : spring}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {i ? <path d="M21 14A9.4 9.4 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z"/> :
              <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>}
          </svg>
          </motion.span>
          {label}
        </motion.button>;
      })}
    </div>
  </Tag>;
}

export default function Preview() {
  const params = useSearchParams();
  const [night, setNight] = useState(params.get("light") === "night");
  const [loaded, setLoaded] = useState(false);
  const ready = useMemo(() => () => setLoaded(true), []);
  return <RoomView night={night} setNight={setNight} ready={ready} loaded={loaded} />;
}
