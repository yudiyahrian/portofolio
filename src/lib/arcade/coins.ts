/**
 * Three coins lie ready in the machine. One falls out of reach after the first limit and one after the second.
 * The last one stays until the end. What counts is up to the game: tries, or seconds.
 */

export const COINS = 3;

export type Limits = readonly [number, number];

export function coinsLeft(used: number, [first, second]: Limits): number {
  if (used <= first) return COINS;
  return used <= second ? COINS - 1 : COINS - 2;
}

/** What is left until the next coin falls, or null when only the last one is there */
export function untilNextFalls(used: number, [first, second]: Limits) {
  if (used > second) return null;
  const [from, to] = used <= first ? [0, first] : [first, second];
  return { left: to - used, share: (to - used) / (to - from) };
}
