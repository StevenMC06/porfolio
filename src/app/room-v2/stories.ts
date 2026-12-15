import type { Interaction } from "./interactions";

export const stories = {
  julio: {
    category: "Employee of the month", title: "Julio",
    text: "Head of security. Has never stopped a single intruder, but he’s very good at lying on the rug. His other job is reminding me there’s a whole world outside my computer, usually by asking for a walk.",
  },
  desk: {
    category: "At the desk", title: "Where I build",
    text: "Where I work and where my AI agents work. Only one of us takes breaks. Lately I’ve been exploring how agents divide up a task, how they find the right information and when it makes sense to fine-tune an open-source model.",
  },
  laptop: {
    category: "My laptop", title: "A little more about my work",
    text: "I’m studying Computer Science at the University of Washington and exploring how to build useful tools with AI. Here’s the more formal version of my story. The code works most of the time.",
  },
  radio: {
    category: "On the radio", title: "A little jazz",
    text: "Two musicians can play the same tune and leave you with completely different impressions. Listen for the little pauses between notes. The radio plays an original jazz sketch generated right here in your browser.",
  },
  bookshelf: {
    category: "On the shelf", title: "Books worth reading",
    text: "Three books about spending money, understanding power and building software that holds up under pressure. The spending money part is ambitious for a college student. I’ve added a few more ideas for your reading list.",
  },
  chess: {
    category: "The chessboard", title: "Still learning",
    text: "Currently losing to people who learned last week. Chess gives you all the information on the board and still leaves room to miss something obvious. See if you can spot the checkmate before the last move.",
  },
  porsche: {
    category: "Dream garage · 992", title: "Porsche 911 GT3 RS",
    text: "Currently owned at 1:18 scale. Working on the remaining seventeen parts. The detail I’d start with is the rear wing. It reaches above the roof and changes angle as the car moves around a track.",
  },
  airplane: {
    category: "Aviation", title: "Somewhere above Seattle",
    text: "I can watch a plane leave the runway and still wonder how something that heavy gets off the ground. There’s physics in the shape of the wings and software helping plan the flight. Skydiving is on the list, too. Eventually.",
  },
  window: {
    category: "Seattle, Washington", title: "From Othello to Seattle",
    text: "I grew up in Othello, Washington, and moved to Seattle to study Computer Science at the University of Washington. I traded Eastern Washington’s wide-open skies for a view of the Space Needle, at least in this room.",
  },
  clothes: {
    category: "Clothing rack", title: "Personal style",
    text: "My closet has more commits than my GitHub. Outside of engineering, I like collecting watches and putting outfits together. Julio has a wardrobe of his own. Pick a look for him and see how it fits.",
  },
} satisfies Record<Interaction, {category: string; title: string; text: string}>;

// First three titles correspond to the named spines in the Blender export.
export const books = [
  ["Die With Zero", "Bill Perkins", "Perkins weighs saving money against having experiences while you can enjoy them. Which trip would mean more to you now than in twenty years?"],
  ["The 48 Laws of Power", "Robert Greene", "Greene uses history to examine influence and ambition. Read critically. Where does understanding someone’s motives cross into manipulating them?"],
  ["Designing Data-Intensive Applications", "Martin Kleppmann", "A guide to the tradeoffs behind reliable software. What should your app do when two copies of the same record disagree?"],
  ["The Psychology of Money", "Morgan Housel", "Housel looks at the experiences behind financial decisions. Two people with the same income can have very different ideas of risk."],
  ["The Design of Everyday Things", "Don Norman", "Norman studies the clues objects give us about how to use them. If a door needs a sign telling you to push, what is its handle telling you?"],
  ["Four Thousand Weeks", "Oliver Burkeman", "Burkeman starts with the approximate length of an eighty-year life. What would you stop trying to fit in if you accepted you couldn’t do it all?"],
  ["The Pragmatic Programmer", "David Thomas and Andrew Hunt", "A collection of practical habits for building adaptable software. Try asking which decision would be hardest to reverse six months from now."],
];

export const details = {
  radio: {
    title: "Worth listening to",
    lines: ["Miles Davis — Kind of Blue", "Bill Evans Trio — Waltz for Debby", "John Coltrane — Blue Train", "Dave Brubeck Quartet — Time Out"],
  },
  chess: {
    title: "The game on the board",
    lines: ["In Paris in 1858, Paul Morphy played two opponents consulting together at the opera. While their pieces crowded the back rank, his were ready to attack.", "The board starts after Black’s 12…Rd8. Morphy gives up a rook and later his queen, leaving a bishop and rook to deliver mate."],
    source: ["Opera Game moves", "https://en.wikipedia.org/wiki/Opera_Game"],
  },
  porsche: {
    title: "Engineering details",
    lines: ["A seven-speed PDK transmission takes the GT3 RS to a top track speed of 184 mph.", "On straights, the drag reduction system flattens the wings to cut drag. Under hard braking they act as an air brake.", "Open the front lid and you’ll find a central radiator where the luggage usually goes."],
    source: ["Porsche Newsroom", "https://newsroom.porsche.com/en_US/2022/products/porsche-911-gt3-rs-world-premiere-29439.html"],
  },
  airplane: {
    title: "Things worth knowing",
    lines: ["Wings flex in flight as the forces on them change. The little upturned tips called winglets help reduce induced drag.", "A flight management computer can recalculate how much fuel should remain at arrival.", "Boeing began in Seattle in 1916, building seaplanes on Lake Union."],
    source: ["NASA on winglets", "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/winglets/"],
  },
};
