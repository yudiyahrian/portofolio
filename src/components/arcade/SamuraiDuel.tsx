"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Duel, FULL_HEALTH, HEIGHT, WIDTH, WINS_NEEDED, type Phase, type Side } from "@/lib/arcade/duel";
import { DuelPainter } from "@/lib/arcade/duelDrawing";
import { rewardFor, type Opponent } from "@/lib/arcade/opponents";
import { playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Arrow from "@/components/arcade/Arrow";
import Cabinet from "@/components/arcade/Cabinet";
import OpponentPicker from "@/components/arcade/OpponentPicker";

type Action = "left" | "right" | "jump" | "attack";
type Hold = (side: Side, action: Action, down: boolean) => void;

/** Red plays on the left of the keyboard and blue on the right, like in my first version. */
const KEYS: Record<string, [Side, Action]> = {
  KeyA: [0, "left"],
  KeyD: [0, "right"],
  KeyW: [0, "jump"],
  Space: [0, "attack"],
  ArrowLeft: [1, "left"],
  ArrowRight: [1, "right"],
  ArrowUp: [1, "jump"],
  ArrowDown: [1, "attack"],
};

const UNDER_HEADER = 80; // the scroll-padding-top of the site

/** The part of the game that is shown around the canvas */
interface Screen {
  phase: Phase;
  banner: string;
  news: string; // for screen readers
  seconds: number;
  health: number[];
  wins: number[];
}

function readScreen(duel: Duel, names: string[]): Screen {
  const { phase, round, last } = duel;
  const opening = phase === "fight" && duel.timer < 45;
  const winner = last && last.winner !== null ? `${names[last.winner]} won the round` : "Nobody won the round";
  return {
    phase,
    banner: phase === "ready" ? `ROUND ${round}` : opening ? "FIGHT!" : phase === "after" ? (last?.knockout ? "K.O." : "TIME UP") : "",
    news: phase === "ready" ? `Round ${round}` : phase === "after" ? winner : "",
    seconds: duel.secondsLeft,
    health: duel.fighters.map((f) => f.health),
    wins: duel.fighters.map((f) => f.wins),
  };
}

const namesFor = (opponent: Opponent) => (opponent === "friend" ? ["Player 1", "Player 2"] : ["You", "Computer"]);

function resultOf(champion: Side, opponent: Opponent): string {
  if (opponent === "friend") return `Player ${champion + 1} wins!`;
  if (champion === 1) return "The computer wins this one";
  const coins = rewardFor(opponent);
  return `You win! +${coins} ${coins === 1 ? "coin" : "coins"}`;
}

export default function SamuraiDuel() {
  const machine = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const game = useRef<Duel | null>(null);
  const against = useRef<Opponent>("easy"); // who this match is played against
  const held = useRef<string[]>([]);
  const fought = useRef(false);

  const [opponent, setOpponent] = useState<Opponent>("easy");
  const [screen, setScreen] = useState<Screen>(() => readScreen(new Duel(), []));
  const [result, setResult] = useState("");
  const [pressed, setPressed] = useState<string[]>([]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const duel = new Duel();
    game.current = duel;
    duel.onSound = (sound, side) => {
      // Blue sounds lower than red, and no two swings are exactly the same
      const pitch = side === undefined ? 1 : (side === 0 ? 1.04 : 0.9) * (0.97 + Math.random() * 0.06);
      playSound(sound, { pitch });
    };
    const painter = new DuelPainter(ctx, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let previous = 0;
    let shown = "";

    const tick = (now: number) => {
      const before = duel.phase;
      duel.advance(previous ? (now - previous) / 1000 : 0);
      previous = now;
      painter.draw(duel);

      if (before === "after" && duel.phase === "menu" && duel.champion !== null) {
        setResult(resultOf(duel.champion, against.current));
        playSound(duel.champion === 1 && against.current !== "friend" ? "lose" : "win");
        if (duel.champion === 0) {
          addCoins(rewardFor(against.current));
          playCoins(rewardFor(against.current), 1.55);
        }
      }
      const next = readScreen(duel, namesFor(against.current));
      if (JSON.stringify(next) !== shown) {
        shown = JSON.stringify(next);
        setScreen(next);
      }
      frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  /** Every button and key ends up here. When left and right are both down, the last one counts. */
  const hold: Hold = useCallback((side, action, down) => {
    const name = `${side} ${action}`;
    const others = held.current.filter((other) => other !== name);
    held.current = down ? [...others, name] : others;
    setPressed(held.current);

    const way = held.current.findLast((other) => other === `${side} left` || other === `${side} right`);
    game.current?.steer(side, !way ? 0 : way.endsWith("left") ? -1 : 1);
    if (down && (action === "jump" || action === "attack")) game.current?.press(side, action);
  }, []);

  useEffect(() => {
    const find = (event: KeyboardEvent): [Side, Action] | undefined => {
      const key = KEYS[event.code] ?? KEYS[`Key${event.key?.toUpperCase()}`];
      return key && against.current !== "friend" ? [0, key[1]] : key;
    };
    const down = (event: KeyboardEvent) => {
      const duel = game.current;
      if (!duel || duel.phase === "menu" || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Escape") duel.quit();
      const key = find(event);
      if (!key) return;
      event.preventDefault(); // the page shouldn't scroll while you fight
      if (!event.repeat) hold(...key, true);
    };
    const up = (event: KeyboardEvent) => {
      const key = find(event);
      if (!key || !held.current.includes(key.join(" "))) return;
      event.preventDefault();
      hold(...key, false);
    };
    const letGo = () => {
      held.current = [];
      setPressed([]);
      game.current?.steer(0, 0);
      game.current?.steer(1, 0);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", letGo);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", letGo);
    };
  }, [hold]);

  const menu = screen.phase === "menu";

  // The start button was gone during the fight: give the keyboard its place back
  useEffect(() => {
    if (menu && fought.current && document.activeElement === document.body) startButton.current?.focus({ preventScroll: true });
  }, [menu]);

  function start() {
    const duel = game.current;
    if (!duel || (duel.last && duel.timer < 30)) return; // still hitting the attack key
    against.current = opponent;
    setResult("");
    fought.current = true;
    duel.start(opponent === "friend" ? null : opponent);

    // On a low screen, the buttons under the game may not be in view yet
    const { top, bottom } = machine.current!.getBoundingClientRect();
    if (top < UNDER_HEADER || bottom > window.innerHeight) machine.current!.scrollIntoView();
  }

  const names = namesFor(opponent);
  const two = opponent === "friend";

  return (
    <Cabinet
      color="purple"
      title="SAMURAI DUEL"
      hideSign
      className="sm:max-w-[clamp(356px,(100dvh-254px)*1.7778+36px,676px)] sideways:max-w-none sideways:p-2"
    >
      <div ref={machine} className="sideways:grid sideways:grid-cols-[1fr_auto_1fr] sideways:gap-2">
        <div
          className={cn(
            "@container relative bg-[#3a2263] border-3 border-[#1a1c2c] overflow-hidden",
            "sideways:col-start-2 sideways:row-start-1 sideways:w-[min((100dvh-97px)*1.7778,100vw-254px)]",
          )}
        >
          <canvas
            ref={canvas}
            width={WIDTH}
            height={HEIGHT}
            role="img"
            aria-label="Two samurai facing each other at sunset, one in red and one in blue"
            className="block w-full image-rendering-pixel"
          />

          {menu ? (
            <div className="duel-hud absolute inset-x-0 top-0 p-[1em] text-center">
              <p className="duel-text font-pixel text-[1.2em] leading-relaxed text-[#ffd166] mb-[0.6em] uppercase">
                {result || "Choose your opponent"}
              </p>
              <div className="grid grid-cols-[1fr_auto] gap-2 max-w-md mx-auto">
                <OpponentPicker value={opponent} onChange={setOpponent} keyboardForTwo />
                <button
                  ref={startButton}
                  type="button"
                  onClick={start}
                  className="font-pixel text-[max(10px,0.75em)] px-[1.5em] border-3 border-[#1a1c2c] bg-green-700 hover:bg-green-600 text-white cursor-pointer"
                >
                  {result ? "REMATCH" : "START"}
                </button>
              </div>
            </div>
          ) : (
            <div className="duel-hud absolute inset-x-0 top-0 p-[0.7em] flex items-start">
              <Health name={names[0]} health={screen.health[0]} wins={screen.wins[0]} />
              <p className="w-[4em] h-[2.8em] shrink-0 flex items-center justify-center bg-[#1a1c2c] border-2 @md:border-3 border-white font-pixel text-white">
                <span className="sr-only">Seconds left: </span>
                {screen.seconds}
              </p>
              <Health name={names[1]} health={screen.health[1]} wins={screen.wins[1]} right />
            </div>
          )}

          {screen.banner && (
            <p
              key={screen.banner}
              aria-hidden="true"
              className="duel-text duel-banner absolute inset-x-0 top-[36%] text-center font-pixel leading-none text-white"
            >
              {screen.banner}
            </p>
          )}
          <p role="status" className="sr-only">
            {menu ? result : screen.news}
          </p>
        </div>

        <div className={cn("mt-2 sm:mt-3 grid gap-4 sideways:contents", two && "grid-cols-2")}>
          <Pad side={0} keys={["A", "D", "W", two ? "SPACE" : "SPACE BAR"]} ready={!menu} pressed={pressed} hold={hold} />
          {two && <Pad side={1} keys={["←", "→", "↑", "↓"]} ready={!menu} pressed={pressed} hold={hold} />}
        </div>
      </div>
    </Cabinet>
  );
}

interface HealthProps {
  name: string;
  health: number;
  wins: number;
  right?: boolean;
}

function Health({ name, health, wins, right = false }: HealthProps) {
  return (
    <div className="flex-1 min-w-0 pt-[0.35em]">
      <div
        className={cn(
          "h-[1.5em] flex bg-red-600 border-2 @md:border-3 border-white",
          right ? "border-l-0" : "border-r-0 justify-end",
        )}
      >
        <div className="bg-[#818cf8] transition-[width] duration-300" style={{ width: `${(health / FULL_HEALTH) * 100}%` }} />
      </div>
      <div className={cn("flex items-center gap-[0.5em] mt-[0.4em] px-0.5", right && "flex-row-reverse")}>
        <span className={cn("duel-text font-pixel text-[max(10px,0.75em)] uppercase", right ? "text-[#a5b4fc]" : "text-[#ff9d8f]")}>
          {name}
        </span>
        <span className="sr-only">{`${health} percent health, ${wins} of ${WINS_NEEDED} rounds won`}</span>
        {Array.from({ length: WINS_NEEDED }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn("size-[max(10px,0.75em)] border-2 border-[#1a1c2c]", i < wins ? "bg-pixel-yellow" : "bg-[#5b3a86]")}
          />
        ))}
      </div>
    </div>
  );
}

interface PadProps {
  side: Side;
  /** What to press on a keyboard: left, right, jump, attack */
  keys: [string, string, string, string];
  ready: boolean;
  pressed: string[];
  hold: Hold;
}

function Pad({ side, keys, ready, pressed, hold }: PadProps) {
  /** One thumb can slide from left to right without letting go */
  const slide = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const way = event.clientX < box.left + box.width / 2 ? "left" : "right";
    if (pressed.includes(`${side} ${way}`)) return;
    hold(side, way === "left" ? "right" : "left", false);
    hold(side, way, true);
  };
  /** A click without a pointer comes from a keyboard or a screen reader: press the button for a moment */
  const tap = (event: React.MouseEvent, action: Action) => {
    if (event.detail !== 0) return;
    hold(side, action, true);
    setTimeout(() => hold(side, action, false), 150);
  };

  const button = (action: Action, label: string, key: string, look: string, children: React.ReactNode) => (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!ready}
      onClick={(event) => tap(event, action)}
      {...((action === "jump" || action === "attack") && {
        onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          hold(side, action, true);
        },
        onLostPointerCapture: () => hold(side, action, false),
      })}
      className={cn(
        "h-16 sm:h-14 border-3 border-[#1a1c2c] text-white cursor-pointer touch-none select-none",
        "flex flex-col items-center justify-center gap-1.5 font-pixel text-[10px]",
        look,
        !ready ? "bg-slate-600" : pressed.includes(`${side} ${action}`) && "bg-[#1c0f3d]",
      )}
    >
      {children}
      <span aria-hidden="true" className="pointer-coarse:hidden font-mono text-xs leading-none">
        {key}
      </span>
    </button>
  );

  return (
    <div className="flex justify-between gap-2 sideways:contents" onContextMenu={(event) => event.preventDefault()}>
      <div
        className="grid grid-cols-2 gap-1 flex-[2] sm:max-w-44 touch-none sideways:col-start-1 sideways:row-start-1 sideways:self-end sideways:max-w-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          slide(event);
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && slide(event)}
        onLostPointerCapture={() => {
          hold(side, "left", false);
          hold(side, "right", false);
        }}
      >
        {button("left", "Move left", keys[0], "bg-[#4c1d95] sideways:h-36", <Arrow direction="left" className="h-4" />)}
        {button("right", "Move right", keys[1], "bg-[#4c1d95] sideways:h-36", <Arrow direction="right" className="h-4" />)}
      </div>
      <div className="grid grid-cols-[2fr_3fr] gap-1 flex-[3] sm:max-w-60 sideways:col-start-3 sideways:row-start-1 sideways:self-end sideways:max-w-none sideways:grid-cols-1">
        {button("jump", "Jump", keys[2], "bg-blue-700 sideways:h-14", "JUMP")}
        {button("attack", "Attack", keys[3], "bg-red-700 sideways:h-21", "ATTACK")}
      </div>
    </div>
  );
}
