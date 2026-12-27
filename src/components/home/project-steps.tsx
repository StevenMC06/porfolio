"use client";

import { useState } from "react";
import type { Project } from "@/lib/content";

export function ProjectSteps({ name, steps }: Pick<Project, "name" | "steps">) {
  const [active, setActive] = useState(0);
  return <div className="project-steps" role="group" aria-label={`How the ${name} works`}>
    <div className="step-buttons">
      {steps.map((step, i) =>
        <button key={step.label} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{step.label}</button>)}
    </div>
    <div className="step-details" aria-live="polite">
      {steps.map((step, i) => <p key={step.label} data-active={i === active}>{step.detail}</p>)}
    </div>
  </div>;
}
