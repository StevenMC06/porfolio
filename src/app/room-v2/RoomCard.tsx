"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { contacts, profile } from "@/lib/content";
import type { Controls } from "./interactions";
import { books, details, stories } from "./stories";
import { WeatherDetails } from "./weather";
import s from "./card.module.css";

function More({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <div className={s.more}>
    <button aria-expanded={open} onClick={() => setOpen(!open)}>
      {title} <span aria-hidden>{open ? "−" : "+"}</span>
    </button>
    <AnimatePresence initial={false}>
      {open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }} transition={{duration: .2}} style={{overflow: "hidden"}}>
        {children}
      </motion.div>}
    </AnimatePresence>
  </div>;
}

function BookPicker({book, setBook}: Controls) {
  const [title, author, note] = books[book];
  return <>
    <select aria-label="Choose a book" value={book} onChange={e => setBook(Number(e.target.value))}>
      {books.map(([name], i) => <option key={name} value={i}>{name}</option>)}
    </select>
    <motion.div key={title} aria-live="polite" initial={{opacity: 0}} animate={{opacity: 1}}>
      <small>{book < 3 ? "On my shelf" : "Recommended"} · {author}</small>

      <p className={s.note}>{note}</p>
    </motion.div>
  </>;
}

function Actions(c: Controls) {
  const pdf = profile.resumeUrl ?? "/resume.pdf";
  switch(c.selected) {
    case "desk": return <>
      <div className={s.row}>
        <Link href="/#projects">View projects</Link>
        <a href={contacts.find(item => item.icon === "github")!.href} target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </>;
    case "laptop": return <>
      <div className={s.row}>
        <a href={pdf} target="_blank" rel="noreferrer">Open PDF</a>
        <a href={pdf} download="Steven-Carmona-Resume.pdf">Download</a>
        <a href={contacts.find(item => item.icon === "linkedin")!.href} target="_blank" rel="noreferrer">LinkedIn</a>
      </div>
      <a href={pdf} target="_blank" rel="noreferrer" className={s.resume}>
        <Image src="/resume-preview.png" alt="Preview Steven Carmona’s résumé" width={1237} height={1600} />
      </a>
    </>;
    case "julio": return <>
      <div className={s.row}><button onClick={() => c.select("julio")}>Say hello</button>
        <button onClick={() => c.select("julio", "Julio • Teal football")}>Roll the ball</button></div>
      <More title="Employee profile">
        <p>His other job is reminding me there’s a whole world outside my computer, usually by asking for a walk.</p>
        <dl>{[["Position", "Chief Morale Officer"],["Specialty","Emotional support"],["Compensation","Treats and walks"],["Incidents prevented","0"]].map(([key,value]) =>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      </More>
    </>;
    case "bookshelf": return <BookPicker {...c} />;
    case "radio": return <>
      <div className={s.row}>
        <button onClick={c.toggleAudio}>{c.playing ? "Pause" : "Play"}</button>
        <div aria-hidden className={s.meter} data-playing={c.playing}>
          {[.42,.33,.53,.36,.58,.45,.39].map(duration => <i key={duration} style={{animationDuration: duration+"s"}} />)}
        </div>
        <input aria-label="Volume" type="range" min="0" max="1" step=".01" value={c.volume}
          onChange={e => c.setVolume(e.target.valueAsNumber)} />
      </div>
      {c.error && <p role="alert">{c.error}</p>}
    </>;
    case "airplane": return c.reduced ? null : <div className={s.row}><button onClick={c.replay}>Take flight again</button></div>;
    case "chess": return <div className={s.row}>
      <button onClick={c.replay}>{c.reduced ? "Show mate" : "Replay"}</button>
      <button onClick={c.resetChess}>Reset</button>
    </div>;
    case "porsche": return <>
      <div className={s.stats}>
        {[["518 hp","Power"], ["4.0 L","Flat-six"], ["3.0 sec","0–60 mph"]].map(([n,label]) =>
          <div key={n}><strong>{n}</strong><small>{label}</small></div>)}
      </div>
      <div className={s.row}><button aria-pressed={c.headlights} onClick={c.toggleLights}>Headlights</button></div>
    </>;
    case "window": return <WeatherDetails weather={c.weather}/>;
    case "clothes": return <div className={s.row} role="group" aria-label="Julio’s outfit">
      {(["everyday","outdoor","winter"] as const).map(name =>
        <button key={name} aria-pressed={c.outfit === name} onClick={() => c.setOutfit(name)}>
          {name[0].toUpperCase()+name.slice(1)}
        </button>)}
    </div>;
  }
}

export function RoomCard({controls: c}: {controls: Controls}) {
  const id = c.selected;
  const extra: { title: string; lines: string[]; source?: string[] } | null = id && id in details ? details[id as keyof typeof details] : null;
  return <MotionConfig reducedMotion="user"><AnimatePresence>
    {id && <motion.aside key={id} data-room-card={id} data-night={c.night}
      aria-label={stories[id].title} className={s.panel}
      initial={{opacity: 0, y: 14, scale: .98}}
      animate={{opacity: 1, y: 0, scale: 1}}
      exit={{opacity: 0, y: 8, transition: {duration:.13}}}
      transition={{type:"spring", stiffness:420, damping:36}}>
      <header className={s.heading}>
        <div>
          <small className={s.category}>{stories[id].category}</small>
          <h2>{stories[id].title}</h2>
        </div>
        <button type="button" className={s.back} onClick={c.close} autoFocus aria-label="Back to room" title="Back to room">
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </button>
      </header>
      <div className={s.content}>
        <p>{stories[id].text}</p>
        <Actions {...c} />
        {extra && <More title={extra.title}>
          {extra.lines.map(line => <p key={line}>{line}</p>)}
          {extra.source && <a target="_blank" rel="noreferrer" href={extra.source[1]}>{extra.source[0]} ↗</a>}
        </More>}
      </div>
    </motion.aside>}
  </AnimatePresence></MotionConfig>;
}
