"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CodePiece } from "@/data/bugSquash";
import { bringIntoView } from "@/lib/arcade/scroll";
import { playCoins, playSound } from "@/lib/arcade/sound";
import {
  BUGS_PER_COIN,
  KINDS,
  LINES,
  SECONDS,
  SquashGame,
  coinsFor,
  look,
  type Bug,
  type Kind,
  type Splat,
} from "@/lib/arcade/squash";
import { addCoins, readSave, setRecord, useArcadeSave } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Cabinet from "@/components/arcade/Cabinet";
import Sprite from "@/components/arcade/Sprite";

const FIXED: Record<Kind, string> = {
  typo: "Typo fixed",
  "race condition": "Race condition fixed",
  heisenbug: "Heisenbug fixed",
};

const HURRY = 5; // the last seconds tick
const REST = 700; // ms after a round in which the buttons sleep, because somebody may still want to hit a bug

interface Screen {
  playing: boolean;
  seconds: number;
  fixed: number;
  bugs: Bug[];
  splats: Splat[];
  broken: boolean[];
}

const IDLE: Screen = { playing: false, seconds: SECONDS, fixed: 0, bugs: [], splats: [], broken: [] };

const count = (amount: number, thing: string) => `${amount} ${thing}${amount === 1 ? "" : "s"}`;

/** Calls `step` for every picture with the seconds since the last one, as long as it returns true. Returns how to stop it. */
function animate(step: (seconds: number) => boolean) {
  let previous = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const goesOn = step((now - previous) / 1000);
    previous = now;
    if (goesOn) frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}

/** Bugs walk without React: this goes straight to their elements, 60 times a second. */
function placeOf(bug: Bug) {
  const { x, size, opacity } = look(bug);
  return {
    left: `${x * 100}%`,
    transform: `scale(${bug.to < bug.from ? -size : size}, ${size})`,
    opacity: String(opacity),
  };
}

interface Result {
  fixed: number;
  coins: number;
  isRecord: boolean;
}

interface BugSquashProps {
  pieces: CodePiece[];
}

