import Image from "next/image";
import Link from "next/link";
import { contacts, education, experience, profile, projects } from "@/lib/content";
import { AskMe } from "@/components/home/ask-me";
import { ProjectSteps } from "@/components/home/project-steps";
import { Toolkit } from "@/components/home/toolkit";
import { InlineRoom } from "@/components/room/inline-room";
import "./home.css";

export default function Home() {
  return <main className="portfolio">
    <a className="sr-only skip-link" href="#projects">Skip to projects</a>
    <header className="portfolio-nav"><div className="portfolio-nav-inner">
      <Link className="portfolio-identity" href="/" aria-label="Steven Carmona home"><strong>{profile.name}</strong><span>{profile.university}</span></Link>
      <nav aria-label="Main navigation"><a className="work-nav-link" href="#projects">Selected work</a><a className="work-nav-link" href="#education">Education</a><a href="#resume">Résumé</a><a href="#room">My room</a></nav>
    </div></header>
    <section className="portfolio-hero content-width" aria-labelledby="intro-title"><h1 id="intro-title">Welcome to<br />my homepage.</h1><p>{profile.bio}<br />{profile.interest}</p><AskMe /><div className="hero-action"><a className="primary-link" href="#projects">View projects</a></div></section>
    <section className="portfolio-projects content-width" id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">Selected work.</h2>
      <div className="project-cards">
        {projects.map((project, index) => (
          <article className="project-card" key={project.name}>
            <div className="project-heading">
              <span className="card-category">{project.category}</span>
              {project.github ? <a className="project-github" href={project.github} target="_blank" rel="noopener noreferrer"
                aria-label={`GitHub Code · ${project.name} (opens in a new tab)`}>
                <Image src="/icons/github.svg" alt="" width={20} height={20} />
                Code
                <span aria-hidden="true">↗</span>
              </a> : <span className="project-private">Private repo</span>}
            </div>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <ProjectSteps name={project.name} steps={project.steps} />
            <p className="project-stack"><span className="sr-only">Built with </span>{project.stack.join(" · ")}</p>
            <div className="card-bottom">
              <span>{project.status}</span>
              <span className="card-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
    <section className="portfolio-experience content-width" id="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience.</h2>
      <div className="experience-list">
        {experience.map(job => (
          <article key={job.company}>
            <h3>{job.company}</h3>
            <p className="experience-role">{job.role}<br />{job.dates}</p>
            <p>{job.description}</p>
          </article>
        ))}
      </div>
    </section>
    <Toolkit />
    <section className="portfolio-text content-width" aria-labelledby="about-title"><h2 id="about-title">About me.</h2><p>{profile.about}</p></section>
    <div className="portfolio-pair content-width">
      <section id="education" aria-labelledby="education-title">
        <h2 id="education-title">Education.</h2>
        <h3>{education.degree}</h3>
        <p>{education.school}<br />{education.graduation}</p>
        <dl>
          <div><dt>Honors</dt><dd>{education.honors.join(" · ")}</dd></div>
          <div><dt>Coursework</dt><dd>{education.coursework.join(" · ")}</dd></div>
        </dl>
      </section>
      <section id="currently" aria-labelledby="currently-title"><h2 id="currently-title">Currently.</h2><p>{profile.currently}</p></section>
    </div>
    <section className="portfolio-resume content-width" id="resume" aria-labelledby="resume-title"><h2 id="resume-title">Résumé.</h2><div className="resume-surface"><div className="resume-glass"><div className="resume-toolbar"><strong>{profile.name}</strong><div><a href="/resume.pdf" target="_blank" rel="noreferrer">Open PDF</a><a href="/resume.pdf" download="Steven-Carmona-Resume.pdf">Download</a></div></div><div className="resume-document" tabIndex={0} role="region" aria-label="Steven Carmona résumé preview"><a href="/resume.pdf" target="_blank" rel="noreferrer"><Image src="/resume-preview.png" width={1237} height={1600} alt="Steven Carmona’s résumé: education, technical skills, experience, and projects. Open the PDF for the full document." /></a></div></div></div></section>
    <section className="portfolio-room content-width" id="room" aria-labelledby="room-title"><div className="room-introduction"><h2 id="room-title">There’s more to me<br />than a résumé.</h2><p>A desk, a few books, and a very unqualified security dog.</p><InlineRoom /></div></section>
    <section className="portfolio-contact content-width" id="contact" aria-labelledby="contact-title"><h2 id="contact-title">Let’s connect.</h2><div className="contact-links">{contacts.map(contact => <a className={`contact-link contact-${contact.icon}`} key={contact.name} href={contact.href} {...(contact.icon !== "gmail" ? { target: "_blank", rel: "noreferrer" } : {})}><Image src={`/icons/${contact.icon}.svg`} width={24} height={24} alt="" aria-hidden="true" /><span>{contact.label}</span></a>)}</div></section>
    <footer className="portfolio-footer"><div className="content-width">© {new Date().getFullYear()} {profile.name}</div></footer>
  </main>;
}
