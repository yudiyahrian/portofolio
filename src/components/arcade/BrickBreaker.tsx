"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ProjectLevel } from "@/data/brickBreaker";
import { animate } from "@/lib/arcade/animate";
import { BALLS, BrickGame, HEIGHT, WIDTH, type BrickEvent } from "@/lib/arcade/bricks";
import { BrickPainter, SCALE } from "@/lib/arcade/bricksDrawing";
import { bringIntoView } from "@/lib/arcade/scroll";
import { about, playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Arrow from "@/components/arcade/Arrow";
import Cabinet from "@/components/arcade/Cabinet";
import Sprite from "@/components/arcade/Sprite";

type View = "start" | "play" | "pause" | "free" | "out";

const DIRECTIONS: Record<string, number> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
const DRAG = 1.3; // the paddle moves a little further than the finger

interface BrickBreakerProps {
  levels: ProjectLevel[];
}

export default function BrickBreaker({ levels }: BrickBreakerProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const game = useRef<BrickGame | null>(null);
  const painter = useRef<BrickPainter | null>(null);
  const stop = useRef(() => {});

  const [view, setView] = useState<View>("start");
  const [level, setLevel] = useState(0);
  const [ballsLeft, setBallsLeft] = useState(BALLS);
  const { plush, year } = levels[level];
  const isLast = level === levels.length - 1;
  const freed = level + (view === "free" ? 1 : 0);

  const draw = useCallback((seconds: number) => {
    if (!game.current) return;
    painter.current?.draw(game.current, seconds);
    knob.current?.style.setProperty("left", `${(game.current.paddle / WIDTH) * 100}%`);
  }, []);

  /** Builds the wall of a level. Nothing moves yet. */
  const build = useCallback(
    (next: number) => {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      game.current = new BrickGame(levels[next]);
      painter.current = new BrickPainter(canvas.current!, levels[next].plush.sprite, calm, () => draw(0));
    },
    [levels, draw],
  );

  useEffect(() => {
    build(0);
    return () => stop.current();
  }, [build]);

  const run = useCallback(() => {
    setView("play");
    stop.current();
    stop.current = animate((seconds) => {
      const now = game.current!;
      now.advance(seconds);
      draw(seconds);
      if (!now.isOver || (now.phase === "free" && painter.current!.isLeaping)) return true;
      setView(now.phase === "free" ? "free" : "out");
      return false;
    });
  }, [draw]);

  const pause = useCallback(() => {
    if (!game.current || game.current.isOver) return;
    stop.current();
    game.current.push = 0;
    setView("pause");
  }, []);

  function start(next: number) {
    build(next);
    const isFinal = next === levels.length - 1;
    game.current!.onEvent = (event: BrickEvent) => {
      const { combo } = game.current!;
      painter.current!.react(event);
      if (event.type === "launch") playSound("blip", { pitch: 1.4 });
      if (event.type === "paddle") playSound("blip", { pitch: about(0.8) });
      if (event.type === "cage") playSound("clash", { pitch: about(0.9) });
      if (event.type === "brick" && event.brick) {
        const { strength, hasBall } = event.brick;
        if (strength > 0) playSound("clash", { pitch: about(1.5) });
        else if (hasBall) playSound("take");
        else playSound("mark", { pitch: Math.min(0.85 + combo * 0.07, 1.9) }); // higher from brick to brick
      }
      if (event.type === "miss" || event.type === "out") {
        playSound(event.type === "miss" ? "miss" : "lose");
        setBallsLeft(game.current!.ballsLeft);
      }
      if (event.type === "free") {
        addCoins(1);
        playSound(isFinal ? "win" : "prize", { after: 0.2 });
        playCoins(1, isFinal ? 1.7 : 1.1);
      }
    };
    playSound("start");
    setLevel(next);
    setBallsLeft(BALLS);
    bringIntoView(machine.current!);
    run();
  }

  // The button of the last card is gone: unless the focus is somewhere else by now, move it to the new one
  useEffect(() => {
    if (view === "start" || view === "play") return;
    const focused = document.activeElement;
    if (focused === document.body || machine.current?.contains(focused)) button.current?.focus({ preventScroll: true });
  }, [view]);

  useEffect(() => {
    if (view !== "play") return;

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !canvas.current) return;
      const { left, width } = canvas.current.getBoundingClientRect();
      game.current?.movePaddle(((event.clientX - left) / width) * WIDTH);
    };
    const down = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || !game.current) return;
      if (event.key === " " && (event.target as Element).closest?.("button, a")) return; // it presses that one
      if (event.code in DIRECTIONS) game.current.push = DIRECTIONS[event.code];
      else if (event.key === "Escape" || event.code === "KeyP") pause();
      else if (event.key === " " || event.key === "ArrowUp") game.current.launch();
      else if (event.key !== "ArrowDown") return;
      event.preventDefault(); // the page shouldn't scroll while you play
    };
    const up = (event: KeyboardEvent) => {
      if (game.current && DIRECTIONS[event.code] === game.current.push) game.current.push = 0;
    };
    const onHide = () => document.hidden && pause();

    window.addEventListener("pointermove", follow);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [view, pause]);

  /** A finger can be anywhere on the machine. It pulls the paddle along, so it doesn't have to cover it. */
  const drag = useRef<{ id: number; from: number; paddle: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent) => {
    if (view !== "play" || !game.current) return;
    game.current.launch();
    if (event.pointerType === "mouse") return;
    drag.current = { id: event.pointerId, from: event.clientX, paddle: game.current.paddle };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (drag.current?.id !== event.pointerId || !game.current) return;
    const { width } = canvas.current!.getBoundingClientRect();
    game.current.movePaddle(drag.current.paddle + ((event.clientX - drag.current.from) / width) * WIDTH * DRAG);
    // At the end of the field, turning back counts at once
    drag.current = { ...drag.current, from: event.clientX, paddle: game.current.paddle };
  };

  const cards = {
    start: { title: "FREE THE PLUSHIE", text: "Each one pays a coin.", action: "START" },
    pause: { title: "PAUSED", text: `${plush.name} is waiting for you.`, action: "GO ON" },
    out: { title: "OUT OF BALLS", text: `${plush.name} is still behind the wall.`, action: "TRY AGAIN" },
    free: { title: `${plush.name.toUpperCase()} IS FREE!`, text: plush.tagline, action: isLast ? "PLAY AGAIN" : "NEXT LEVEL" },
  };
  const card = view === "play" ? null : cards[view];

  return (
    <Cabinet
      color="orange"
      title="BRICK BREAKER"
      hideSign
      className="max-w-[clamp(270px,(100dvh-270px)/1.2+28px,440px)] sm:max-w-[clamp(300px,(100dvh-242px)/1.2+36px,500px)] sm:pointer-coarse:max-w-[clamp(300px,(100dvh-312px)/1.2+36px,500px)] sideways:max-w-none sideways:p-2"
    >
      <div
        ref={machine}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        className={cn(
          "grid grid-cols-1 select-none sideways:grid-cols-[auto_1fr] sideways:grid-rows-[auto_1fr] sideways:gap-x-2",
          view === "play" && "touch-none",
        )}
      >
        <div className="col-start-1 flex items-center justify-between gap-2 h-11 mb-2 sm:mb-3 px-2 sm:px-2.5 bg-[#0b1026] border-3 border-[#1a1c2c] sideways:col-start-2">
          <p className="flex -space-x-1.5 sm:space-x-0.5">
            <span className="sr-only">{`${freed} of ${levels.length} projects are free`}</span>
            {levels.map(({ plush: { id } }, i) => (
              <Sprite key={id} sheet="coin" className={cn("relative", i >= freed && "arcade-shadow")} />
            ))}
          </p>
          <p className="font-pixel text-[10px] text-white whitespace-nowrap">LEVEL {level + 1}</p>
          <p className="flex gap-1 sm:gap-1.5">
            <span className="sr-only">{`${ballsLeft} of ${BALLS} balls left`}</span>
            {Array.from({ length: BALLS }, (_, i) => (
              <span key={i} className={cn("brick-ball", i >= ballsLeft && "brick-ball-lost")} />
            ))}
          </p>
        </div>

        <div className="col-start-1 row-start-2 border-3 border-[#1a1c2c] bg-[#0f1642] sideways:row-span-2 sideways:row-start-1">
          <canvas
            ref={canvas}
            width={WIDTH * SCALE}
            height={HEIGHT * SCALE}
            role="img"
            aria-label={`A wall of bricks with the skills I used for ${plush.name}. The plushie sits in a cage behind it.`}
            className="block w-full sideways:w-auto sideways:h-[calc(100dvh-108px)]"
          />
        </div>

        {card && (
          <div
            className={cn(
              "z-1 col-start-1 row-start-2 m-[3px] flex flex-col items-center p-2 sideways:col-start-2 sideways:m-0 sideways:p-0",
              view === "start" ? "justify-end pb-[13%] sm:pb-[22%]" : "justify-center bg-[#0b1026]/60",
            )}
          >
            <div
              className={cn(
                "flex flex-col items-center gap-3 w-full max-w-72 px-3 text-center",
                "sideways:flex-row sideways:justify-center sideways:gap-5 sideways:max-w-none sideways:h-full sideways:bg-dark-900 sideways:border-3 sideways:border-[#1a1c2c]",
                view !== "start" && "py-3 sm:p-4 bg-dark-900 border-3 border-pixel-yellow sideways:p-2",
              )}
            >
              {view === "free" && <Sprite sheet="plushies" index={plush.sprite} scale={3} />}
              <div className="w-full max-w-60">
                <h2 className="font-pixel text-xs leading-relaxed text-pixel-yellow">{card.title}</h2>
                <p className="mt-1 text-sm text-pretty text-slate-200">{card.text}</p>
                {view === "free" && (
                  <p className="mt-1 text-sm">
                    <Link href={plush.href} className="text-pixel-yellow underline">
                      See the project
                    </Link>{" "}
                    <span className="text-slate-300">from {year}</span>
                  </p>
                )}
                <button
                  ref={button}
                  type="button"
                  onClick={() => (view === "pause" ? run() : start(view === "free" ? (isLast ? 0 : level + 1) : level))}
                  className="mt-3 w-full h-12 border-3 border-[#1a1c2c] bg-red-700 hover:bg-red-600 font-pixel text-xs text-white cursor-pointer touch-manipulation"
                >
                  {card.action}
                </button>
              </div>
            </div>
          </div>
        )}

        <div
          aria-hidden="true"
          className="brick-rail relative hidden pointer-coarse:flex items-center justify-between col-start-1 row-start-3 h-12 mt-2 sm:mt-3 px-3 border-3 border-[#1a1c2c] text-white/50 sideways:row-start-2 sideways:col-start-2 sideways:mt-0 sideways:h-auto"
        >
          <Arrow direction="left" className="h-4" />
          <Arrow direction="right" className="h-4" />
          <span ref={knob} className="brick-knob" />
        </div>

        <p role="status" className="sr-only">
          {view === "play" ? `Level ${level + 1}: ${plush.name}. ${ballsLeft} balls left.` : card && `${card.title}. ${card.text}`}
        </p>
      </div>
    </Cabinet>
  );
}
