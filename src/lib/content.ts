// Replace these values with your real details. Null links render as honest placeholders.
export const profile = {
  name: "Your Name",
  initials: "YN",
  bio: "Student, builder, and occasional overthinker.",
  resumeUrl: "/resume.txt" as string | null,
};

export const projects: { name: string; category: string; description: string; url: string | null }[] = [
  { name: "Something useful", category: "01 / SOFTWARE", description: "A home for your next big idea.", url: null },
  { name: "A little experiment", category: "02 / EXPLORATION", description: "Built out of curiosity. Kept for the learning.", url: null },
  { name: "This little room", category: "03 / PERSONAL", description: "A different way to get to know me.", url: "/room/" },
];

export type ObjectId = "desk" | "laptop" | "bookshelf" | "radio" | "window" | "bed" | "clothes" | "coffee-table" | "chess" | "julio";
export type RoomObject = {
  id: ObjectId;
  name: string;
  category: string;
  description: string;
  link?: "projects" | "resume";
  camera: [number, number, number];
  target: [number, number, number];
};

// Room units are metres: x spans 3.5m; z spans 5.5m; window is at z=-2.75.
export const roomObjects: RoomObject[] = [
  { id: "desk", name: "The desk", category: "BUILDING THINGS", description: "Where I work and where my AI agents work. Only one of us takes breaks.", link: "projects", camera: [-0.6, 1.65, 1.28], target: [1.25, 1.05, 0.28] },
  { id: "laptop", name: "The laptop", category: "WORK IN PROGRESS", description: "My projects and resume. The code works most of the time.", link: "resume", camera: [0.0, 1.6, 0.98], target: [1.25, 0.95, 0.88] },
  { id: "bookshelf", name: "The bookshelf", category: "ON THE SHELF", description: "Die With Zero, Power, and Designing Data-Intensive Applications. One of these is about spending money and I'm a college student.", camera: [-0.05, 1.5, 0.1], target: [1.42, 1.1, -1.1] },
  { id: "radio", name: "The radio", category: "ON REPEAT", description: "Old jazz. Click at your own risk.", camera: [0.2, 1.15, 1.2], target: [1.13, 1.055, 2.33] },
  { id: "window", name: "The window", category: "ONE DAY", description: "Skydiving. Not yet.", camera: [0, 1.5, -0.3], target: [0, 1.5, -2.7] },
  { id: "bed", name: "The bed", category: "OFFLINE HOURS", description: "Chasing the perfect night's sleep. Eight hours is a goal, not a guarantee.", camera: [0.45, 1.65, 0.3], target: [-1.1, 0.55, -1.15] },
  { id: "clothes", name: "The clothing rack", category: "PERSONAL STYLE", description: "I love clothes. My closet has more commits than my GitHub.", camera: [0.2, 1.5, 0.8], target: [-1.4, 1.1, 0.6] },
  { id: "coffee-table", name: "The little collection", category: "DREAM GARAGE", description: "Porsche and planes. The GT3 RS is 1:18 scale for now.", camera: [0.6, 1.5, 1.5], target: [-0.15, 0.55, 0.3] },
  { id: "chess", name: "The chessboard", category: "STILL LEARNING", description: "Learning chess. Currently losing to people who learned last week.", camera: [0.7, 1.3, 0.8], target: [0.6, 0.06, -0.35] },
  { id: "julio", name: "Julio", category: "EMPLOYEE OF THE MONTH", description: "Head of security. Has never stopped a single intruder, but he's very good at lying on the rug.", camera: [-0.05, 0.75, -0.15], target: [0.62, 0.2, 0.8] },
];
