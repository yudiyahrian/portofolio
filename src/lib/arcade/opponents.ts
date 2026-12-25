/** Who you play against, in the games that have a computer opponent. */
export type Level = "easy" | "normal" | "hard";
export type Opponent = Level | "friend";

export const OPPONENTS: { id: Opponent; label: string; coins: number }[] = [
  { id: "easy", label: "Easy", coins: 1 },
  { id: "normal", label: "Normal", coins: 2 },
  { id: "hard", label: "Hard", coins: 3 },
  { id: "friend", label: "2 players", coins: 0 },
];

/** Coins for beating this opponent */
export const rewardFor = (opponent: Opponent) => OPPONENTS.find((o) => o.id === opponent)?.coins ?? 0;
