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
};

export const roomObjects: RoomObject[] = [
  { id: "desk", name: "The desk", category: "BUILDING THINGS", description: "Where I work and where my AI agents work. Only one of us takes breaks.", link: "projects" },
  { id: "laptop", name: "The laptop", category: "WORK IN PROGRESS", description: "My projects and resume. The code works most of the time.", link: "resume" },
  { id: "bookshelf", name: "The bookshelf", category: "ON THE SHELF", description: "Die With Zero, Power, and Designing Data-Intensive Applications. One of these is about spending money and I'm a college student." },
  { id: "radio", name: "The radio", category: "ON REPEAT", description: "Old jazz. Click at your own risk." },
  { id: "window", name: "The window", category: "ONE DAY", description: "Skydiving. Not yet." },
  { id: "bed", name: "The bed", category: "OFFLINE HOURS", description: "Chasing the perfect night's sleep. Eight hours is a goal, not a guarantee." },
  { id: "clothes", name: "The clothing rack", category: "PERSONAL STYLE", description: "I love clothes. My closet has more commits than my GitHub." },
  { id: "coffee-table", name: "The little collection", category: "DREAM GARAGE", description: "Porsche and planes. The GT3 RS is 1:18 scale for now." },
  { id: "chess", name: "The chessboard", category: "STILL LEARNING", description: "Learning chess. Currently losing to people who learned last week." },
  { id: "julio", name: "Julio", category: "EMPLOYEE OF THE MONTH", description: "Head of security. Has never stopped a single intruder, but he's very good at lying on the rug." },
];
