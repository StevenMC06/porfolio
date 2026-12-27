"use client";

import type { OrthographicCamera } from "three";
import { createExperience, identify, protectPivots } from "./experience";
import { labels, type Controls, type Interaction } from "./interactions";
import { overviewZoom } from "./camera";
import { attachGestures } from "./gestures";
import { useControls } from "./useControls";
import { isSeattleNight, useWeather } from "./weather";
import { RoomCard } from "./RoomCard";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { RoomLoader } from "./loader";
import { prepareRoom } from "./materials";
import { camera as view } from "../../../public/models/room-v2/interactions.json";
import styles from "./preview.module.css";

const base = "/models/room-v2/";
const maps = ["day-light","night-light","day-sky","night-sky","day-reflection","night-reflection"]
  .map(name => base + name + ".webp");
// The homepage preview never zooms in, so half-size lighting maps are enough.
const smallMaps = maps.map(url => url.replace("-light.webp", "-light-small.webp"));

type CanvasProps = {
  night: boolean;
  ready: () => void;
  controls?: Controls;
  hover?: (id: Interaction | null, x: number, y: number) => void;
};

function Bedroom({ night, ready, controls, hover, software }: CanvasProps & {software: boolean}) {
  const full = !!controls;
  const images = full ? maps : smallMaps;
  // Start the textures now rather than after the model finishes.
  useTexture.preload(images);
  const { scene } = useLoader(RoomLoader, base + "room.glb");
  const textures = useTexture(images);
  const {room, experience} = useMemo(() => {
    const room = prepareRoom(scene, textures, protectPivots);
    return {room, experience: createExperience(room)};
  }, [scene, textures]);
  const { camera, size, invalidate, gl } = useThree();
  useLayoutEffect(() => {
    if (software) room.sun.shadow.mapSize.set(512, 512);
  }, [software, room]);
  useEffect(() => experience.mount(), [experience]);
  const rendered = useRef(false);

  useLayoutEffect(() => {
    if (full) return;
    camera.position.fromArray(view.position);
    camera.quaternion.fromArray(view.quaternion);
    Object.assign(camera, {near: view.near, far: view.far, zoom: overviewZoom(size.width, size.height)});
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    invalidate();
  }, [camera, size, invalidate, full]);

  useLayoutEffect(() => {
    room.transition(night, !rendered.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    invalidate();
  }, [night, room, invalidate]);

  useLayoutEffect(() => { invalidate(); }, [controls, invalidate]);
  const overview = useRef(true);
  useEffect(() => { overview.current = !controls?.selected; }, [controls?.selected]);
  useEffect(() => full ? attachGestures(gl.domElement, experience.look, () => overview.current, invalidate) : undefined,
    [full, gl, experience, invalidate]);
  const lastRender = useRef(0);
  const prefersReduced = useReducedMotion();
  const reduced = controls?.reduced ?? !!prefersReduced;
  useEffect(() => {
    invalidate();
    if (reduced) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(gl.domElement);
    const timer = setInterval(() => {
      // Let slow software renderers finish user-driven frames before idle work.
      if (software && performance.now() - lastRender.current < 2600) return;
      if (visible && !document.hidden) invalidate();
    }, software ? 500 : 1000 / 18);
    return () => { clearInterval(timer); observer.disconnect(); };
  }, [reduced, software, invalidate, gl]);

  useFrame(({scene, gl, camera}) => {
    const changing = room.update();
    if (!controls) experience.idle(night, reduced);
    const moving = controls && experience.update(controls, camera as OrthographicCamera, size.width, size.height, software);
    if (changing || moving) invalidate();
    gl.render(scene, camera);
    lastRender.current = performance.now();
    if (!rendered.current) {
      rendered.current = true;
      ready();
    }
    const data = gl.domElement.dataset;
    data.calls = String(gl.info.render.calls);
    data.triangles = String(gl.info.render.triangles);
    data.blend = String(room.blend.value);
    if (controls) {
      data.selected = controls.selected ?? "";
      data.zoom = String(camera.zoom);
      if (experience.sample) data.effects = experience.sample(controls);
    }
  }, 1);

  if (!controls) return <primitive object={room.root} dispose={null} />;
  return <primitive object={room.root} dispose={null}
    onPointerMove={(event: import("@react-three/fiber").ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      if (event.pointerType !== "touch") hover?.(identify(event.object)?.id ?? null, event.clientX, event.clientY);
    }}
    onPointerLeave={() => hover?.(null,0,0)}
    onClick={(event: import("@react-three/fiber").ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      if (event.delta > 8) return;
      const touch = (event.nativeEvent as PointerEvent).pointerType === "touch";
      const target = identify(event.object) ?? (touch && !controls.selected
        ? experience.nearby(event.pointer, camera, size.width, size.height) : null);
      hover?.(null,0,0);
      if (target) controls.select(target.id, target.name);
      else if (controls.selected) controls.close();
    }}
  />;
}

function RoomCanvas(props: CanvasProps) {
  const [software, setSoftware] = useState(false);
  return (
    <Canvas orthographic flat shadows="percentage" frameloop="demand" resize={{offsetSize:true}}
      dpr={software ? Math.min(.9, 480 / window.innerWidth) : [1, 1.75]}
      onCreated={({gl}) => {
        const context = gl.getContext();
        const info = context.getExtension("WEBGL_debug_renderer_info");
        if (info && /swiftshader|llvmpipe|software rasterizer/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))) {
          setSoftware(true);
        }
      }}
      onPointerMissed={() => props.controls?.close()}
      fallback={<p>This room requires WebGL 2.</p>}>
      <Suspense fallback={null}><Bedroom {...props} software={software} /></Suspense>
    </Canvas>
  );
}

