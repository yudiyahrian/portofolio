"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { CodePiece } from "@/data/bugSquash";
import { animate } from "@/lib/arcade/animate";
import { COINS, coinsLeft, type Limits } from "@/lib/arcade/coins";
import { bringIntoView } from "@/lib/arcade/scroll";
import { about, playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins } from "@/lib/arcade/store";
import { KEYS, TyperGame, type Outcome, type Way } from "@/lib/arcade/typer";
import { cn } from "@/lib/utils";
import Cabinet from "@/components/arcade/Cabinet";
import CoinMeter from "@/components/arcade/CoinMeter";
import Keyboard from "@/components/arcade/Keyboard";
import Sprite from "@/components/arcade/Sprite";

const WAYS: { id: Way; label: string }[] = [
  { id: "type", label: "Type it" },
  { id: "tap", label: "Tap it" },
];

const REST = 700; // ms after a round in which the button sleeps, because somebody may still be typing
const QUOTES = "'\"`^~";

const count = (amount: number, thing: string) => `${amount} ${thing}${amount === 1 ? "" : "s"}`;

/** What the page shows of a game */
const lookAt = (game: TyperGame) => ({
  line: game.line,
  column: game.column,
  cursor: game.wantedLength,
  wanted: game.wanted,
  time: game.time,
  limits: game.limits,
  isWaiting: game.isWaiting,
  keys: Array.from({ length: KEYS }, (_, key) => game.textOf(key)),
});

interface Result {
  way: Way;
  seconds: number;
  slips: number;
  wordsPerMinute: number;
  coins: number;
  limits: Limits;
}

/** A shortcut of the browser or the system, and not something to type. Some keyboards need Alt for { and [. */
const isShortcut = ({ key, metaKey, ctrlKey, altKey }: KeyboardEvent) =>
  metaKey || (ctrlKey && !altKey) || (altKey && /^[a-z0-9]$/i.test(key));

