/**
 * Plushie Memory: sixteen capsules with eight pairs of plushies inside.
 * These are only the rules. src/components/arcade/PlushieMemory.tsx draws them.
 */

import type { Limits } from "@/lib/arcade/coins";

export const PAIRS = 8;
export const PER_ROW = 4;

/** Tries. Whoever forgets nothing needs 12 or 13. */
export const LIMITS: Limits = [14, 19];

export interface MemoryRound {
  /** What is in each capsule */
  capsules: string[];
  /** Capsules that are open for now: one, or two that don't belong together */
  open: number[];
  /** What has been found, in that order */
  found: string[];
  tries: number;
}

function mix<T>(list: readonly T[], random: () => number): T[] {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [mixed[i], mixed[other]] = [mixed[other], mixed[i]];
  }
  return mixed;
}

/** Fills the capsules. Plushies that weren't in the round before come first. */
export function newRound(ids: string[], before: string[] = [], random = Math.random): MemoryRound {
  const mixed = mix(ids, random);
  const inOrder = [...mixed.filter((id) => !before.includes(id)), ...mixed.filter((id) => before.includes(id))];
  const chosen = inOrder.slice(0, PAIRS);
  return { capsules: mix([...chosen, ...chosen], random), open: [], found: [], tries: 0 };
}

export const isOver = (round: MemoryRound) => round.found.length === PAIRS;

/** Closes two capsules that don't belong together. */
export const close = (round: MemoryRound): MemoryRound => (round.open.length === 2 ? { ...round, open: [] } : round);

/** Opens a capsule. Two that don't belong together stay open until `close`, or until the next one is opened. */
export function openCapsule(round: MemoryRound, place: number): MemoryRound {
  const { capsules, found, open } = round;
  if (found.includes(capsules[place])) return round;
  if (open.length !== 1) return { ...round, open: [place] };
  const [first] = open;
  if (first === place) return round;
  const tries = round.tries + 1;
  return capsules[first] === capsules[place]
    ? { ...round, tries, open: [], found: [...found, capsules[place]] }
    : { ...round, tries, open: [first, place] };
}
