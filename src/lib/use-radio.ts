"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// An original, quiet jazz-style sketch. No remote audio, samples, or autoplay.
export function useRadio() {
  const engine = useRef<{ context: AudioContext; master: GainNode; timer: ReturnType<typeof setInterval> } | null>(null);
  const [volume, setLevel] = useState(0.6);
  const setVolume = (level: number) => {
    setLevel(level);
    const audio = engine.current;
    if (audio) audio.master.gain.setTargetAtTime(level * .3, audio.context.currentTime, .02);
  };
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stop = useCallback(() => {
    if (engine.current) {
      clearInterval(engine.current.timer);
      void engine.current.context.close();
      engine.current = null;
    }
    setPlaying(false);
  }, []);

  const toggle = useCallback(async () => {
    if (engine.current) { stop(); return; }
    try {
      const context = new AudioContext();
      // Register the context immediately so even rapid clicks and unmounts close it.
      const master = context.createGain();
      const state = { context, master, timer: undefined as unknown as ReturnType<typeof setInterval> };
      engine.current = state;
      await context.resume();
      if (engine.current !== state) return;
      master.gain.value = volume * .3;
      master.connect(context.destination);
      let beat = 0;
      let next = context.currentTime + 0.06;
      const chords = [[48, 55, 59, 62, 64], [45, 52, 55, 59, 60], [50, 57, 60, 64, 65], [43, 53, 57, 59, 64]];
      const tone = (note: number, at: number, length: number, volume: number, type: OscillatorType) => {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = type;
        oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
        envelope.gain.setValueAtTime(0.001, at);
        envelope.gain.exponentialRampToValueAtTime(volume, at + 0.015);
        envelope.gain.exponentialRampToValueAtTime(0.001, at + length);
        oscillator.connect(envelope);
        envelope.connect(master);
        oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
        oscillator.start(at);
        oscillator.stop(at + length + 0.02);
      };
      const schedule = () => {
        // Resync after a suspended background tab rather than scheduling a backlog.
        if (next < context.currentTime) next = context.currentTime + 0.03;
        while (next < context.currentTime + 0.2) {
          const chord = chords[Math.floor(beat / 8) % chords.length];
          if (beat % 2 === 0) tone(chord[beat % 8 === 4 ? 1 : 0] - 12, next, 0.4, 0.45, "sine");
          if (beat % 4 === 0) chord.slice(1).forEach((n, i) => tone(n, next + i * 0.014, 1.15, 0.13, "triangle"));
          if (beat % 2 === 1) tone(chord[2 + (Math.floor(beat / 2) % 3)] + 12, next, 0.23, 0.09, "sine");
          next += beat % 2 === 0 ? 0.39 : 0.24;
          beat++;
        }
      };
      schedule();
      state.timer = setInterval(schedule, 80);
      setError(null);
      setPlaying(true);
    } catch {
      stop();
      setError("Audio is unavailable in this browser. The room is still open.");
    }
  }, [stop, volume]);

  useEffect(() => {
    return () => {
      if (engine.current) {
        clearInterval(engine.current.timer);
        void engine.current.context.close();
        engine.current = null;
      }
    };
  }, []);
  return { setVolume, volume, playing, error, toggle, stop };
}