const TOUCH = "(pointer: coarse)";
function subscribe(onChange: () => void) {
  const query = window.matchMedia(TOUCH);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

interface CodeTyperProps {
  pieces: CodePiece[];
}

export default function CodeTyper({ pieces }: CodeTyperProps) {
  const machine = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const game = useRef<TyperGame | null>(null);
  const stop = useRef(() => {});
  const endedAt = useRef(-REST);
  const quoteWaits = useRef(false);
  const wasPlaying = useRef(false);

  const isTouch = useSyncExternalStore(subscribe, () => window.matchMedia(TOUCH).matches, () => false);
  const [picked, setPicked] = useState<Way | null>(null);
  const way = picked ?? (isTouch ? "tap" : "type");

  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState<ReturnType<typeof lookAt> | null>(null);
  const [pressed, setPressed] = useState<string | number | null>(null);
  const [isWrong, setIsWrong] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const piece = pieces[round % pieces.length];
  // Before the start, the keys show the pieces in the right order
  const preview = useMemo(() => new TyperGame(piece.lines, way, () => 0), [piece, way]);
  const screen = playing ?? lookAt(preview);

  useEffect(() => () => stop.current(), []);

  // The start button was gone during the round: unless the focus is somewhere else by now, put it back there
  useEffect(() => {
    const focused = document.activeElement;
    if (!playing && wasPlaying.current && (focused === document.body || machine.current?.contains(focused))) {
      button.current?.focus({ preventScroll: true });
    }
    wasPlaying.current = !!playing;
  }, [playing]);

  const isResting = () => performance.now() - endedAt.current < REST;

  function start() {
    if (isResting()) return;
    const next = result ? round + 1 : round; // other code
    const typer = new TyperGame(pieces[next % pieces.length].lines, way);
    game.current = typer;
    quoteWaits.current = false;
    playSound("start");
    setRound(next);
    setPlaying(lookAt(typer));
    setResult(null);
    setIsWrong(false);
    setMessage(null);

    bringIntoView(machine.current!);
    // The button is about to go
    if (way === "type") machine.current!.focus({ preventScroll: true });
    else requestAnimationFrame(() => machine.current?.querySelector<HTMLElement>("[data-key]")?.focus({ preventScroll: true }));

    let shown = typer.version;
    let tenths = 0;
    let coins = COINS;
    stop.current();
    stop.current = animate((elapsed) => {
      typer.advance(elapsed);
      const left = coinsLeft(typer.time, typer.limits);
      if (left < coins) playSound("fall");
      coins = left;
      if (typer.isOver) finish(typer);
      else if (typer.version !== shown || Math.floor(typer.time * 10) !== tenths) {
        shown = typer.version;
        tenths = Math.floor(typer.time * 10);
        setPlaying(lookAt(typer));
      }
      return !typer.isOver;
    });
  }

  function finish(typer: TyperGame) {
    const coins = coinsLeft(typer.time, typer.limits);
    addCoins(coins);
    endedAt.current = performance.now();
    game.current = null;
    setPlaying(null);
    setPressed(null);
    setResult({
      way: typer.way,
      seconds: Math.ceil(typer.time),
      slips: typer.slips,
      wordsPerMinute: Math.round((typer.characters / 5) * (60 / typer.time)),
      coins,
      limits: typer.limits,
    });
    playSound("win", { after: 0.15 });
    playCoins(coins, 1.65);
  }

  function leave() {
    stop.current();
    game.current = null;
    setPlaying(null);
    setPressed(null);
    setMessage("Stopped");
  }

  function react(outcome: Outcome, key: string | number) {
    if (!outcome) return;
    setPressed(key);
    setIsWrong(outcome === "wrong");
    if (outcome === "wrong") {
      playSound("no");
      setMessage(typeof key === "string" ? `That was ${key.trim() || "a space"}` : "Look again");
    } else {
      setMessage(null);
      if (outcome === "right") playSound("motor", { pitch: about(1.9) });
      if (outcome === "line") playSound("mark");
    }
  }

  const type = (character: string) => react(game.current?.type(character) ?? null, character);

  /** On the drawn keyboard, nobody has to hold Shift: of its two characters, a key types the one that comes next. */
  function press(pair: string) {
    const wanted = game.current?.wanted;
    type(wanted && pair.includes(wanted) ? wanted : pair[0]);
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typer = game.current;
      if (!typer) return;
      if (event.key === "Escape") return leave();
      if (typer.way !== "type" || isShortcut(event)) return;

      let key = event.key;
      if (quoteWaits.current && key.length === 2 && QUOTES.includes(key[0])) key = key[1];
      const isCharacter = key.length === 1 || key === "Dead";
      if (isCharacter || key === "Tab" || key === "Enter") event.preventDefault(); // the space bar would scroll, for example
      if (!isCharacter || event.repeat) return;

      // On some keyboards a quote waits for the next key and changes it: ' and a are á. Here it counts at once.
      if (key === "Dead") {
        quoteWaits.current = true;
        key = QUOTES.includes(typer.wanted!) ? typer.wanted! : "'";
      } else if (quoteWaits.current) {
        quoteWaits.current = false;
        key = key.normalize("NFD")[0];
        if (key === " " || QUOTES.includes(key)) return; // this one only sets the quote free
      }
      type(key);
      if (event.getModifierState("CapsLock") && key !== game.current?.wanted) setMessage((now) => now && "Caps Lock is on");
    };
    const letGo = (event: Event) => {
      setPressed(null);
      // In some browsers, a button that has the focus is pressed when the space bar comes up
      if (game.current?.way === "type" && event instanceof KeyboardEvent) event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", letGo);
    window.addEventListener("pointerup", letGo);
    window.addEventListener("pointercancel", letGo);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", letGo);
      window.removeEventListener("pointerup", letGo);
      window.removeEventListener("pointercancel", letGo);
    };
  });

  const missing = result ? COINS - result.coins : 0;
  const hint =
    way === "tap" ? "Tap the pieces in the right order" : screen.time === 0 && "The clock starts with your first key";

  return (
    <Cabinet color="beige" title="CODE TYPER" hideSign className="sm:max-w-[560px] sideways:max-w-none sideways:p-2">
      <div
        ref={machine}
        tabIndex={-1}
        className="typer-machine sideways:grid sideways:grid-cols-[1fr_250px] sideways:grid-rows-[auto_1fr] sideways:gap-x-2"
      >
        <CoinMeter
          used={result?.seconds ?? screen.time}
          limits={result?.limits ?? screen.limits}
          name={(left) => `${left} sec`}
          className="mb-2 sm:mb-3 sideways:col-start-2"
        />

        <div className="typer-screen font-mono border-3 border-[#1a1c2c] sideways:row-span-2 sideways:row-start-1">
          <div className="flex items-center justify-between gap-3 h-7 px-2 sm:px-3 bg-[#2b1d0b] text-xs text-[#ffc870]">
            <p>{piece.file}</p>
            <p>{piece.project.name}</p>
          </div>

          {result ? (
            <div className="typer-lines flex flex-col items-center justify-center gap-2 px-2 text-center text-pretty font-body text-sm text-[#ffdca6]">
              <h2 className="font-pixel leading-relaxed text-[#ffb454]">{count(result.seconds, "SECOND").toUpperCase()}</h2>
              <p className="flex items-center gap-2 font-pixel text-xs text-pixel-yellow">
                <Sprite sheet="coin" />+{result.coins}
              </p>
              <p>
                {result.way === "type" && `${count(result.wordsPerMinute, "word")} per minute, `}
                {result.slips ? count(result.slips, "mistake") : result.way === "type" ? "no mistakes" : "No mistakes"}.
                {missing > 0 && ` With ${result.limits[missing - 1]} seconds, you get ${count(result.coins + 1, "coin")}.`}
              </p>
              <p>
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
          ) : (
            <div aria-hidden={way === "type"} className="typer-lines typer-code flex flex-col justify-center px-2 sm:px-3">
              {piece.lines.map((text, line) => {
                const done = line < screen.line ? text.length : line > screen.line ? 0 : screen.column;
                const under = line === screen.line ? done + screen.cursor : done;
                return (
                  <p key={line}>
                    <span className="typer-done">{text.slice(0, done)}</span>
                    {under > done && (
                      <span
                        className={cn(
                          "typer-cursor",
                          playing && screen.time === 0 && "typer-cursor-waiting",
                          isWrong && "typer-cursor-wrong",
                        )}
                      >
                        {text.slice(done, under)}
                      </span>
                    )}
                    {text.slice(under)}
                  </p>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 h-7 px-2 sm:px-3 bg-[#2b1d0b] text-xs text-[#ffc870]">
            <p>{result ? `Next: ${pieces[(round + 1) % pieces.length].project.name}` : (message ?? hint)}</p>
            {playing && way === "type" && <p>Esc stops</p>}
          </div>
          <p role="status" className="sr-only">
            {playing
              ? `Line ${screen.line + 1}: ${piece.lines[screen.line]}`
              : result && `${count(result.seconds, "second")}. Plus ${count(result.coins, "coin")}.`}
          </p>
        </div>

        <div className="relative mt-2 sm:mt-3 sideways:mt-0 sideways:col-start-2">
          {way === "type" ? (
            <Keyboard
              next={playing ? screen.wanted : undefined}
              pressed={typeof pressed === "string" ? pressed : null}
              isWrong={isWrong}
              onPress={press}
            />
          ) : (
            <div role="group" aria-label="The pieces" className="typer-pieces">
              {screen.keys.map((text, key) => (
                <button
                  key={key}
                  type="button"
                  data-key={key}
                  disabled={!playing}
                  aria-disabled={!text || screen.isWaiting}
                  onClick={() => react(game.current?.tap(key) ?? null, key)}
                  className={cn(
                    "typer-key",
                    pressed === key && isWrong && "typer-key-wrong",
                    screen.isWaiting && "typer-key-asleep",
                  )}
                >
                  {text}
                </button>
              ))}
            </div>
          )}

          {!playing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#d8c59b]/70">
              <fieldset className="grid grid-cols-2 w-48 border-3 border-[#1a1c2c] bg-[#33261a] max-md:pointer-coarse:hidden sideways:hidden">
                <legend className="sr-only">How do you want to play?</legend>
                {WAYS.map(({ id, label }) => (
                  <label key={id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="way"
                      className="peer sr-only"
                      checked={way === id}
                      onChange={() => {
                        playSound("blip");
                        setPicked(id);
                        setMessage(null);
                      }}
                    />
                    <span
                      className={cn(
                        "flex items-center justify-center min-h-11 text-sm peer-focus-visible:outline-3 peer-focus-visible:outline-white",
                        way === id ? "bg-[#ffb454] text-[#1a1c2c] font-bold" : "text-[#f6ebcf] hover:text-white",
                      )}
                    >
                      {label}
                    </span>
                  </label>
                ))}
              </fieldset>
              <button
                ref={button}
                type="button"
                onClick={start}
                className="w-48 h-14 border-3 border-[#1a1c2c] bg-red-700 hover:bg-red-600 font-pixel text-sm text-white cursor-pointer touch-manipulation"
              >
                {result ? "PLAY AGAIN" : "START"}
              </button>
            </div>
          )}
        </div>
      </div>
    </Cabinet>
  );
}
