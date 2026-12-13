"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const RoomView = dynamic(() => import("@/app/room-v2/Preview").then(module => module.RoomView), {
  ssr: false,
  loading: () => <div className="scene-placeholder" role="status">Loading bedroom…</div>,
});

class InlineBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <div className="scene-placeholder"><p>This browser couldn’t render the 3D room.</p></div> : this.props.children;
  }
}

export function InlineRoom() {
  const container = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [ready, setReady] = useState(false);
  const [night, setNight] = useState(false);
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

  const href = night ? "/room-v2/?light=night" : "/room-v2/";
  return <>
    <Link href={href}>Enter my room</Link>
    <div className="inline-room" ref={container}>
      <section className="scene-frame" aria-label="Inline interactive 3D bedroom" data-scene-ready={ready}>
        {nearby && <InlineBoundary>
          <RoomView night={night} setNight={setNight} loaded={ready} ready={handleReady} href={href} />
        </InlineBoundary>}
      </section>
    </div>
  </>;
}
