import Link from "next/link";
import { profile } from "@/lib/content";

export function ResumeLink() {
  return profile.resumeUrl ? <a href={profile.resumeUrl} target="_blank" rel="noreferrer">Resume <span aria-hidden="true">↗</span></a> : <span className="unavailable">Resume <span className="tiny-label">COMING SOON</span></span>;
}

export function ObjectLinks({ kind }: { kind?: "projects" | "resume" }) {
  if (!kind) return null;
  return <div className="object-links"><Link href="/#projects">View projects <span aria-hidden="true">↗</span></Link>{kind === "resume" && <ResumeLink />}</div>;
}
