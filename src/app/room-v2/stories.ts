import type { Interaction } from "./interactions";

export const stories = {
  julio: {
    category: "Employee of the month", title: "Julio",
    text: "Head of security. Zero intruders stopped. Excellent at lying on the rug.",
  },
  desk: {
    category: "At the desk", title: "Where I build",
    text: "Where my AI agents and I work. Only one of us takes breaks.",
  },
  laptop: {
    category: "My laptop", title: "My résumé",
    text: "I study computer science at UW and build tools with AI. The code works most of the time.",
  },
  radio: {
    category: "On the radio", title: "A little jazz",
    text: "An original jazz sketch playing right in your browser. Listen for the pauses between notes.",
  },
  bookshelf: {
    category: "On the shelf", title: "Books worth reading",
    text: "Three from my shelf and four more for your reading list.",
  },
  chess: {
    category: "The chessboard", title: "Still learning",
    text: "Currently losing to people who learned last week. Can you spot the mate?",
  },
  porsche: {
    category: "Dream garage · 992", title: "Porsche 911 GT3 RS",
    text: "I own the 1:18 scale model. Still saving for the other seventeen parts.",
  },
  airplane: {
    category: "Aviation", title: "Above Seattle",
    text: "I still watch planes take off. Skydiving is on my list, too. Eventually.",
  },
  window: {
    category: "Seattle, Washington", title: "Outside my window",
    text: "I grew up in Othello and moved to Seattle to study computer science at UW.",
  },
  clothes: {
    category: "Clothing rack", title: "Personal style",
    text: "My closet has more commits than my GitHub. Pick a look for Julio.",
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
  desk: {
    title: "What I’m exploring",
    lines: ["How do AI agents split up a task and find the right information? I’m also exploring when to fine-tune an open-source model with LoRA or QLoRA using PyTorch and Hugging Face."],
  },
  window: {
    title: "From Othello to Seattle",
    lines: ["I traded Eastern Washington’s wide-open skies for a view of the Space Needle, at least in this room."],
  },
  clothes: {
    title: "Off the clock",
    lines: ["I like collecting watches and putting outfits together. Julio’s purple jacket and winter sweater are based on clothes he actually wears."],
  },
  radio: {
    title: "Worth listening to",
    lines: ["Two musicians can play the same tune and leave you with completely different impressions. Here are four albums to try.", "Miles Davis — Kind of Blue", "Bill Evans Trio — Waltz for Debby", "John Coltrane — Blue Train", "Dave Brubeck Quartet — Time Out"],
  },
  chess: {
    title: "The game on the board",
    lines: ["Chess gives you all the information on the board and still leaves room to miss something obvious.", "In Paris in 1858, Paul Morphy played two opponents consulting together at the opera. While their pieces crowded the back rank, his were ready to attack.", "The board starts after Black’s 12…Rd8. Morphy gives up a rook and later his queen, leaving a bishop and rook to deliver mate."],
    source: ["Opera Game moves", "https://en.wikipedia.org/wiki/Opera_Game"],
  },
  porsche: {
    title: "Engineering details",
    lines: ["The rear wing reaches above the roof and changes angle as the car moves around a track.", "A seven-speed PDK transmission takes the GT3 RS to a top track speed of 184 mph.", "On straights, the drag reduction system flattens the wings to cut drag. Under hard braking they act as an air brake.", "Open the front lid and you’ll find a central radiator where the luggage usually goes."],
    source: ["Porsche Newsroom", "https://newsroom.porsche.com/en_US/2022/products/porsche-911-gt3-rs-world-premiere-29439.html"],
  },
  airplane: {
    title: "Things worth knowing",
    lines: ["Wings flex in flight as the forces on them change. The little upturned tips called winglets help reduce induced drag.", "A flight management computer can recalculate how much fuel should remain at arrival.", "Boeing began in Seattle in 1916, building seaplanes on Lake Union."],
    source: ["NASA on winglets", "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/winglets/"],
  },
};
