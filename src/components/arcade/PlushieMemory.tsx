"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Plush } from "@/data/arcade";
import { COINS, coinsLeft } from "@/lib/arcade/coins";
import { LIMITS, PAIRS, PER_ROW, close, isOver, newRound, openCapsule, type MemoryRound } from "@/lib/arcade/memory";
import { bringIntoView } from "@/lib/arcade/scroll";
import { about, playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Cabinet from "@/components/arcade/Cabinet";
import CoinMeter from "@/components/arcade/CoinMeter";

const LOOK = 1100; // ms that two capsules stay open when they don't belong together
const ENJOY = 1000; // ms between the last pair and the score

const CAPSULES = Array.from({ length: PAIRS * 2 }, (_, place) => place);
const WAYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PER_ROW, ArrowDown: PER_ROW };

const count = (amount: number, thing: string) => `${amount} ${thing}${amount === 1 ? "" : "s"}`;

interface PlushieMemoryProps {
  plushies: Plush[];
}

export default function PlushieMemory({ plushies }: PlushieMemoryProps) {
  const machine = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const [round, setRound] = useState<MemoryRound | null>(null);
  const [showsScore, setShowsScore] = useState(false);

  const plushOf = (id: string) => plushies.find((plush) => plush.id === id)!;
  const [first, second] = (round?.open ?? []).map((place) => plushOf(round!.capsules[place]));
  const last = round?.found.length && !first ? plushOf(round.found.at(-1)!) : null;
  const won = round ? coinsLeft(round.tries, LIMITS) : COINS;

  // Two that don't belong together close by themselves
  useEffect(() => {
    if (round?.open.length !== 2) return;
    const timer = setTimeout(() => {
      playSound("blip", { pitch: 0.5 });
      setRound(close(round));
    }, LOOK);
    return () => clearTimeout(timer);
  }, [round]);

  useEffect(() => {
    if (!round || !isOver(round)) return;
    const timer = setTimeout(() => setShowsScore(true), ENJOY);
    return () => clearTimeout(timer);
  }, [round]);

  // The capsule that had the focus is gone: unless it's somewhere else by now, move it to the button
  useEffect(() => {
    if (showsScore && document.activeElement?.contains(button.current)) button.current?.focus({ preventScroll: true });
  }, [showsScore]);

  const focusOn = (place: number) =>
    machine.current?.querySelector<HTMLElement>(`[data-place="${place}"]`)?.focus({ preventScroll: true });

  function start() {
    playSound("start");
    setShowsScore(false);
    setRound(newRound(plushies.map(({ id }) => id), round?.found));
    bringIntoView(machine.current!);
    requestAnimationFrame(() => focusOn(0));
  }

  function open(place: number) {
    if (!round) return start();
    const next = openCapsule(round, place);
    if (next === round) return;
    setRound(next);
    playSound("jump", { pitch: about(1.7) });

    const coins = coinsLeft(next.tries, LIMITS);
    if (coins < coinsLeft(round.tries, LIMITS)) playSound("fall", { after: 0.2 });
    if (next.found.length === round.found.length) return;
    if (!isOver(next)) return playSound("claim", { after: 0.15 });
    addCoins(coins);
    playSound("win", { after: 0.3 });
    playCoins(coins, 1.8);
  }

  function move(event: React.KeyboardEvent) {
    const place = Number((event.target as HTMLElement).dataset.place);
    const next = place + WAYS[event.key];
    if (!(next >= 0 && next < CAPSULES.length)) return;
    if (Math.abs(WAYS[event.key]) === 1 && Math.floor(next / PER_ROW) !== Math.floor(place / PER_ROW)) return;
    event.preventDefault();
    focusOn(next);
  }

  return (
    <Cabinet
      color="pink"
      title="PLUSHIE MEMORY"
      hideSign
      className="sm:max-w-[clamp(356px,100dvh-300px,530px)] sideways:max-w-none sideways:p-2"
    >
      <div
        ref={machine}
        className={cn(
          "sideways:grid sideways:grid-rows-[auto_1fr] sideways:gap-x-2",
          showsScore ? "sideways:grid-cols-[1fr_210px]" : "sideways:grid-cols-[auto_1fr]",
        )}
      >
        <CoinMeter
          used={round?.tries ?? 0}
          limits={LIMITS}
          name={(left) => count(left, "try").replace("trys", "tries")}
          inBlocks
          className="mb-2 sm:mb-3 sideways:col-start-2"
        />

        {showsScore && round ? (
          <div className="capsule-size flex flex-col justify-center p-2 sm:p-4 sideways:p-2 bg-[#2b1038] border-3 border-[#1a1c2c] sideways:row-span-2 sideways:row-start-1">
            <h2 className="[@media(max-height:355px)]:sr-only font-pixel text-xs sm:text-sm leading-relaxed text-center text-[#fbcfe8]">
              YOU FOUND ALL {PAIRS}
            </h2>
            <ul className="grid grid-cols-4 gap-x-1.5 gap-y-3 sm:gap-y-6 sideways:gap-y-3 mt-3 sm:mt-6 sideways:mt-3 [@media(max-height:355px)]:mt-0">
              {round.found.map(plushOf).map((plush) => (
                <li key={plush.id}>
                  <Link
                    href={plush.href}
                    className="group flex flex-col items-center gap-1.5 text-center text-xs sm:text-sm sideways:text-xs leading-tight text-white"
                  >
                    <span
                      className="capsule-plush transition-transform duration-100 group-hover:-translate-y-1"
                      style={{ "--sprite": plush.sprite } as React.CSSProperties}
                    />
                    <span className="underline decoration-[#c084a8] underline-offset-2 group-hover:decoration-white">
                      {plush.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="relative sideways:row-span-2 sideways:row-start-1">
            <div role="group" aria-label="Capsules" onKeyDown={move} className="capsule-board capsule-size border-3 border-[#1a1c2c]">
              {CAPSULES.map((place) => {
                const plush = round && plushOf(round.capsules[place]);
                const isFound = !!plush && round.found.includes(plush.id);
                const isOpen = isFound || !!round?.open.includes(place);
                return (
                  <button
                    key={place}
                    type="button"
                    data-place={place}
                    aria-label={`Capsule ${place + 1}: ${isOpen ? plush?.name : "closed"}${isFound ? ", found" : ""}`}
                    aria-disabled={isFound}
                    onClick={() => open(place)}
                    className={cn("capsule", isOpen && "capsule-open", isFound && "capsule-found")}
                  >
                    <span className="capsule-plush" style={{ "--sprite": plush?.sprite ?? 0 } as React.CSSProperties} />
                    <span className="capsule-top" />
                    <span className="capsule-bottom" />
                  </button>
                );
              })}
            </div>
            {!round && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#2b1038]/55 pointer-events-none">
                <button
                  type="button"
                  onClick={start}
                  className="pointer-events-auto w-40 h-14 border-3 border-[#1a1c2c] bg-[#be185d] hover:bg-[#db2777] font-pixel text-sm text-white cursor-pointer touch-manipulation"
                >
                  START
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center sideways:flex-col sideways:items-stretch sideways:justify-between gap-3 mt-2 sm:mt-3 sideways:mt-0 sideways:col-start-2 p-3 min-h-24 sm:min-h-20 bg-[#0b1026] border-3 border-[#1a1c2c] text-sm text-slate-300">
          <div className="flex-1">
            {showsScore && round ? (
              <>
                <Title color="text-pixel-yellow">+{count(won, "coin")}</Title>
                <p className="text-pretty">
                  You needed {round.tries} tries. {won < COINS && `With ${LIMITS[COINS - 1 - won]}, you get ${won + 1} coins.`}
                </p>
              </>
            ) : last ? (
              <>
                <Title color="text-pixel-yellow">{last.name}!</Title>
                <p className="text-pretty">{last.tagline}</p>
              </>
            ) : second ? (
              <>
                <Title color="text-red-300">Not a pair</Title>
                <p>
                  {first.name} and {second.name}
                </p>
              </>
            ) : first ? (
              <>
                <Title>{first.name}</Title>
                <p>Where is the other one?</p>
              </>
            ) : (
              <>
                <Title>{round ? "Open two capsules" : "Find the pairs"}</Title>
                <p className="text-pretty">
                  {round
                    ? "Two capsules are one try."
                    : `${PAIRS} of my projects hide in here, each one twice. The fewer tries you need, the more coins are left.`}
                </p>
              </>
            )}
          </div>
          {showsScore && (
            <button
              ref={button}
              type="button"
              onClick={start}
              className="h-12 px-4 shrink-0 border-3 border-[#1a1c2c] bg-[#be185d] hover:bg-[#db2777] font-pixel text-xs text-white cursor-pointer touch-manipulation"
            >
              PLAY AGAIN
            </button>
          )}
          <p role="status" className="sr-only">
            {showsScore && round
              ? `You found all pairs with ${round.tries} tries. Plus ${count(won, "coin")}.`
              : last
                ? `${last.name}, a pair!`
                : second
                  ? `${second.name}. Not a pair.`
                  : first?.name}
          </p>
        </div>
      </div>
    </Cabinet>
  );
}

function Title({ color = "text-green-400", children }: { color?: string; children: React.ReactNode }) {
  return <p className={cn("font-pixel text-[10px] leading-relaxed mb-1.5", color)}>{children}</p>;
}
