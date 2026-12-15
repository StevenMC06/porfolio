import type { Weather } from "./weather";

export const labels = {
  julio: "Julio", desk: "Desk", laptop: "Laptop", radio: "Radio",
  bookshelf: "Bookshelf", chess: "Chessboard", porsche: "Porsche",
  airplane: "Airplane", window: "Window", clothes: "Clothing rack",
} as const;
export type Interaction = keyof typeof labels;
export type Outfit = "everyday" | "outdoor" | "winter";

export type Frame = {
  selected: Interaction | null;
  action: number;
  ball: boolean;
  outfit: Outfit;
  book: number;
  playing: boolean;
  headlights: boolean;
  chessPlaying: boolean;
  night: boolean;
  reduced: boolean;
  elapsed: number;
  time: number;
};

export type Controls = Omit<Frame, "elapsed" | "time"> & {
  weather: Weather | null;
  volume: number;
  error: string | null;
  close: () => void;
  select: (id: Interaction, target?: string) => void;
  replay: () => void;
  resetChess: () => void;
  toggleLights: () => void;
  toggleAudio: () => void;
  setVolume: (level: number) => void;
  setBook: (index: number) => void;
  setOutfit: (outfit: Outfit) => void;
};
