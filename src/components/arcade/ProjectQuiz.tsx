"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Question } from "@/data/quiz";
import { PER_ROUND, pickRound, type AskedQuestion } from "@/lib/arcade/quiz";
import { bringIntoView } from "@/lib/arcade/scroll";
import { playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins, collect, useArcadeSave } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Cabinet from "@/components/arcade/Cabinet";
import Sprite from "@/components/arcade/Sprite";

const KEYS = [
  { letter: "A", color: "#ef4444" },
  { letter: "B", color: "#3b82f6" },
  { letter: "C", color: "#facc15" },
  { letter: "D", color: "#22c55e" },
];

const WELCOME = [16, 7, 0, 10, 17]; // the plushies on the first screen
const REST = 500; // ms in which a second tap on "See your score" doesn't start a new round

interface Given {
  choice: number;
  isRight: boolean;
  isPaid: boolean;
}

interface ProjectQuizProps {
  questions: Question[];
}

export default function ProjectQuiz({ questions }: ProjectQuizProps) {
  const { answers: known } = useArcadeSave();
  const machine = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const endedAt = useRef(-REST);

  const [round, setRound] = useState<AskedQuestion[]>([]);
  const [at, setAt] = useState(0);
  const [given, setGiven] = useState<Given[]>([]);

  const asked = round.at(at); // nothing before the first round and after the last question
  const answered = asked && given.at(at);
  const isOver = round.length > 0 && at === round.length;
  const right = given.filter(({ isRight }) => isRight).length;
  const coins = given.filter(({ isPaid }) => isPaid).length;
  const done = questions.filter(({ id }) => known.includes(id)).length;

  // Keyboards and screen readers go from the question to the button, and on to the next question
  useEffect(() => {
    if (answered) button.current?.focus();
  }, [answered]);
  useEffect(() => {
    if (round.length) heading.current?.focus({ preventScroll: true });
  }, [round, at]);

  function start() {
    if (performance.now() - endedAt.current < REST) return;
    playSound("start");
    setRound(pickRound(questions, known));
    setAt(0);
    setGiven([]);
    bringIntoView(machine.current!);
  }

  function choose(choice: number) {
    if (!asked || answered) return;
    const { isRight } = asked.answers[choice];
    const isPaid = isRight && collect("answers", asked.id);
    if (isPaid) addCoins(1);
    setGiven([...given, { choice, isRight, isPaid }]);
    playSound(isRight ? "claim" : "miss");
    playCoins(isPaid ? 1 : 0, 0.4);
  }

  function next() {
    setAt(at + 1);
    bringIntoView(machine.current!);
    if (at + 1 < round.length) return playSound("blip");
    endedAt.current = performance.now();
    playSound(right > PER_ROUND / 2 ? "win" : "lose");
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.key.length !== 1) return;
      const choice = Math.max("abcd".indexOf(event.key.toLowerCase()), "1234".indexOf(event.key));
      if (choice >= 0) choose(choice);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <Cabinet color="white" title="PROJECT QUIZ" hideSign className="sm:max-w-[600px] sideways:max-w-none sideways:p-2">
      <div ref={machine} className="sideways:grid sideways:grid-cols-[1fr_210px] sideways:gap-2">
        <div
          className={cn(
            "quiz-screen flex flex-col justify-between border-3 border-[#1a1c2c] p-2.5 sm:p-4 sideways:p-2.5 text-white",
            // Lower before the first round, so that a phone shows the start button too
            round.length ? "min-h-[352px] sideways:min-h-[260px]" : "min-h-57 sideways:min-h-54",
            "sm:min-h-[334px]",
          )}
        >
          {asked ? (
            <>
              <div className="flex items-end gap-4 sm:gap-6">
                <div className="shrink-0">
                  <Lamps given={given} at={at} />
                  <span className="block h-2" />
                  <Plushie index={asked.project.sprite} scale={5} />
                </div>
                <div className="quiz-bubble flex-1 flex items-center min-h-22 sm:min-h-28 sideways:min-h-20">
                  <h2 ref={heading} tabIndex={-1} className="text-base sm:text-lg sideways:text-base leading-snug text-pretty outline-none">
                    <span className="sr-only">
                      Question {at + 1} of {round.length}:{" "}
                    </span>
                    {asked.question}
                  </h2>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-1.5 sm:gap-2 mt-3">
                {asked.answers.map((answer, i) => (
                  <button
                    key={answer.text}
                    type="button"
                    disabled={!!answered}
                    onClick={() => choose(i)}
                    className={cn(
                      "group flex items-center gap-3 min-h-11 sm:min-h-14 sideways:min-h-11 pl-1.5 pr-3 py-1 border-3 border-[#1a1c2c] bg-[#0b1026] text-left leading-tight touch-manipulation",
                      !answered && "cursor-pointer hover:bg-[#16204a]",
                      answered && answer.isRight && "bg-green-800",
                      answered && !answer.isRight && (i === answered.choice ? "bg-red-900" : "opacity-45"),
                    )}
                  >
                    <span className="quiz-key font-pixel text-xs" style={{ backgroundColor: KEYS[i].color }}>
                      {KEYS[i].letter}
                    </span>
                    <span className="flex-1">{answer.text}</span>
                    {answered && (answer.isRight || i === answered.choice) && <Mark isRight={answer.isRight} />}
                  </button>
                ))}
              </div>
            </>
          ) : isOver ? (
            <>
              <h2 ref={heading} tabIndex={-1} className="font-pixel text-sm sm:text-base leading-relaxed text-center py-1 outline-none">
                {right} OF {round.length} RIGHT
              </h2>
              <ul className="w-full max-w-sm mx-auto">
                {round.map(({ id, project }, i) => (
                  <li key={id}>
                    <Link
                      href={project.href}
                      className="flex items-center gap-4 px-2 py-1.5 sideways:py-0 hover:bg-[#0b1026] underline decoration-[#5b6bb5] underline-offset-4 hover:decoration-white"
                    >
                      <Sprite sheet="plushies" index={project.sprite} />
                      <span className="flex-1">{project.name}</span>
                      <Mark isRight={given[i].isRight} />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="my-auto text-center">
              <h2 className="quiz-bubble quiz-bubble-down inline-block text-lg min-[360px]:text-xl sm:text-2xl font-bold text-balance">
                How well do you know us?
              </h2>
              <div className="flex justify-center gap-1 sm:gap-4 mt-6">
                {WELCOME.map((sprite) => (
                  <span key={sprite} className="max-[359px]:first:hidden max-[359px]:last:hidden">
                    <Plushie index={sprite} scale={4} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sideways:flex-col sm:items-center sideways:items-stretch gap-3 mt-2 sm:mt-3 sideways:mt-0 p-3 bg-[#0b1026] border-3 border-[#1a1c2c] text-sm text-slate-300">
          <div className={cn("flex-1 sm:min-h-18", round.length && "min-h-22")}>
            {asked && !answered ? (
              <>
                <Title>
                  Question {at + 1} of {round.length}
                </Title>
                <p>
                  Not sure? <ProjectLink href={asked.project.href}>Look it up</ProjectLink>
                  {known.includes(asked.id) && ". You already have the coin for this one."}
                </p>
              </>
            ) : asked && answered ? (
              <>
                <Title color={answered.isRight ? "text-green-400" : "text-red-300"}>
                  {answered.isRight ? `Right!${answered.isPaid ? " +1 coin" : ""}` : "That's not it"}
                </Title>
                <p className="text-pretty">
                  {asked.why} <ProjectLink href={asked.project.href}>More about it</ProjectLink>
                </p>
              </>
            ) : (
              <>
                <Title color={isOver && coins ? "text-pixel-yellow" : undefined}>
                  {isOver ? (coins ? `+${coins} ${coins === 1 ? "coin" : "coins"}` : "No coins this time") : "Press start"}
                </Title>
                <p className="text-pretty">
                  {done === questions.length
                    ? `You know all ${done} answers, and every coin is yours. Play on just for fun.`
                    : isOver || done
                      ? `You know ${done} of ${questions.length} answers so far. The other questions still pay a coin each.`
                      : `${PER_ROUND} questions about my projects. Every right answer pays a coin.`}
                </p>
              </>
            )}
          </div>
          <button
            ref={button}
            type="button"
            disabled={asked && !answered}
            onClick={asked ? next : start}
            className="h-11 sm:h-12 sm:w-36 sideways:w-auto shrink-0 border-3 border-[#1a1c2c] bg-violet-700 enabled:hover:bg-violet-600 disabled:bg-slate-700 disabled:text-slate-400 font-pixel text-xs text-white enabled:cursor-pointer touch-manipulation"
          >
            {!round.length ? "START" : isOver ? "PLAY AGAIN" : at + 1 < round.length ? "NEXT" : "SEE SCORE"}
          </button>
          <p role="status" className="sr-only">
            {asked && answered && `${answered.isRight ? "Right!" : `That's not it. ${asked.answers.find((answer) => answer.isRight)!.text}.`} ${asked.why}`}
          </p>
        </div>
      </div>
    </Cabinet>
  );
}

function Title({ color = "text-green-400", children }: { color?: string; children: React.ReactNode }) {
  return <p className={cn("font-pixel text-[10px] leading-relaxed mb-1.5", color)}>{children}</p>;
}

/** Opens in a new tab, because the round would be lost in this one. */
function ProjectLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} target="_blank" className="text-pixel-yellow underline whitespace-nowrap">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </Link>
  );
}

/** Smaller on a phone. Only whole numbers keep the pixels square. */
function Plushie({ index, scale }: { index: number; scale: number }) {
  return (
    <>
      <Sprite sheet="plushies" index={index} scale={3} className="sm:hidden sideways:inline-block" />
      <Sprite sheet="plushies" index={index} scale={scale} className="hidden sm:inline-block sideways:hidden" />
    </>
  );
}

/** One lamp for each question of the round */
function Lamps({ given, at }: { given: Given[]; at: number }) {
  return (
    <div className="flex justify-between" aria-hidden="true">
      {Array.from({ length: PER_ROUND }, (_, i) => (
        <span
          key={i}
          className={cn(
            "w-2 h-2 sm:w-3 sm:h-3 sideways:w-2 sideways:h-2 bg-[#0b1026]",
            i === at && !given[i] && "bg-white",
            given[i] && (given[i].isRight ? "bg-green-400" : "bg-red-500"),
          )}
        />
      ))}
    </div>
  );
}

function Mark({ isRight }: { isRight: boolean }) {
  return (
    <>
      <svg
        viewBox="0 0 9 7"
        fill="currentColor"
        shapeRendering="crispEdges"
        className={cn("w-[18px] h-3.5 shrink-0", isRight ? "text-green-400" : "text-red-400")}
        aria-hidden="true"
      >
        {isRight ? (
          <path d="M7 0H9V2H8V3H7V4H6V5H5V6H4V7H3V6H2V5H1V4H0V2H2V3H3V4H4V3H5V2H6V1H7Z" />
        ) : (
          <path d="M1 0H3V1H4V2H5V1H6V0H8V2H7V3H6V4H7V5H8V7H6V6H5V5H4V6H3V7H1V5H2V4H3V3H2V2H1Z" />
        )}
      </svg>
      <span className="sr-only">{isRight ? "right" : "wrong"}</span>
    </>
  );
}
