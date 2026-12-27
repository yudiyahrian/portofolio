import { getProjectBySlug, projectPage, projects } from "@/data/projects";
import { skillCategories, skills } from "@/data/skills";

export interface ArcadeGame {
  slug: string;
  title: string;
  description: string;
  price: string;
}

/** The picture of each machine is public/images/arcade/<slug>.png */
export const arcadeGames: ArcadeGame[] = [
  {
    slug: "samurai-duel",
    title: "Samurai Duel",
    description: "My own fighting game. Beat the computer to earn coins.",
    price: "Free",
  },
  {
    slug: "brick-breaker",
    title: "Brick Breaker",
    description: "Break walls of skills and free the projects behind them. Each one pays a coin.",
    price: "Free",
  },
  {
    slug: "tic-tac-toe",
    title: "Ultimate Tic-Tac-Toe",
    description: "Nine boards inside one big board. Beat the computer to earn coins.",
    price: "Free",
  },
  {
    slug: "code-typer",
    title: "Code Typer",
    description: "Type real lines from my projects. The faster you are, the more coins.",
    price: "Free",
  },
  {
    slug: "bug-squash",
    title: "Bug Squash",
    description: "Tap the bugs, but leave the good code alone. 10 bugs pay a coin.",
    price: "Free",
  },
  {
    slug: "plushie-memory",
    title: "Plushie Memory",
    description: "Open two capsules and find the pairs. The fewer tries, the more coins.",
    price: "Free",
  },
  {
    slug: "project-quiz",
    title: "Project Quiz",
    description: "5 questions about what I built. Every right answer pays a coin.",
    price: "Free",
  },
  {
    slug: "claw-machine",
    title: "Claw Machine",
    description: "Grab a plushie. Each one is a project I built.",
    price: "1 coin",
  },
  {
    slug: "vending-machine",
    title: "Vending Machine",
    description: "Pick a snack. Each one is a skill I use.",
    price: "1 coin",
  },
];

export interface Prize {
  id: string;
  name: string;
  sprite: number; // place in the sprite sheet, counted from 0
}

export interface Plush extends Prize {
  tagline: string;
  href: string;
}

export interface Snack extends Prize {
  code: string;
  category: string;
  usedIn: { name: string; href: string }[];
}

/** Same order as the drawings in public/images/arcade/plushies.png */
const PLUSHIES = [
  "quilla",
  "media-center",
  "audify",
  "filenta",
  "breadit",
  "smoos",
  "e-starby",
  "dac-education-center",
  "weathery",
  "counseling-web-app",
  "web-fighting-game",
  "light-code-digital-website",
  "spart",
  "mergeboard",
  "shader-loom",
  "stepwave",
  "grainbox",
  "maze-race",
  "dimeboard",
  "arcade",
];

/** Same order as the drawings in public/images/arcade/snacks.png. Names match src/data/skills.ts */
const SNACKS = [
  "Flutter",
  "Dart",
  "Firebase",
  "Next.js",
  "React JS",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Laravel",
  "MySQL",
  "Socket.io",
  "Figma",
];

/** "Audify — Audit Management System" becomes "Audify" */
export const shortName = (title: string) => title.split(" — ")[0].replace(/ \(.*\)$/, "");

export const plushies: Plush[] = PLUSHIES.flatMap((slug, sprite) => {
  const project = getProjectBySlug(slug);
  if (!project) return [];
  return [{
    id: slug,
    name: shortName(project.title),
    sprite,
    tagline: project.tagline,
    href: projectPage(slug),
  }];
});

export const snacks: Snack[] = SNACKS.map((name, sprite) => {
  const skill = skills.find((s) => s.name === name);
  return {
    id: name,
    name,
    sprite,
    code: "ABC"[Math.floor(sprite / 4)] + ((sprite % 4) + 1),
    category: skillCategories.find((c) => c.id === skill?.category)?.label ?? "Skill",
    usedIn: projects
      .filter((p) => p.tech.some((tech) => tech === name || tech.startsWith(`${name} `)))
      .map((p) => ({ name: shortName(p.title), href: projectPage(p.slug) })),
  };
});
