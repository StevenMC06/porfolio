"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ObjectLinks } from "@/components/content-link";
import { roomObjects, type ObjectId } from "@/lib/content";
import { useMediaQuery } from "@/lib/use-media-query";
import { useRadio } from "@/lib/use-radio";

const RoomScene = dynamic(() => import("./room-scene"), { ssr: false, loading: () => <div className="scene-placeholder" role="status"><h2>Opening the room…</h2><p>The text tour is available below.</p></div> });

class InlineBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <div className="scene-placeholder"><h2>The text tour is open.</h2><p>This browser couldn’t render the 3D room. Read every story below.</p></div> : this.props.children;
  }
}

export function InlineRoom() {
  const container = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<ObjectId | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [textOnly, setTextOnly] = useState(false);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const radio = useRadio();
  const object = roomObjects.find(item => item.id === selected);
  const handleReady = useCallback(() => setReady(true), []);
  const handleHover = useCallback(() => {}, []);

  useEffect(() => {
    const target = container.current;
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setNearby(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNearby(true);
        observer.disconnect();
      }
    }, { rootMargin: "300px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const close = () => { setSelected(null); setResetKey(key => key + 1); };
  const audioControl = <button className="audio-control" onClick={() => void radio.toggle()} aria-pressed={radio.playing}>{radio.playing ? "Pause the radio" : "Play a little jazz"}</button>;

  return <div className="inline-room" ref={container}>
    <section className="scene-frame" aria-label="Inline interactive 3D bedroom" data-scene-ready={ready} onKeyDown={event => { if (event.key === "Escape") close(); }}>
      {nearby && !textOnly ? <InlineBoundary><RoomScene selected={selected} resetKey={resetKey} reducedMotion={reducedMotion} onSelect={setSelected} onHover={handleHover} onReady={handleReady} embedded /></InlineBoundary> : <div className="scene-placeholder"><h2>{textOnly ? "The text tour is open." : "A room of my own."}</h2><p>Every object and its story is available below.</p>{textOnly && <button onClick={() => setTextOnly(false)}>Show 3D room</button>}</div>}
      {nearby && !textOnly && <><div className="scene-toolbar"><button onClick={close} aria-label="Reset inline room camera">↺ Reset view</button><button onClick={() => { setTextOnly(true); radio.stop(); }}>Text only</button></div>{!selected && <p className="scene-help">DRAG TO LOOK · SELECT AN OBJECT TO EXPLORE</p>}{object && ready && <section className="object-card" aria-label={`${object.name} detail`}><button className="close-card" aria-label="Close object card" onClick={close}>×</button><h2>{object.name}</h2><p>{object.description}</p><ObjectLinks kind={object.link} />{selected === "radio" && <>{audioControl}{radio.error && <p>{radio.error}</p>}</>}</section>}</>}
    </section>
    <details className="inline-room-menu"><summary>Read the room — all 10 objects</summary><div className="inline-room-options" role="group" aria-label="Explore room objects">{roomObjects.map(item => <button key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{item.name}</button>)}</div>{roomObjects.map(item => <details className="inline-room-story" key={item.id}><summary>{item.name}</summary><p>{item.description}</p><ObjectLinks kind={item.link} />{item.id === "radio" && audioControl}</details>)}<p className="inline-room-story"><Link href="/room/">Open the full room tour</Link></p></details>
  </div>;
}
