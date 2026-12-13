"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ObjectLinks } from "@/components/content-link";
import { roomObjects, type ObjectId } from "@/lib/content";

import { useRadio } from "@/lib/use-radio";

const RoomScene = dynamic(() => import("@/app/room-v2/Preview").then(module => module.RoomCanvas), { ssr: false, loading: () => <div className="scene-placeholder" role="status"><h2>Opening the room…</h2><p>The text tour is available below.</p></div> });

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
  const [textOnly, setTextOnly] = useState(false);
  const radio = useRadio();
  const object = roomObjects.find(item => item.id === selected);
  const handleReady = useCallback(() => setReady(true), []);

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

  const close = () => { setSelected(null); };
  const audioControl = <button className="audio-control" onClick={() => void radio.toggle()} aria-pressed={radio.playing}>{radio.playing ? "Pause the radio" : "Play a little jazz"}</button>;

  return <div className="inline-room" ref={container}>
    <section className="scene-frame" aria-label="Inline interactive 3D bedroom" data-scene-ready={ready} onKeyDown={event => { if (event.key === "Escape") close(); }}>
      {nearby && !textOnly ? <InlineBoundary><Link className="scene-canvas" href="/room-v2/" aria-label="Open Seattle bedroom"><RoomScene ready={handleReady} /></Link></InlineBoundary> : <div className="scene-placeholder"><h2>{textOnly ? "The text tour is open." : "A room of my own."}</h2><p>Every object and its story is available below.</p>{textOnly && <button onClick={() => setTextOnly(false)}>Show 3D room</button>}</div>}
      {nearby && !textOnly && <><div className="scene-toolbar"><button onClick={() => { setTextOnly(true); radio.stop(); }}>Text only</button></div>{object && ready && <section className="object-card" aria-label={`${object.name} detail`}><button className="close-card" aria-label="Close object card" onClick={close}>×</button><h2>{object.name}</h2><p>{object.description}</p><ObjectLinks kind={object.link} />{selected === "radio" && <>{audioControl}{radio.error && <p>{radio.error}</p>}</>}</section>}</>}
    </section>
    <details className="inline-room-menu"><summary>Read the room — all 10 objects</summary><div className="inline-room-options" role="group" aria-label="Explore room objects">{roomObjects.map(item => <button key={item.id} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{item.name}</button>)}</div>{roomObjects.map(item => <details className="inline-room-story" key={item.id}><summary>{item.name}</summary><p>{item.description}</p><ObjectLinks kind={item.link} />{item.id === "radio" && audioControl}</details>)}<p className="inline-room-story"><Link href="/room-v2/">Open the full room tour</Link></p></details>
  </div>;
}
