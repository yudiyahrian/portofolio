import { plushies } from "@/data/arcade";

export interface Question {
  id: string;
  question: string;
  /** The first one is right. The quiz mixes them. */
  answers: [string, string, string, string];
  why: string;
  /** The plushie that asks, and where the answer stands */
  project: { name: string; sprite: number; href: string };
}

/** Every answer stands on the page of the project. */
const QUESTIONS: (Omit<Question, "project"> & { project: string })[] = [
  {
    id: "quilla-payroll",
    project: "quilla",
    question: "Quilla keeps employee data and attendance in one place. What else does it take care of?",
    answers: ["Payroll", "Parking tickets", "The coffee machine", "Office plants"],
    why: "It calculates salaries, deductions and taxes by itself.",
  },
  {
    id: "quilla-mobile",
    project: "quilla",
    question: "At a company with Quilla, employees clock in on their phones. What is that app built with?",
    answers: ["Flutter", "Swift", "Kotlin", "React Native"],
    why: "The website is made with Next.js, and both talk to the same Laravel API.",
  },
  {
    id: "media-center-live",
    project: "media-center",
    question: "Somebody changes a picture in Media Center. When do the screens show it?",
    answers: ["At once", "After a restart", "The next morning", "When somebody reloads them"],
    why: "Socket.io keeps a connection open to every screen, so nobody has to reload anything.",
  },
  {
    id: "media-center-offline",
    project: "media-center",
    question: "A screen of Media Center loses its connection for a minute. What happens to the changes it missed?",
    answers: ["They are sent again", "They are lost", "They arrive by post", "The other screens lose them too"],
    why: "A message queue keeps them until the screen is connected again.",
  },
  {
    id: "audify-roles",
    project: "audify",
    question: "In Audify, everybody only sees what their role needs. How many roles are there?",
    answers: ["3", "1", "7", "12"],
    why: "Manager in Charge, Leader and Team Member.",
  },
  {
    id: "filenta-ai",
    project: "filenta",
    question: "What does the AI in Filenta do with a new document?",
    answers: ["It puts it into a category", "It prints it", "It writes an answer to it", "It deletes it"],
    why: "That runs in the background after the upload, so nobody has to wait for it.",
  },
  {
    id: "breadit-time",
    project: "breadit",
    question: "I built Breadit alone, as a student. How long did it take?",
    answers: ["Less than 2 months", "A weekend", "About a year", "3 years"],
    why: "That includes the design in Figma, the database and the whole website.",
  },
  {
    id: "breadit-comments",
    project: "breadit",
    question: "On Breadit, people can answer a comment on a comment. How many levels deep does that go?",
    answers: ["3", "1", "10", "It never ends"],
    why: "The limit keeps long discussions quick to load.",
  },
  {
    id: "smoos-who",
    project: "smoos",
    question: "SMOOS connects a school with somebody. With whom?",
    answers: ["Parents", "Astronauts", "Bus drivers", "Other schools"],
    why: "They see attendance and bills in the app, and they can pay there too.",
  },
  {
    id: "e-starby-what",
    project: "e-starby",
    question: "E-Starby sounds like a coffee shop. What is it really?",
    answers: ["A library", "A weather app", "A map of the stars", "A coffee shop after all"],
    why: "It's an app for finding and reading books, with a reading list of your own.",
  },
  {
    id: "dec-flutter",
    project: "dac-education-center",
    question: "DAC Education Center is a website, built with a framework that is better known for phone apps. Which one?",
    answers: ["Flutter", "SwiftUI", "React Native", "Jetpack Compose"],
    why: "Flutter runs on the web as well, and this platform was built to show it.",
  },
  {
    id: "weathery-days",
    project: "weathery",
    question: "How far ahead can Weathery look?",
    answers: ["5 days", "1 day", "30 days", "Until your birthday"],
    why: "It finds your place with GPS and gets the forecast from OpenWeatherMap.",
  },
  {
    id: "counseling-request",
    project: "counseling-web-app",
    question: "What can a student do on the landing page of the Counseling Web App?",
    answers: ["Ask for an appointment", "Play a game", "Change their grades", "Order lunch"],
    why: "Counselors manage the appointments on a dashboard of their own, built with Laravel.",
  },
  {
    id: "fighting-engine",
    project: "web-fighting-game",
    question: "Which game engine runs my Web Fighting Game?",
    answers: ["None, it's plain JavaScript", "Unity", "Unreal Engine", "Godot"],
    why: "It draws on an HTML canvas, 60 times a second.",
  },
  {
    id: "lcd-website",
    project: "light-code-digital-website",
    question: "What is the website of Light Code Digital built with?",
    answers: ["React", "WordPress", "PowerPoint", "Flash"],
    why: "It's a single page that you scroll through, made of parts that are used again and again.",
  },
  {
    id: "spart-who",
    project: "spart",
    question: "Who is Spart made for?",
    answers: ["Repair workshops", "Hospitals", "Hotels", "Football clubs"],
    why: "It keeps customers, vehicles, invoices and spare parts in one place.",
  },
  {
    id: "spart-remind",
    project: "spart",
    question: "An oil change is due. How does Spart help to remind the customer?",
    answers: ["With a WhatsApp message", "With a letter", "With a call from a robot", "Not at all"],
    why: "WhatsApp opens with the text already written, so the workshop only has to send it.",
  },
  {
    id: "spart-transaction",
    project: "spart",
    question: "Something goes wrong while Spart saves an invoice. How much of it is saved?",
    answers: ["Nothing", "One half", "Only the price", "Everything but the stock"],
    why: "Invoice and stock are saved in one transaction, so it's always all or nothing.",
  },
  {
    id: "arcade-engine",
    project: "arcade",
    question: "Which game engine runs the nine games in this arcade?",
    answers: ["None", "Unity", "Godot", "Unreal Engine"],
    why: "The rules are plain TypeScript, so the tests can play whole games without a browser.",
  },
  {
    id: "arcade-coins",
    project: "arcade",
    question: "You leave the arcade and come back tomorrow. Where are your coins in the meantime?",
    answers: ["In your own browser", "On a server in Jakarta", "In my piggy bank", "Under the claw machine"],
    why: "That is why nobody needs an account here.",
  },
  {
    id: "dimeboard-price",
    project: "dimeboard",
    question: "How many pixels does one coin buy on Dimeboard?",
    answers: ["10", "1", "100", "1,000"],
    why: "They stay yours, and you can repaint them for free as often as you like.",
  },
  {
    id: "dimeboard-race",
    project: "dimeboard",
    question: "Two people buy the same pixel on Dimeboard at the same moment. Who gets it?",
    answers: ["The first one", "Both", "Nobody", "The one with more coins"],
    why: "All orders go through one place, one after another, so the second person learns right away that it's gone.",
  },
  {
    id: "mergeboard-both",
    project: "mergeboard",
    question: "Two people change the same note on Mergeboard, both without internet. What is left when they are back online?",
    answers: ["Both changes", "Only the newer one", "An empty note", "Two boards"],
    why: "The board merges by itself, even inside the same text.",
  },
  {
    id: "mergeboard-crdt",
    project: "mergeboard",
    question: "Which data structure lets Mergeboard merge by itself?",
    answers: ["A CRDT", "A stack", "A QR code", "A spreadsheet"],
    why: "It gives the same result in whatever order the changes arrive.",
  },
  {
    id: "loom-how",
    project: "shader-loom",
    question: "How do you make a picture in Shader Loom?",
    answers: ["You connect nodes", "You upload a photo", "You describe it to an AI", "You write code"],
    why: "There are 51 nodes, and every one shows its own live picture.",
  },
  {
    id: "loom-link",
    project: "shader-loom",
    question: "You share a picture from Shader Loom as a link. Where is the picture stored?",
    answers: ["In the link itself", "On a server", "In a database", "On my phone"],
    why: "The address holds all the nodes, so it needs no account and no server.",
  },
  {
    id: "stepwave-recorded",
    project: "stepwave",
    question: "Stepwave has 7 instruments. How many of them are recordings?",
    answers: ["None", "All of them", "Only the drums", "Only the piano"],
    why: "All of them are calculated while the song plays.",
  },
  {
    id: "stepwave-saron",
    project: "stepwave",
    question: "One of the instruments in Stepwave is a saron. Where does it come from?",
    answers: ["The Indonesian gamelan", "A Swiss music box", "Brazilian samba", "An old video game"],
    why: "It's a metallophone. Two of the scales come from the gamelan as well.",
  },
  {
    id: "grainbox-lava",
    project: "grainbox",
    question: "In Grainbox, what does lava turn into when it meets water?",
    answers: ["Stone", "Sand", "Glass", "Even more lava"],
    why: "12 materials react with each other there. Keep the gunpowder away from fire.",
  },
  {
    id: "grainbox-sleep",
    project: "grainbox",
    question: "What does Grainbox do with a part of the box where nothing moves?",
    answers: ["It lets it sleep", "It shakes it", "It deletes it", "It paints it black"],
    why: "That leaves more time for the grains that do move, and there can be tens of thousands of them.",
  },
  {
    id: "maze-winner",
    project: "maze-race",
    question: "Who wins a race in Maze Race?",
    answers: ["Who checks the fewest tiles", "Who has the best shoes", "Always A*", "Who starts first"],
    why: "Every runner may check one tile per round, so the race is fair.",
  },
  {
    id: "maze-water",
    project: "maze-race",
    question: "Which runner in Maze Race goes straight through deep water?",
    answers: ["BFS", "A*", "Dijkstra", "None of them"],
    why: "BFS only counts steps. The other two look for the cheapest route, and water is expensive.",
  },
];

export const quizQuestions: Question[] = QUESTIONS.flatMap(({ project, ...question }) => {
  const plush = plushies.find(({ id }) => id === project);
  return plush ? [{ ...question, project: { name: plush.name, sprite: plush.sprite, href: plush.href } }] : [];
});
