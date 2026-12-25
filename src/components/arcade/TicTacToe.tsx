"use client";

import { useEffect, useRef, useState } from "react";
import { rewardFor, type Opponent } from "@/lib/arcade/opponents";
import { playCoins, playSound } from "@/lib/arcade/sound";
import { addCoins } from "@/lib/arcade/store";
import { DRAW, canPlayIn, newGame, pickMove, play, type Game } from "@/lib/arcade/ticTacToe";
import { cn } from "@/lib/utils";
import Cabinet from "@/components/arcade/Cabinet";
import OpponentPicker from "@/components/arcade/OpponentPicker";

const PLACES = [
  "top left", "top middle", "top right",
  "middle left", "center", "middle right",
  "bottom left", "bottom middle", "bottom right",
];

const NAMES = ["empty", "X", "O"];

function Mark({ player, className }: { player: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 8 8"
      className={cn(player === 1 ? "text-sky-400" : "text-orange-400", className)}
      fill="currentColor"
      fillRule="evenodd"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        d={
          player === 1
            ? "M0 0H2V1H3V2H5V1H6V0H8V2H7V3H6V5H7V6H8V8H6V7H5V6H3V7H2V8H0V6H1V5H2V3H1V2H0Z"
            : "M1 0H7V1H8V7H7V8H1V7H0V1H1ZM3 2V3H2V5H3V6H5V5H6V3H5V2Z"
        }
      />
    </svg>
  );
}

function describe(game: Game, opponent: Opponent): string {
  const alone = opponent !== "friend";
  const player = NAMES[game.turn];
  if (game.result === DRAW) return "It's a draw. No boards left to win.";
  if (game.result) {
    if (!alone) return `${NAMES[game.result]} wins the game!`;
    const coins = rewardFor(opponent);
    return game.result === 1
      ? `You win! +${coins} ${coins === 1 ? "coin" : "coins"}`
      : "The computer wins this one.";
  }
  if (alone && game.turn === 2) return "The computer is thinking...";
  const who = alone ? "Your turn" : `${player}, your turn`;
  return game.next === -1 ? `${who}: play in any lit board` : `${who}: play in the ${PLACES[game.next]} board`;
}

/** What a move sounds like. O is lower than X, so you can hear whose it was. */
function playMove(before: Game, after: Game, opponent: Opponent) {
  const pitch = before.turn === 1 ? 1 : 0.75;
  playSound("mark", { pitch });
  if (after.result) {
    const lost = after.result === 2 && opponent !== "friend";
    playSound(after.result === DRAW ? "miss" : lost ? "lose" : "win", { after: 0.15 });
    if (after.result === 1) playCoins(rewardFor(opponent), 1.7);
  } else if (after.boards[Math.floor(after.last / 9)] === before.turn) {
    playSound("claim", { pitch, after: 0.08 });
  }
}

export default function TicTacToe() {
  const [game, setGame] = useState<Game>(newGame);
  const [opponent, setOpponent] = useState<Opponent>("easy");
  const [cursor, setCursor] = useState(40); // the square that the Tab key lands on
  const board = useRef<HTMLDivElement>(null);

  const waiting = opponent !== "friend" && game.turn === 2 && !game.result;

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      const next = play(game, pickMove(game, opponent));
      setGame(next);
      playMove(game, next, opponent);
    }, 550);
    return () => clearTimeout(timer);
  }, [waiting, game, opponent]);

  function choose(move: number) {
    setCursor(move);
    if (waiting) return;
    if (game.squares[move] || !canPlayIn(game, Math.floor(move / 9))) {
      playSound("no");
      return;
    }
    const next = play(game, move);
    setGame(next);
    playMove(game, next, opponent);
    if (next.result === 1) addCoins(rewardFor(opponent));
  }

  function moveCursor(event: React.KeyboardEvent) {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    const row = Math.floor(cursor / 27) * 3 + Math.floor((cursor % 9) / 3) + step[0];
    const column = (Math.floor(cursor / 9) % 3) * 3 + (cursor % 3) + step[1];
    if (row < 0 || row > 8 || column < 0 || column > 8) return;
    const next = (Math.floor(row / 3) * 3 + Math.floor(column / 3)) * 9 + (row % 3) * 3 + (column % 3);
    setCursor(next);
    board.current?.querySelector<HTMLButtonElement>(`[data-move="${next}"]`)?.focus();
  }

  return (
    <Cabinet color="blue" title="ULTIMATE TIC-TAC-TOE" className="max-w-lg">
      <div className="bg-[#0b1026] border-3 border-[#1a1c2c] p-2 sm:p-4">
        <p
          role="status"
          className={cn(
            "font-pixel text-[10px] leading-relaxed text-center h-9 flex items-center justify-center mb-1",
            game.result ? "text-pixel-yellow" : "text-slate-200",
          )}
        >
          {describe(game, opponent)}
        </p>

        <div
          ref={board}
          role="group"
          aria-label="Game board. Use the arrow keys to move between squares."
          onKeyDown={moveCursor}
          className="grid grid-cols-3 gap-1.5 sm:gap-2 mx-auto w-full max-w-[max(18rem,calc(100dvh-20.5rem))]"
        >
          {game.boards.map((owner, b) => {
            const open = canPlayIn(game, b) && !waiting;
            return (
              <div
                key={b}
                role="group"
                aria-label={`${PLACES[b]} board${owner ? (owner === DRAW ? ", full" : `, won by ${NAMES[owner]}`) : ""}`}
                className={cn(
                  "relative grid grid-cols-3 gap-0.5 p-1 border-2 transition-colors duration-100",
                  open ? "border-pixel-yellow bg-pixel-yellow/20" : "border-transparent",
                )}
              >
                {game.squares.slice(b * 9, b * 9 + 9).map((mark, s) => {
                  const move = b * 9 + s;
                  const free = open && !mark;
                  return (
                    <button
                      key={s}
                      type="button"
                      data-move={move}
                      tabIndex={cursor === move ? 0 : -1}
                      aria-disabled={!free}
                      aria-label={`${PLACES[b]} board, ${PLACES[s]}: ${NAMES[mark]}`}
                      onClick={() => choose(move)}
                      onFocus={() => setCursor(move)}
                      className={cn(
                        "group relative aspect-square p-[18%] touch-manipulation",
                        free ? "bg-[#3a4d96] hover:bg-[#5268c4] cursor-pointer" : "bg-[#202e63] cursor-default",
                        game.last === move && "bg-[#4a3f86]",
                        owner !== 0 && "opacity-35",
                      )}
                    >
                      {mark ? (
                        <Mark player={mark} />
                      ) : (
                        free && <Mark player={game.turn} className="opacity-0 group-hover:opacity-35" />
                      )}
                    </button>
                  );
                })}
                {(owner === 1 || owner === 2) && (
                  <span className="absolute inset-0 p-[14%] pointer-events-none">
                    <Mark player={owner} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 sm:mt-3 grid grid-cols-[1fr_auto] gap-2 items-stretch">
        <OpponentPicker
          value={opponent}
          onChange={(next) => {
            setOpponent(next);
            setGame(newGame());
          }}
        />
        <button
          type="button"
          onClick={() => {
            playSound("start");
            setGame(newGame());
          }}
          className="font-pixel text-[10px] leading-relaxed px-3 border-3 border-[#1a1c2c] bg-green-700 hover:bg-green-600 text-white cursor-pointer"
        >
          NEW GAME
        </button>
      </div>
    </Cabinet>
  );
}
