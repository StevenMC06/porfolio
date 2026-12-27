"use client";

import { useState } from "react";
import { questions } from "@/lib/content";

export function AskMe() {
  const [active, setActive] = useState(0);
  return <div className="ask" role="group" aria-label="Ask me something">
    <div className="ask-questions">
      {questions.map((item, i) =>
        <button key={item.question} type="button" className="pill" aria-pressed={i === active} onClick={() => setActive(i)}>{item.question}</button>)}
    </div>
    <div className="ask-answers" aria-live="polite">
      {questions.map((item, i) => <div key={item.question} data-active={i === active}>
        {item.answer}<br /><a href={item.href}>Source: {item.source}</a>
      </div>)}
    </div>
  </div>;
}
