"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Snack } from "@/data/arcade";
import { playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins, collect, spendCoin, useArcadeSave } from "@/lib/arcade/store";
import { cn } from "@/lib/utils";
import Cabinet from "@/components/arcade/Cabinet";
import Sprite from "@/components/arcade/Sprite";

type Phase = "ready" | "turning" | "stuck" | "falling" | "tray";

const KEYS = ["A", "B", "C", "CLR", "1", "2", "3", "4"];
const NOTES = [0, 2, 4, -5, 7, 9, 12, 14]; // every key has its own note, in semitones
const STUCK_CHANCE = 0.3;

/** People who ask for less motion skip straight to the end of every animation. */
const wantsCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays an animation and waits for it. */
async function animate(element: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions) {
  if (!element || wantsCalm()) return;
  await element.animate(frames, options).finished.catch(() => {});
}

interface VendingMachineProps {
  snacks: Snack[];
}

export default function VendingMachine({ snacks }: VendingMachineProps) {
  const { coins } = useArcadeSave();
  const [phase, setPhase] = useState<Phase>("ready");
  const [paid, setPaid] = useState(false);
  const [code, setCode] = useState("");
  const [item, setItem] = useState<Snack | null>(null); // on its way out
  const [card, setCard] = useState<Snack | null>(null); // just taken
  const [message, setMessage] = useState("Insert a coin");

  const cabinet = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLButtonElement>(null);
  const bumpsLeft = useRef(0);

  const spriteOf = (snack: Snack) => glass.current?.querySelector(`[data-front="${snack.code}"]`);

  async function fall(snack: Snack, from: string) {
    setPhase("falling");
    if (!wantsCalm()) playSound("fall");
    const sprite = spriteOf(snack);
    if (sprite && glass.current) {
      const distance = glass.current.getBoundingClientRect().bottom - sprite.getBoundingClientRect().top;
      await animate(
        sprite,
        [{ transform: from }, { transform: `translateY(${Math.round(distance)}px) rotate(70deg)` }],
        { duration: 450, easing: "cubic-bezier(0.5, 0, 1, 0.7)" },
      );
    }
    setPhase("tray");
    playSound("land");
    setMessage(`Take your ${snack.name}`);
  }

  async function vend(snack: Snack) {
    setPaid(false);
    setCard(null);
    setItem(snack);
    setCode(snack.code);
    setPhase("turning");
    setMessage(`${snack.code} ${snack.name}`);
    // On a small phone the tray can be off screen
    const calm = wantsCalm();
    if (!calm) playSound("turn");
    tray.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    await animate(
      spriteOf(snack),
      [{ transform: "none" }, { transform: "translateY(6px) scale(1.12)" }],
      { duration: 900, easing: "steps(6)" },
    );
    if (Math.random() < STUCK_CHANCE) {
      bumpsLeft.current = 1 + Math.floor(Math.random() * 3);
      setPhase("stuck");
      playSound("stuck");
      setMessage("It's stuck! Bump the machine");
    } else {
      await fall(snack, "translateY(6px) scale(1.12)");
    }
  }

  function insertCoin() {
    if (phase !== "ready" || paid) return;
    if (!spendCoin()) {
      addCoins(3);
      playCoins(3);
      setMessage("Someone left 3 coins in the coin return!");
      return;
    }
    playSound("coin");
    const chosen = snacks.find((snack) => snack.code === code);
    if (chosen) {
      vend(chosen);
    } else {
      setCard(null);
      setPaid(true);
      setMessage("Pick a snack");
    }
  }

  function choose(snack: Snack) {
    if (phase !== "ready") return;
    if (paid) {
      vend(snack);
    } else {
      setCard(null);
      setCode(snack.code);
      setMessage(`${snack.name}: insert a coin`);
    }
  }

  function press(key: string) {
    if (phase !== "ready") return;
    if (/\d/.test(key) && !code) {
      playSound("no");
      setMessage("Pick a letter first");
      return;
    }
    playSound("key", { pitch: 2 ** (NOTES[KEYS.indexOf(key)] / 12) });
    if (key === "CLR") {
      setCode("");
      setMessage(paid ? "Pick a snack" : "Insert a coin");
    } else if (/[A-C]/.test(key)) {
      setCode(key);
      setMessage("Now a number from 1 to 4");
    } else {
      const snack = snacks.find((s) => s.code === code[0] + key);
      if (snack) choose(snack);
    }
  }

  function bump() {
    playSound("bump");
    animate(
      cabinet.current,
      [0, -6, 5, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 280, easing: "steps(6)" },
    );
    if (phase !== "stuck" || !item) {
      if (phase === "ready") setMessage("Hey, careful!");
      return;
    }
    bumpsLeft.current -= 1;
    if (bumpsLeft.current > 0) {
      setMessage("Almost! Bump it again");
    } else {
      setMessage("There it goes!");
      fall(item, "translateY(14px) rotate(16deg)");
    }
  }

  function take() {
    if (phase !== "tray" || !item) return;
    const isNew = collect("snacks", item.id);
    playSound(isNew ? "prize" : "take");
    setMessage(isNew ? "New on your shelf!" : "Insert a coin");
    setCard(item);
    setItem(null);
    setCode("");
    setPhase("ready");
  }

  // Keep the keyboard focus on what matters next
  useEffect(() => {
    if (phase === "tray") tray.current?.focus({ preventScroll: true });
  }, [phase]);
  useEffect(() => {
    if (card) details.current?.focus({ preventScroll: true });
  }, [card]);

  // Codes can be typed on a real keyboard too
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (/^[a-c1-4]$/i.test(event.key)) press(event.key.toUpperCase());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div ref={cabinet} className="mx-auto w-full max-w-[400px] sm:max-w-[600px]">
      <Cabinet color="red" title="VENDING MACHINE">
        <div className="vending-parts">
          <p
            role="status"
            className="[grid-area:display] min-h-14 sm:min-h-18 flex items-center justify-center text-center px-2 bg-[#0b1026] border-3 border-[#1a1c2c] font-pixel text-[10px] leading-relaxed text-green-400"
          >
            {message}
          </p>

          <button
            ref={slot}
            type="button"
            onClick={insertCoin}
            aria-disabled={paid || phase !== "ready"}
            className={cn(
              "[grid-area:slot] min-h-14 flex items-center justify-center gap-2 px-2 border-3 border-[#1a1c2c] font-pixel text-[10px] leading-relaxed text-white cursor-pointer touch-manipulation",
              paid || phase !== "ready" ? "bg-slate-600" : "bg-green-700 hover:bg-green-600",
            )}
          >
            <Sprite sheet="coin" />
            {paid ? "PAID" : coins > 0 ? "INSERT COIN" : "FIND COINS"}
          </button>

          <div role="group" aria-label="Keypad" className="[grid-area:keys] hidden sm:grid grid-cols-3 gap-1">
            {KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => press(key)}
                aria-label={key === "CLR" ? "Clear" : key}
                className={cn(
                  "h-12 bg-slate-200 hover:bg-white active:bg-slate-400 border-2 border-[#1a1c2c] font-pixel text-[10px] text-[#1a1c2c] cursor-pointer",
                  key === "CLR" && "order-last col-span-2",
                )}
              >
                {key}
              </button>
            ))}
          </div>

          <div ref={glass} className="[grid-area:glass] relative overflow-hidden bg-[#22305f] border-3 border-[#1a1c2c]">
            <ul className="grid grid-cols-4">
              {snacks.map((snack) => {
                const moving = item?.id === snack.id && phase !== "tray";
                return (
                  <li key={snack.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (phase === "ready") playSound("blip");
                        choose(snack);
                      }}
                      aria-label={`${snack.code}, ${snack.name}`}
                      className={cn(
                        "relative w-full pt-2 cursor-pointer touch-manipulation hover:bg-white/10",
                        code === snack.code && "bg-pixel-yellow/25",
                      )}
                    >
                      <span className={cn("relative grid justify-center", moving && "z-10")}>
                        <Sprite sheet="snacks" index={snack.sprite} scale={3} className="col-start-1 row-start-1 brightness-50" />
                        <span
                          data-front={snack.code}
                          className="relative col-start-1 row-start-1 h-15"
                          style={moving && phase === "stuck" ? { transform: "translateY(14px) rotate(16deg)" } : undefined}
                        >
                          <Sprite sheet="snacks" index={snack.sprite} scale={3} />
                        </span>
                      </span>
                      <span
                        className={cn("arcade-coil", moving && phase === "turning" && "arcade-coil-turning")}
                        aria-hidden="true"
                      />
                      <span className="block bg-slate-300 border-t-2 border-white">
                        <span className="inline-block bg-pixel-yellow text-[#1a1c2c] font-pixel text-[10px] px-1.5 py-0.5">
                          {snack.code}
                        </span>
                      </span>
                      <span className="block text-[11px] leading-tight text-slate-200 text-center pt-1 pb-1.5">
                        {snack.name}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {card && (
              <div className="filter-result-enter absolute inset-0 z-20 flex items-center justify-center p-3 bg-[#0b1026]/60">
                <div
                  ref={details}
                  tabIndex={-1}
                  className="relative w-full max-w-xs bg-dark-900 border-3 border-pixel-yellow p-4 outline-hidden"
                >
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => {
                      setCard(null);
                      slot.current?.focus({ preventScroll: true });
                    }}
                    className="absolute top-0 right-0 p-3 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <svg viewBox="0 0 8 8" className="w-4 h-4" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                      <path d="M0 0H2V1H3V2H5V1H6V0H8V2H7V3H6V5H7V6H8V8H6V7H5V6H3V7H2V8H0V6H1V5H2V3H1V2H0Z" />
                    </svg>
                  </button>
                  <div className="flex items-center gap-4">
                    <Sprite sheet="snacks" index={card.sprite} scale={4} />
                    <div>
                      <h2 className="font-pixel text-sm leading-relaxed pr-6">{card.name}</h2>
                      <p className="text-sm text-slate-300">{card.category}</p>
                    </div>
                  </div>
                  {card.usedIn.length > 0 && (
                    <>
                      <p className="mt-3 text-sm text-slate-300">I used it to build:</p>
                      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                        {card.usedIn.map((project) => (
                          <li key={project.href}>
                            <Link href={project.href} className="text-pixel-yellow underline">
                              {project.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            ref={tray}
            type="button"
            onClick={take}
            aria-disabled={phase !== "tray"}
            aria-label={phase === "tray" && item ? `Take your ${item.name}` : "Tray, empty"}
            className={cn(
              "[grid-area:tray] scroll-mb-4 h-18 flex items-end justify-center gap-4 overflow-hidden bg-[#0b1026] border-3 border-[#1a1c2c] pb-1",
              phase === "tray" && "cursor-pointer bg-[#26346e]",
            )}
          >
            {phase === "tray" && item ? (
              <>
                <span className="arcade-land">
                  <Sprite sheet="snacks" index={item.sprite} scale={3} className="rotate-90" />
                </span>
                <span className="font-pixel text-xs text-pixel-yellow self-center">TAKE IT</span>
              </>
            ) : (
              <span className="font-pixel text-[10px] text-slate-400 self-center">PUSH</span>
            )}
          </button>

          <button
            type="button"
            onClick={bump}
            className={cn(
              "[grid-area:bump] min-h-11 border-3 border-[#1a1c2c] font-pixel text-[10px] cursor-pointer touch-manipulation",
              phase === "stuck" ? "bg-pixel-yellow text-[#1a1c2c]" : "bg-[#7f1d1d] text-white hover:bg-[#991b1b]",
            )}
          >
            BUMP
          </button>

          {/* Where forgotten coins turn up */}
          <div
            className="[grid-area:return] hidden sm:flex items-center justify-center bg-[#0b1026] border-3 border-[#1a1c2c] font-pixel text-[10px] text-slate-400"
            aria-hidden="true"
          >
            COIN RETURN
          </div>
        </div>
      </Cabinet>
    </div>
  );
}