export default function BugSquash({ pieces }: BugSquashProps) {
  const { record } = useArcadeSave();
  const machine = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const game = useRef<SquashGame | null>(null);
  const stop = useRef(() => {});
  const endedAt = useRef(-REST);

  const [screen, setScreen] = useState(IDLE);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState("Press start to debug");

  const { playing, seconds, fixed, bugs, splats, broken } = screen;
  const piece = pieces[round % pieces.length];

  useEffect(() => () => stop.current(), []);

  // The start button was gone during the round: unless the focus is somewhere else by now, put it back there
  useEffect(() => {
    if (result && document.activeElement?.contains(button.current)) button.current?.focus({ preventScroll: true });
  }, [result]);

  const isResting = () => performance.now() - endedAt.current < REST;

  function start() {
    if (isResting()) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const squash = new SquashGame(!calm);
    game.current = squash;
    squash.start();
    playSound("start");
    if (result) setRound(round + 1); // other code
    setScreen({ ...IDLE, playing: true });
    setResult(null);
    setMessage("Go!");

    bringIntoView(machine.current!); // all nine lines

    let shown = -1;
    let second = SECONDS;
    stop.current = animate((elapsed) => {
      squash.advance(elapsed);
      for (const bug of squash.bugs) {
        const node = machine.current?.querySelector<HTMLElement>(`[data-bug="${bug.id}"]`);
        if (node) Object.assign(node.style, placeOf(bug));
      }

      if (squash.version !== shown || squash.secondsLeft !== second) {
        if (squash.secondsLeft !== second && squash.secondsLeft <= HURRY && squash.playing) playSound("blip");
        shown = squash.version;
        second = squash.secondsLeft;
        setScreen({
          playing: squash.playing,
          seconds: second,
          fixed: squash.fixed,
          bugs: [...squash.bugs],
          splats: squash.splats,
          broken: Array.from({ length: LINES }, (_, line) => squash.isBroken(line)),
        });
      }
      if (!squash.playing) finish(squash.fixed);
      return squash.playing;
    });
  }

  function finish(bugsFixed: number) {
    const coins = coinsFor(bugsFixed);
    const best = readSave().record;
    const isRecord = best > 0 && bugsFixed > best;
    if (coins) addCoins(coins);
    if (bugsFixed > best) setRecord(bugsFixed);
    endedAt.current = performance.now();
    setResult({ fixed: bugsFixed, coins, isRecord });
    setMessage(`${isRecord ? "New record: " : ""}${count(bugsFixed, "bug")}!${coins ? ` +${count(coins, "coin")}` : ""}`);
    playSound("time");
    playSound(coins ? "win" : "miss", { after: 0.7 });
    playCoins(coins, 2.2);
  }

  function report(outcome: Kind | "broken" | null) {
    if (!outcome) return;
    if (outcome === "broken") {
      playSound("no");
      setMessage("That line was fine! -1");
    } else {
      playSound("squash", { pitch: 0.9 + Math.random() * 0.25 });
      setMessage(FIXED[outcome]);
    }
  }

  function tap(event: React.PointerEvent) {
    const squash = game.current;
    if (!squash?.playing || event.button !== 0) return;
    const bug = (event.target as Element).closest<HTMLElement>("[data-bug]");
    const line = (event.target as Element).closest<HTMLElement>("[data-line]");
    if (bug) report(squash.squash(Number(bug.dataset.bug)));
    else if (line && squash.hitCode(Number(line.dataset.line))) report("broken");
  }

  // On a keyboard, the number of a line hits the bug in it
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const number = /^(?:Digit|Numpad)([1-9])$/.exec(event.code)?.[1] ?? /^[1-9]$/.exec(event.key)?.[0];
      if (!number || !game.current?.playing || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      if (!event.repeat) report(game.current.press(Number(number) - 1));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <Cabinet color="green" title="BUG SQUASH" hideSign className="sm:max-w-[560px] sideways:max-w-none sideways:p-2">
      <div ref={machine} className="squash-machine sideways:grid sideways:grid-cols-[1fr_180px] sideways:gap-x-2">
        <div
          onPointerDown={tap}
          onContextMenu={(event) => playing && event.preventDefault()}
          className={cn(
            "relative overflow-hidden bg-[#0b1026] border-3 border-[#1a1c2c] font-mono text-xs sm:text-sm text-slate-400 select-none",
            "sideways:row-span-2",
            playing && "touch-none cursor-crosshair",
          )}
        >
          <div className="flex items-stretch justify-between h-7 bg-[#1f2a52] text-xs">
            <p className="flex items-center px-3 bg-[#0b1026] text-slate-200">{piece.file}</p>
            {record > 0 && <p className="flex items-center px-3 text-slate-200">Your record: {record}</p>}
          </div>
          <div aria-hidden="true">
            {piece.lines.map((text, line) => (
              <div key={line} data-line={line} className="relative flex items-center h-(--line)">
                <span className="w-9 shrink-0 text-center">{line + 1}</span>
                <span className={cn("whitespace-pre", broken[line] && "squash-broken")}>
                  <Code text={text} />
                </span>
                <span className="absolute left-12 right-4 inset-y-0 pointer-events-none">
                  {splats.map(
                    (splat) =>
                      splat.line === line && (
                        <span
                          key={`splat ${splat.id}`}
                          className="bug bug-splat"
                          style={{ "--kind": KINDS.indexOf(splat.kind), left: `${splat.x * 100}%` } as React.CSSProperties}
                        />
                      ),
                  )}
                  {bugs.map(
                    (bug) =>
                      bug.line === line && (
                        <span
                          key={bug.id}
                          data-bug={bug.id}
                          className="bug bug-alive"
                          style={{ "--kind": KINDS.indexOf(bug.kind), ...placeOf(bug) } as React.CSSProperties}
                        />
                      ),
                  )}
                </span>
              </div>
            ))}
          </div>

          {result && (
            <div className="filter-result-enter absolute inset-0 flex items-center justify-center p-3 bg-[#0b1026]/60 font-body">
              <div className="w-full max-w-xs bg-dark-900 border-3 border-pixel-yellow p-4 text-center text-sm text-slate-300">
                <h2 className="font-pixel leading-relaxed text-white">{count(result.fixed, "BUG").toUpperCase()} SQUASHED</h2>
                {result.coins > 0 && (
                  <p className="flex items-center justify-center gap-2 mt-3 font-pixel text-xs text-pixel-yellow">
                    <Sprite sheet="coin" />+{result.coins}
                  </p>
                )}
                <p className="mt-3">{whatNext(result, record)}</p>
                <p className="mt-3">
                  The code is from{" "}
                  <Link
                    href={piece.project.href}
                    onClick={(event) => isResting() && event.preventDefault()}
                    className="text-pixel-yellow underline"
                  >
                    {piece.project.name}
                  </Link>
                  , one of my projects.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-2 sm:mt-3 sideways:mt-0 bg-[#0b1026] border-3 border-[#1a1c2c] min-h-9 flex items-center justify-center px-2 text-center font-pixel text-[10px] leading-relaxed text-green-400">
          <p aria-hidden={playing}>{message}</p>
          <p role="status" className="sr-only">
            {playing ? "Thirty seconds" : result ? message : ""}
          </p>
        </div>

        <div className="mt-2 sm:mt-3 flex items-stretch gap-2 h-12 sideways:flex-col sideways:h-auto">
          <p className="flex items-center justify-center gap-2 w-28 sideways:w-auto sideways:h-11 bg-[#0b1026] border-3 border-[#1a1c2c] font-pixel text-white">
            <span className="text-[10px]">BUGS</span>
            <span className="text-sm">{fixed}</span>
          </p>
          {playing ? (
            <div className="flex-1 sideways:flex-none sideways:h-12 flex items-center gap-2 px-2 bg-[#0b1026] border-3 border-[#1a1c2c]">
              <span
                className={cn("squash-time flex-1 h-4", seconds <= HURRY && "squash-hurry")}
                style={{ clipPath: `inset(0 ${(1 - seconds / SECONDS) * 100}% 0 0)` }}
              />
              <span className="w-6 text-right font-pixel text-[10px] text-white">
                {seconds}
                <span className="sr-only"> seconds left</span>
              </span>
            </div>
          ) : (
            <button
              ref={button}
              type="button"
              onClick={start}
              className="flex-1 sideways:flex-none sideways:h-12 border-3 border-[#1a1c2c] bg-red-700 hover:bg-red-600 font-pixel text-xs text-white cursor-pointer touch-manipulation"
            >
              {result ? "PLAY AGAIN" : "START"}
            </button>
          )}
        </div>
      </div>
    </Cabinet>
  );
}

function whatNext({ fixed, coins, isRecord }: Result, record: number): string {
  if (isRecord) return "That's your new record!";
  const missing = (coins + 1) * BUGS_PER_COIN - fixed;
  if (coins < coinsFor(Infinity)) return `${missing} more and you get ${count(coins + 1, "coin")}.`;
  return fixed === record ? "That's your record!" : `Your record is ${record}.`;
}

const PARTS =
  /(`.*|'[^']*'|"[^"]*")|\b(await|bool|break|case|const|double|final|fn|for|if|in|let|mut|new|of|return|switch|throw|true|var|while)\b|\b(\d[\d.]*)\b/g;

/** Colors like in a code editor: strings, words of the language and numbers */
function Code({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const match of text.matchAll(PARTS)) {
    const color = match[1] ? "text-green-300/80" : match[2] ? "text-sky-300/80" : "text-orange-300/80";
    parts.push(
      text.slice(at, match.index),
      <span key={match.index} className={color}>
        {match[0]}
      </span>,
    );
    at = match.index + match[0].length;
  }
  return [...parts, text.slice(at)];
}
