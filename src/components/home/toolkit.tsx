"use client";

import { useState } from "react";
import { projects, toolkit } from "@/lib/content";

export function Toolkit() {
  const [name, setName] = useState<string | null>(null);
  const used = projects.find(project => project.name === name)?.stack;
  return <section className="portfolio-toolkit content-width" aria-labelledby="toolkit-title">
    <h2 id="toolkit-title">Toolkit.</h2>
    <div className="toolkit-filter" role="group" aria-label="Show tools used in">
      {[null, ...projects.map(project => project.name)].map(option =>
        <button key={option ?? "all"} type="button" className="pill" aria-pressed={option === name} onClick={() => setName(option)}>{option ?? "Everything"}</button>)}
    </div>
    <div className="toolkit-groups">
      {toolkit.map(({ group, tools }) => <div key={group}>
        <h3>{group}</h3>
        <ul>{tools.map(tool => {
          const state = !used ? undefined : used.includes(tool) ? "used" : "other";
          return <li key={tool} data-state={state}>{tool}{state === "used" && <span className="sr-only"> (used)</span>}</li>;
        })}</ul>
      </div>)}
    </div>
  </section>;
}