type RoomViewProps = {
  night: boolean;
  setNight: (night: boolean) => void;
  ready: () => void;
  loaded: boolean;
  href?: string;
  controls?: Controls;
};

const spring = { type: "spring", stiffness: 470, damping: 36, mass: 0.9 } as const;

export function RoomView({ night, setNight, ready, loaded, href, controls }: RoomViewProps) {
  const reduced = useReducedMotion();
  const Tag = href ? "div" : "main";
  const tip = useRef<HTMLSpanElement>(null);
  const keyboardTarget = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!controls?.selected && keyboardTarget.current) {
      keyboardTarget.current.focus({preventScroll:true});
      keyboardTarget.current = null;
    }
  }, [controls?.selected]);
  function hover(id: Interaction | null, x: number, y: number) {
    if (!tip.current) return;
    tip.current.hidden = !id;
    tip.current.textContent = id ? labels[id] : "";
    tip.current.style.left = Math.max(72, Math.min(innerWidth-72,x))+"px";
    tip.current.style.top = Math.max(54,y)+"px";
  }
  const canvas = <RoomCanvas night={night} ready={ready} controls={controls} hover={hover} />;
  return <Tag className={styles.stage} data-night={night} data-inline={!!href} aria-label={href ? undefined : "Seattle bedroom"}>
    <motion.div className={styles.scene} initial={false}
      animate={{ opacity: loaded ? 1 : 0, scale: loaded || reduced ? 1 : 0.985 }}
      transition={{ duration: reduced ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}>
      {href ? <Link className="scene-canvas" href={href} aria-label="Open Seattle bedroom">{canvas}</Link> : canvas}
    </motion.div>
    {!loaded && <span className={styles.loading} role="status">{href ? "Loading 3D…" : "Loading bedroom…"}</span>}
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
    {controls && <>
      <Link className={styles.home} href="/" aria-label="Home"><span aria-hidden>←</span><span className={styles.homeLabel}>Home</span></Link>
      <span className={styles.tip} ref={tip} aria-hidden hidden />
      <nav className={styles.access} aria-label="Explore the room">
        {(Object.keys(labels) as Interaction[]).map(id =>
          <button key={id} onClick={event => {
            keyboardTarget.current = event.currentTarget;
            controls.select(id);
          }}>{labels[id]}</button>)}
      </nav>
      {controls.playing && controls.selected !== "radio" &&
        <button className={styles.sound} onClick={controls.toggleAudio}>Ⅱ　Pause jazz</button>}
      {loaded && !controls.selected && <p className={styles.hint}>Tap an object to explore<span className={styles.touchHint}> · Pinch to zoom</span></p>}
      <RoomCard controls={controls} />
    </>}
  </Tag>;
}

export default function Preview() {
  const params = useSearchParams();
  const initial = params.get("light");
  const [override, setNight] = useState<boolean | null>(initial === "night" ? true : initial === "day" ? false : null);
  const weather = useWeather(true);
  const night = override ?? isSeattleNight(weather);
  const controls = useControls(night, weather);
  useEffect(() => {
    if (!controls.selected) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") controls.close();
    }
    window.addEventListener("keydown",escape);
    return () => window.removeEventListener("keydown",escape);
  }, [controls]);
  const [loaded, setLoaded] = useState(false);
  const ready = useMemo(() => () => setLoaded(true), []);
  return <RoomView controls={controls} night={night} setNight={setNight} ready={ready} loaded={loaded} />;
}
