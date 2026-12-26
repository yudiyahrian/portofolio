import type { Question } from "@/data/quiz";

export const PER_ROUND = 5;

export interface Answer {
  text: string;
  isRight: boolean;
}

export type AskedQuestion = Omit<Question, "answers"> & { answers: Answer[] };

function mix<T>(list: readonly T[], random: () => number): T[] {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [mixed[i], mixed[other]] = [mixed[other], mixed[i]];
  }
  return mixed;
}

/** The questions for one round: those that still pay come first, and never two about the same project. */
export function pickRound(questions: Question[], answered: string[], random = Math.random): AskedQuestion[] {
  const mixed = mix(questions, random);
  const inOrder = [
    ...mixed.filter(({ id }) => !answered.includes(id)),
    ...mixed.filter(({ id }) => answered.includes(id)),
  ];
  const round: Question[] = [];
  for (const question of inOrder) {
    if (round.some((other) => other.project.href === question.project.href)) continue;
    round.push(question);
    if (round.length === PER_ROUND) break;
  }
  return round.map((question) => ({
    ...question,
    answers: mix(question.answers.map((text, i) => ({ text, isRight: i === 0 })), random),
  }));
}
