import Link from "next/link";
import { profile, projects } from "@/lib/content";
import { ResumeLink } from "@/components/content-link";
import { ArrowIcon } from "@/components/icons";

export default function Home() {
  return <main className="home">
    <header className="home-nav"><Link className="monogram" href="/" aria-label="Home">{profile.initials}<span>.</span></Link><span className="eyebrow">A LITTLE CORNER OF THE INTERNET</span><span className="nav-note"><i /> ALWAYS CURIOUS</span></header>
    <section className="introduction" aria-labelledby="intro-title">
      <div className="intro-kicker"><span className="short-rule" /> HELLO, I’M</div>
      <h1 id="intro-title">{profile.name}<span className="accent">.</span></h1>
      <p className="bio">{profile.bio}</p>
      <p className="intro-note">Making things that make sense.<br />Figuring out the rest as I go.</p>
      <div className="intro-links"><a href="#projects">Selected work <span aria-hidden="true">↓</span></a><ResumeLink /></div>
    </section>
    <section className="project-section" id="projects" aria-labelledby="projects-title">
      <div className="section-heading"><h2 id="projects-title">A few things I’ve made</h2><span className="eyebrow">SELECTED WORK / 01—03</span></div>
      <div className="project-list">{projects.map(p => <article className="project-row" key={p.name}><span className="project-category">{p.category}</span><div><h3>{p.url ? <Link href={p.url}>{p.name}<span className="row-arrow"><ArrowIcon /></span></Link> : p.name}</h3><p>{p.description}</p></div>{!p.url && <span className="project-status">COMING SOON</span>}</article>)}</div>
    </section>
    <Link className="room-invitation" href="/room/"><div><span className="eyebrow">THE MORE PERSONAL TOUR</span><h2>There’s more to me<br />than a résumé<span>.</span></h2><p>A desk, a few books, and a very unqualified security dog.</p><span className="enter-link">Enter my room <ArrowIcon /></span></div><div className="door-illustration" aria-hidden="true"><div className="door-frame"><div className="door-panel"><span>01</span><i /></div><div className="door-light" /></div><span className="door-caption">MAKE YOURSELF AT HOME</span></div></Link>
    <footer className="home-footer"><span>Made with curiosity & a little too much coffee.</span><span>© {new Date().getFullYear()} {profile.name}</span></footer>
  </main>;
}
