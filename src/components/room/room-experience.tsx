"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import { ObjectLinks } from "@/components/content-link";
import { ArrowIcon, DoorIcon } from "@/components/icons";
import { profile, roomObjects, type ObjectId } from "@/lib/content";
import { roomDimensions } from "@/lib/layout";
import { useMediaQuery } from "@/lib/use-media-query";
import { useRadio } from "@/lib/use-radio";

const RoomScene = dynamic(() => import("./room-scene"), { ssr: false, loading: () => <div className="scene-placeholder" role="status"><span className="mini-door"><DoorIcon /></span><h2>Opening the door…</h2><p>Getting a few things in place.</p></div> });

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="scene-placeholder"><h2>The text tour is open.</h2><p>This browser couldn’t render the 3D room. Every object and its story is available in the menu and notes below.</p><a className="enter-link" href="#room-notes">Read the room ↓</a></div>;
    return this.props.children;
  }
}

export function RoomExperience() {
  const desktop = useMediaQuery("(min-width: 768px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [requested, setRequested] = useState(false);
  const [selected, setSelected] = useState<ObjectId | null>(null);
  const [hovered, setHovered] = useState<ObjectId | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(true);
  const radio = useRadio();
  const showScene = (desktop || requested) && sceneVisible;
  const selectedObject = roomObjects.find(o => o.id === selected);
  const handleReady = useCallback(() => setSceneReady(true), []);

  const select = useCallback((id: ObjectId) => {
    setSelected(id);
    const detail = document.getElementById(id);
    if (detail instanceof HTMLDetailsElement) detail.open = true;
  }, []);

  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (roomObjects.some(o => o.id === id)) select(id as ObjectId);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [select]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setSelected(null); setResetKey(k => k + 1); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => {
    setSelected(null);
    setResetKey(k => k + 1);
    if (roomObjects.some(o => `#${o.id}` === window.location.hash)) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  };
  const audioButton = <><button className="audio-control" onClick={() => void radio.toggle()} aria-pressed={radio.playing}>{radio.playing ? "Ⅱ Pause the radio" : "▶ Play a little jazz"}</button><p className="audio-note">{radio.error ?? "An original synthesized jazz-style loop. No recordings."}</p></>;

  return <main className="room-page">
    <a className="sr-only skip-link" href="#room-notes">Skip the 3D room and read all object descriptions</a>
    <header className="room-nav"><Link className="back-link" href="/"><span aria-hidden="true">←</span> Back to the essentials</Link><Link className="monogram" href="/" aria-label="Home">{profile.initials}<span>.</span></Link><span className="eyebrow">A SMALLER WORLD</span></header>
    <div className="room-title"><div><span className="eyebrow accent">WELCOME IN / MAKE YOURSELF AT HOME</span><h1>A room of my own<span className="accent">.</span></h1></div><p>A few things I love, in one little room.<br />Pick something. There’s usually a story.</p></div>
    <div className="room-layout">
      <nav className="room-index" aria-label="Objects in my room"><span className="eyebrow">LOOK AROUND</span><ol>{roomObjects.map((o, i) => <li key={o.id}><a href={`#${o.id}`} aria-current={selected === o.id ? "true" : undefined} onClick={event => {
        select(o.id);
        if (showScene && sceneReady) {
          event.preventDefault();
          window.history.replaceState(null, "", `#${o.id}`);
        }
      }}><span>{String(i + 1).padStart(2, "0")}</span>{o.name}</a></li>)}</ol><p className="index-footnote">10 objects.<br />A few unfinished dreams.<br />One very good dog.</p></nav>
      <section className="scene-frame" aria-label="Interactive 3D bedroom" data-scene-ready={sceneReady}>
        {showScene ? <SceneBoundary><RoomScene selected={selected} resetKey={resetKey} reducedMotion={reducedMotion} onSelect={select} onHover={setHovered} onReady={handleReady} /></SceneBoundary> : <div className="scene-placeholder"><span className="mini-door"><DoorIcon /></span><span className="eyebrow">{roomDimensions.width.toFixed(2)} × {roomDimensions.depth.toFixed(1)} METRES OF ME</span><h2>Come on in.</h2><p>The text tour is ready above and below. Or step inside an interactive version of my room.</p><button onClick={() => { setRequested(true); setSceneVisible(true); }}>Explore in 3D <ArrowIcon /></button></div>}
        {showScene && <><div className="scene-label"><span className="eyebrow">MY ROOM / 01</span><p>DAYLIGHT & A LITTLE JAZZ</p></div><div className="scene-toolbar"><button onClick={close} aria-label="Reset camera to doorway view">↺ Reset view</button><button onClick={() => { setSceneVisible(false); radio.stop(); }}>Text only</button></div>{!selected && <p className="scene-help">DRAG TO LOOK · SCROLL TO ZOOM · CLICK TO EXPLORE</p>}{hovered && !selected && <span className="hover-label">{roomObjects.find(o => o.id === hovered)?.name} ↗</span>}{selectedObject && sceneReady && <section className="object-card" aria-label={`${selectedObject.name} detail`}><button className="close-card" aria-label="Close object card" onClick={close}>×</button><span className="eyebrow">{selectedObject.category}</span><h2>{selectedObject.name}</h2><p>{selectedObject.description}</p><ObjectLinks kind={selectedObject.link} />{selected === "radio" && audioButton}</section>}</>}
      </section>
    </div>
    <div className="room-caption"><span>AN APPROXIMATION OF REAL LIFE. THE DOG IS ACCURATE.</span><span>{roomDimensions.width.toFixed(2)}M × {roomDimensions.depth.toFixed(1)}M / NO SHOES REQUIRED</span></div>
    <section className="room-notes" id="room-notes" aria-labelledby="notes-title"><div className="section-heading"><h2 id="notes-title">Read the room</h2><span className="eyebrow">THE SAME STORIES, IN PLAIN TEXT</span></div><div className="notes-grid">{roomObjects.map((o, i) => <details className="object-note" id={o.id} key={o.id}><summary onClick={() => setSelected(o.id)}><span>{String(i + 1).padStart(2, "0")}</span><h3>{o.name}</h3></summary><div className="note-body"><span className="eyebrow">{o.category}</span><p>{o.description}</p><ObjectLinks kind={o.link} />{o.id === "radio" && audioButton}</div></details>)}</div></section>
    <footer className="room-footer"><Link href="/">← Back to the essentials</Link><span>Built with curiosity. Guarded by Julio.</span></footer>
  </main>;
}
