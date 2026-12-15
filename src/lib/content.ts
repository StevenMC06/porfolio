export const profile = {
  name: "Steven Carmona",
  initials: "SC",
  university: "University of Washington",
  bio: "Student, builder, and trying to be niche.",
  resumeUrl: "/resume.pdf" as string | null,
  about: "My name is Steven Carmona, I’m originally from Othello Washington and now studying Computer Science at the University of Washington. Currently in my third year of studies i’ve taken my interest in how to build the tools surrounding Artificial Intelligence and understanding how we as a society gain value rather than using surface level capabilities. Outside of technical work and school I love to eat at small restaurants, building collection of watches, cooking, all things clothes, and spending each day with my pup.",
  currently: "Experimenting with open-source models from Hugging Face, using PyTorch and LoRA/QLoRA to adapt them to specific tasks. Exploring dataset preparation, memory-efficient training, and evaluation to see what actually improves performance.",
};

export const projects = [
  { name: "Orchestration layer", category: "01 / ORCHESTRATION", description: "A project focused on coordinating tasks and workflows.", status: "In progress", github: "https://github.com/StevenMC06", githubLabel: "Profile" },
  { name: "Open-source RAG", category: "02 / RETRIEVAL", description: "Building a RAG system that companies can fork and adapt, including insurance use cases. Working toward production readiness and an open-source release.", status: "In development", github: "https://github.com/StevenMC06/RAG-support-system", githubLabel: "Code" },
];

export const contacts = [
  { name: "Email", label: "scarmona1030@gmail.com", href: "mailto:scarmona1030@gmail.com", icon: "gmail" },
  { name: "GitHub", label: "GitHub", href: "https://github.com/StevenMC06", icon: "github" },
  { name: "LinkedIn", label: "LinkedIn", href: "https://www.linkedin.com/in/stevenmcarmona/", icon: "linkedin" },
  { name: "Twitter / X", label: "Twitter / X", href: "https://x.com/CSteven420", icon: "x" },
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
