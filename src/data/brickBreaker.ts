import type { BrickLevel } from "@/lib/arcade/bricks";
import { plushies, type Plush } from "@/data/arcade";
import { getProjectBySlug } from "@/data/projects";

export interface ProjectLevel extends BrickLevel {
  plush: Plush;
  year: number;
}

/** From an early project to the newest one. The names on the bricks are the skills that I used in it. */
const LEVELS: ({ slug: string } & Omit<BrickLevel, "names">)[] = [
  { slug: "weathery", rows: 4, speed: 92, extraBalls: 1, steel: 0 },
  { slug: "breadit", rows: 5, speed: 100, extraBalls: 1, steel: 0 },
  { slug: "quilla", rows: 5, speed: 107, extraBalls: 1, steel: 3 },
  { slug: "mergeboard", rows: 6, speed: 114, extraBalls: 2, steel: 4 },
  { slug: "spart", rows: 6, speed: 126, extraBalls: 2, steel: 7 },
];

export const brickLevels: ProjectLevel[] = LEVELS.map(({ slug, ...level }) => {
  const { tech, year } = getProjectBySlug(slug)!;
  return { ...level, names: tech, year, plush: plushies.find((plush) => plush.id === slug)! };
});
