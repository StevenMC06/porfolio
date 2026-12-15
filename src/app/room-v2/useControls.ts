import { useState } from "react";
import { useMediaQuery } from "@/lib/use-media-query";
import { useRadio } from "@/lib/use-radio";
import type { Controls, Interaction, Outfit } from "./interactions";
import type { Weather } from "./weather";

const titles = ["Die With Zero", "Power", "Designing Data-Intensive Applications",
  "Book 2.1", "Book 2.2", "Book 2.3", "Book 2.4"];

export function useControls(night: boolean, weather: Weather | null): Controls {
  const radio = useRadio();
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [selected, selectId] = useState<Interaction | null>(null);
  const [action, trigger] = useState(0);
  const [book, setBook] = useState(0);
  const [outfit, wear] = useState<Outfit>(() => {
    try {
      const saved = localStorage.getItem("julio-outfit");
      if (saved === "outdoor" || saved === "winter") return saved;
    } catch { /* Storage is optional. */ }
    return "everyday";
  });
  const [ball, setBall] = useState(false);
  const [headlights, lights] = useState(false);
  const [chessPlaying, play] = useState(false);
  function select(id: Interaction, target?: string) {
    if (id === "radio" && !radio.playing) void radio.toggle();
    if (id === "bookshelf") setBook(Math.max(0, titles.indexOf(target ?? "")));
    lights(id === "porsche" && (selected !== id || !headlights));
    setBall(target === "Julio • Teal football");
    play(id === "chess");
    selectId(id);
    trigger(n => n + 1);
  }
  return {
    selected, action, book, outfit, headlights, chessPlaying, ball, reduced, night, weather,
    playing: radio.playing, volume: radio.volume, error: radio.error, setVolume: radio.setVolume,
    toggleAudio: () => void radio.toggle(), select, setBook,
    setOutfit(value) {
      wear(value);
      try { localStorage.setItem("julio-outfit", value); } catch { /* Private mode. */ }
    },
    replay() { play(selected === "chess"); trigger(n => n + 1); },
    resetChess: () => play(false),
    toggleLights: () => lights(value => !value),
    close() {
      selectId(null);
      lights(false);
      play(false);
      setBall(false);
      trigger(n => n + 1);
    },
  };
}
