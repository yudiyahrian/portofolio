"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Plush } from "@/data/arcade";
import { ClawGame, HEIGHT, WIDTH, type Phase } from "@/lib/arcade/claw";
import { drawBackdrop, drawScene } from "@/lib/arcade/clawDrawing";
import { playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins, collect, readSave, spendCoin, useArcadeSave } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Arrow from "@/components/arcade/Arrow";
import Cabinet from "@/components/arcade/Cabinet";
import Sprite from "@/components/arcade/Sprite";

interface ClawMachineProps {
  plushies: Plush[];
}

export default function ClawMachine({ plushies }: ClawMachineProps) {
  const { coins } = useArcadeSave();
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<ClawGame | null>(null);
  const wake = useRef<() => void>(() => {});

  const [phase, setPhase] = useState<Phase>("idle");
  const [target, setTarget] = useState<string | null>(null);
  const [spot, setSpot] = useState(""); // what a screen reader hears once the claw stops
  const [prizes, setPrizes] = useState<Plush[]>([]);
  const [empty, setEmpty] = useState(false);
  const [message, setMessage] = useState("Press start to play");

  const nameOf = useCallback((id?: string) => plushies.find((p) => p.id === id)?.name ?? null, [plushies]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;

    // Only what you haven't won yet is still inside
    const owned = readSave().plushies;
    const inside = plushies.filter((p) => !owned.includes(p.id)).map((p) => p.id);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const game = new ClawGame(inside, !calm);
    machine.current = game;
    // The motor hums lower as the claw goes down
    game.onSound = (sound) => playSound(sound, { pitch: sound === "motor" ? 1.5 - game.y / 140 : 1 });
    setEmpty(inside.length === 0);

    const sprites = new Map(plushies.map((p) => [p.id, p.sprite]));
    const backdrop = drawBackdrop();
    const sheet = new window.Image();
    let frame = 0;
    let previous = 0;
    let shown: Phase = "idle";

    const finish = () => {
      const won = plushies.filter((p) => game.won.includes(p.id));
      won.forEach((p) => collect("plushies", p.id));
      setPrizes(won);
      setEmpty(game.plushies.length === 0);
      playSound(!won.length ? "miss" : game.plushies.length ? "prize" : "win");
      if (game.plushies.length === 0) setMessage("You emptied the machine!");
      else if (won.length > 1) setMessage(`${won.length} at once!`);
      else setMessage(won.length ? `You got ${won[0].name}!` : "It got away. Try again!");
    };

    const tick = (now: number) => {
      game.advance(previous ? (now - previous) / 1000 : 0);
      previous = now;
      drawScene(ctx, backdrop, sheet, sprites, game);

      const below = game.phase === "aim" ? nameOf(game.target?.id) : nameOf(game.held?.id);
      setTarget(below);
      if (game.phase === "aim" && game.steady && game.input === 0) setSpot(below ?? "nothing");
      if (game.phase !== shown) {
        if (game.phase === "idle") finish();
        shown = game.phase;
        setPhase(shown);
      }
      if (game.asleep) {
        frame = 0;
        previous = 0;
      } else {
        frame = requestAnimationFrame(tick);
      }
    };
    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    sheet.onload = () => wake.current();
    sheet.src = "/images/arcade/plushies.png";
    return () => cancelAnimationFrame(frame);
  }, [plushies, nameOf]);

  const steer = useCallback((direction: number) => {
    if (machine.current) machine.current.input = direction;
  }, []);

  const press = useCallback(() => {
    const game = machine.current;
    if (!game) return;
    if (game.phase === "aim") {
      game.drop();
    } else if (game.phase === "idle") {
      if (game.plushies.length === 0) {
        playSound("start");
        game.fill(plushies.map((p) => p.id));
        setPrizes([]);
        setEmpty(false);
        setMessage("Full again. Press start to play");
      } else if (spendCoin()) {
        playSound("coin");
        setPrizes([]);
        setSpot("");
        game.start();
      } else {
        addCoins(3);
        playCoins(3);
        setMessage("Someone left 3 coins in the coin return!");
      }
    }
    wake.current();
  }, [plushies]);

  useEffect(() => {
    const directions: Record<string, number> = { arrowleft: -1, arrowright: 1, a: -1, d: 1 };
    const down = (event: KeyboardEvent) => {
      const game = machine.current;
      if (!game || game.phase === "idle" || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const onButton = (event.target as Element).closest?.("button, a"); // space already presses those
      if (key in directions) steer(directions[key]);
      else if (key !== "arrowdown" && (key !== " " || onButton)) return;
      else if (game.phase === "aim" && !event.repeat) press();
      event.preventDefault(); // the page shouldn't scroll while you play
    };
    const up = (event: KeyboardEvent) => {
      if (directions[event.key.toLowerCase()] === machine.current?.input) steer(0);
    };
    const stop = () => steer(0);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
    };
  }, [press, steer]);

  const aiming = phase === "aim";
  const idle = phase === "idle";
  const display = idle ? message : aiming ? (target ?? "Move the claw") : target ? `${target}...` : "Good luck!";
  const action = aiming ? "DROP" : !idle ? "WAIT" : empty ? "REFILL" : coins > 0 ? "START" : "FIND COINS";

  const arrow = (way: -1 | 1) => (
    <button
      type="button"
      aria-label={way < 0 ? "Move left" : "Move right"}
      aria-disabled={!aiming}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        steer(way);
      }}
      onPointerUp={() => steer(0)}
      onPointerCancel={() => steer(0)}
      onLostPointerCapture={() => steer(0)}
      onContextMenu={(event) => event.preventDefault()}
      onClick={(event) => {
        if (event.detail === 0) machine.current?.tap(way); // pressed with a keyboard
      }}
      className={cn(
        "w-16 h-12 sm:w-20 border-3 border-[#1a1c2c] touch-none select-none cursor-pointer text-white",
        aiming ? "bg-blue-600 active:bg-blue-800" : "bg-slate-600",
      )}
    >
      <Arrow direction={way < 0 ? "left" : "right"} className="h-6" />
    </button>
  );

  return (
    <Cabinet color="yellow" title="CLAW MACHINE" className="max-w-[356px] sm:max-w-[clamp(356px,(100dvh-290px)*1.2424+36px,528px)]">
      <div className="relative bg-[#1b2559] border-3 border-[#1a1c2c]">
        <canvas
          ref={canvas}
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label="A claw hanging over a pile of plushies, with a prize chute on the left"
          className="block w-full image-rendering-pixel"
        />
        {idle && prizes.length > 0 && (
          <div className="filter-result-enter absolute inset-0 flex items-center justify-center p-3">
            <div className="w-full max-w-xs bg-dark-900 border-3 border-pixel-yellow p-4 text-center">
              {prizes.map((prize) => (
                <div key={prize.id} className="flex items-center gap-4 text-left not-first:mt-4">
                  <Sprite sheet="plushies" index={prize.sprite} scale={prizes.length > 1 ? 3 : 4} />
                  <div>
                    <h2 className="font-pixel text-xs leading-relaxed">{prize.name}</h2>
                    {prizes.length === 1 && <p className="text-sm text-slate-300 mt-1">{prize.tagline}</p>}
                    <Link href={prize.href} className="inline-block mt-2 text-sm text-pixel-yellow underline">
                      See the project
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-2 sm:mt-3 bg-[#0b1026] border-3 border-[#1a1c2c] h-9 flex items-center justify-center px-2 text-center font-pixel text-[10px] leading-relaxed text-green-400">
        <p aria-hidden={aiming}>{display}</p>
        <p role="status" className="sr-only">
          {idle ? message : aiming ? (spot && `The claw is above ${spot}`) : "The claw is going down"}
        </p>
      </div>

      <div className="mt-2 sm:mt-3 flex items-stretch gap-2">
        {arrow(-1)}
        <button
          type="button"
          onClick={press}
          aria-disabled={!idle && !aiming}
          className={cn(
            "flex-1 font-pixel text-xs border-3 border-[#1a1c2c] text-white touch-manipulation cursor-pointer",
            aiming ? "bg-red-700 hover:bg-red-600" : idle ? "bg-green-700 hover:bg-green-600" : "bg-slate-600",
          )}
        >
          {action}
          {action === "START" && <span className="block font-mono text-xs mt-1">1 coin</span>}
        </button>
        {arrow(1)}
      </div>
    </Cabinet>
  );
}
