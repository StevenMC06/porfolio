export const profile = {
  name: "Steven Carmona",
  initials: "SC",
  university: "University of Washington",
  bio: "Student, builder, and trying to be niche.",
  interest: "Interested in all kinds of computer science roles.",
  resumeUrl: "/resume.pdf" as string | null,
  about: "My name is Steven Carmona, I’m originally from Othello, Washington, and now studying Computer Science at the University of Washington. Currently in my third year of studies, I’ve taken an interest in how to build the tools surrounding Artificial Intelligence and understanding how we as a society gain value rather than using surface level capabilities.",
  currently: "Experimenting with open-source models from Hugging Face, using PyTorch and LoRA/QLoRA to adapt them to specific tasks. Exploring dataset preparation, memory-efficient training, and evaluation to see what actually improves performance.",
};

export type Project = {
  name: string;
  category: string;
  description: string;
  // One request followed from start to finish.
  steps: { label: string; detail: string }[];
  stack: string[];
  status: string;
  github?: string;
};

export const projects: Project[] = [
  {
    name: "Orchestration layer",
    category: "01 / ORCHESTRATION",
    description: "A personal system that sends each task to a suitable AI model, checks the result, and waits for my approval before anything important happens.",
    steps: [
      { label: "Route", detail: "A task goes to a specialized agent, on either a hosted or a local model. Its cost is tracked from here on." },
      { label: "Check", detail: "Fixed rules test the result first, so obvious problems never reach another model." },
      { label: "Review", detail: "A different model reviews the work and looks for mistakes." },
      { label: "Approve", detail: "Important actions stop and wait for me to say yes." },
    ],
    stack: ["Python", "OpenRouter", "Codex", "Ollama", "YAML"],
    status: "In progress",
  },
  {
    name: "RAG support system",
    category: "02 / RETRIEVAL",
    description: "Upload PDFs, ask a question, and get an answer with the passages it came from.",
    steps: [
      { label: "Upload", detail: "The PDF is stored in AWS S3 and its text is extracted." },
      { label: "Split", detail: "The text is cut into chunks of about 500 tokens. Each one is stored in PostgreSQL with an embedding." },
      { label: "Search", detail: "pgvector finds the chunks closest in meaning to the question." },
      { label: "Answer", detail: "A model answers from those chunks and shows them as citations." },
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "pgvector", "AWS S3", "OpenAI"],
    status: "Working prototype. Next: sign-in and citation testing",
    github: "https://github.com/StevenMC06/RAG-support-system",
  },
];

export const experience = [
  { company: "Duracell", role: "Forward-Deployed AI Solutions Intern", dates: "June 2026 – Present", description: "I work with the Costco team to turn repetitive work into AI workflows, and I’m building an internal app to help people use them." },
  { company: "Propper AI", role: "Software Engineering Intern", dates: "February – June 2026", description: "I worked on a Salesforce app, from generating documents and connecting APIs to improving security and setup." },
];

export const questions = [
  { question: "What do you build?", answer: "Tools around AI. One routes work between models and checks the results. Another answers questions about your documents and shows its sources.", source: "Selected work", href: "#projects" },
  { question: "What are you studying?", answer: "Computer Science at the University of Washington. I’m in my third year and expect to graduate in June 2028.", source: "Education", href: "#education" },
  { question: "What are you exploring?", answer: "Adapting open-source models to specific tasks, then testing what actually improves performance.", source: "Currently", href: "#currently" },
];

export const toolkit = [
  { group: "Languages", tools: ["Python", "TypeScript", "JavaScript", "Java", "SQL"] },
  { group: "Web and backend", tools: ["Next.js", "Node.js", "Express", "Spring Boot", "REST APIs"] },
  { group: "Data and infrastructure", tools: ["PostgreSQL", "pgvector", "Docker", "AWS S3", "YAML"] },
  { group: "AI", tools: ["OpenAI", "OpenRouter", "Codex", "Ollama", "PyTorch", "Hugging Face"] },
];

export const education = {
  degree: "B.S. in Computer Science",
  school: "University of Washington",
  graduation: "Expected June 2028",
  honors: ["Dean’s List", "Allen Scholars Program, 2024–2025", "Costco Diversity Scholar"],
  coursework: ["Data Structures & Algorithms", "Databases & Data Management", "Computer Systems & Hardware", "Discrete Mathematics", "Linear Algebra"],
};

export const contacts = [
  { name: "Email", label: "scarmona1030@gmail.com", href: "mailto:scarmona1030@gmail.com", icon: "gmail" },
  { name: "GitHub", label: "GitHub", href: "https://github.com/StevenMC06", icon: "github" },
  { name: "LinkedIn", label: "LinkedIn", href: "https://www.linkedin.com/in/stevenmcarmona/", icon: "linkedin" },
  { name: "Twitter / X", label: "Twitter / X", href: "https://x.com/CSteven240", icon: "x" },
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
