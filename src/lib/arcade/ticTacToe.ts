import type { Level } from "@/lib/arcade/opponents";

/**
 * Ultimate Tic-Tac-Toe: the rules and the computer player.
 * Nine small boards of nine squares. A move is `board * 9 + square`.
 */

export type Player = 1 | 2; // 1 = X, 2 = O

export const DRAW = 3;

export interface Game {
  squares: number[]; // 81 squares: 0 empty, 1 X, 2 O
  boards: number[]; // each small board: 0 open, 1 X, 2 O, 3 full with no winner
  next: number; // the small board to play in, -1 = any open board
  turn: Player;
  result: number; // 0 still playing, 1 X won, 2 O won, 3 draw
  last: number; // last move, -1 at the start
}

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function newGame(): Game {
  return {
    squares: Array(81).fill(0),
    boards: Array(9).fill(0),
    next: -1,
    turn: 1,
    result: 0,
    last: -1,
  };
}

function lineWinner(cells: number[], offset = 0): number {
  for (const [a, b, c] of LINES) {
    const mark = cells[offset + a];
    if (mark && mark !== DRAW && mark === cells[offset + b] && mark === cells[offset + c]) {
      return mark;
    }
  }
  return 0;
}

export function canPlayIn(game: Game, board: number): boolean {
  return !game.result && game.boards[board] === 0 && (game.next === -1 || game.next === board);
}

export function legalMoves(game: Game): number[] {
  const moves: number[] = [];
  for (let board = 0; board < 9; board++) {
    if (!canPlayIn(game, board)) continue;
    for (let move = board * 9; move < board * 9 + 9; move++) {
      if (!game.squares[move]) moves.push(move);
    }
  }
  return moves;
}

export function play(game: Game, move: number): Game {
  const board = Math.floor(move / 9);
  const squares = game.squares.slice();
  squares[move] = game.turn;

  let { boards, result } = game;
  const winner = lineWinner(squares, board * 9);
  const full = !squares.slice(board * 9, board * 9 + 9).includes(0);
  if (winner || full) {
    boards = boards.slice();
    boards[board] = winner || DRAW;
    result = lineWinner(boards) || (boards.includes(0) ? 0 : DRAW);
  }

  // The square decides the next board. If that board is finished (won or full),
  // the next player may go anywhere, so the game can never get stuck.
  const target = move % 9;
  return {
    squares,
    boards,
    next: boards[target] === 0 ? target : -1,
    turn: game.turn === 1 ? 2 : 1,
    result,
    last: move,
  };
}

// ── Computer player ──────────────────────────────────────────────────────────

const DEPTH: Record<Level, number> = { easy: 1, normal: 2, hard: 8 };
const SLIP: Record<Level, number> = { easy: 0.5, normal: 0.12, hard: 0 }; // how often it plays any move
const MAX_POSITIONS = 30_000; // keeps "hard" quick on phones
const WEIGHT = [3, 2, 3, 2, 4, 2, 3, 2, 3]; // center, then corners, then edges
const WIN = 100_000;

/** Open lines for `me` minus open lines for the other player. */
function openLines(cells: number[], offset: number, me: Player): number {
  let total = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    for (const i of line) {
      const mark = cells[offset + i];
      if (mark === me) mine++;
      else if (mark) theirs += mark === DRAW ? 10 : 1;
    }
    if (mine && !theirs) total += mine === 2 ? 3 : 1;
    if (theirs && theirs < 3 && !mine) total -= theirs === 2 ? 3 : 1;
  }
  return total;
}

function score(game: Game, me: Player): number {
  let total = openLines(game.boards, 0, me) * 25;
  for (let board = 0; board < 9; board++) {
    const owner = game.boards[board];
    if (owner === 0) total += openLines(game.squares, board * 9, me) * WEIGHT[board];
    else if (owner !== DRAW) total += (owner === me ? 10 : -10) * WEIGHT[board];
  }
  if (game.next === -1) total += game.turn === me ? 10 : -10; // free choice is worth something
  return total;
}

function search(game: Game, depth: number, alpha: number, beta: number, budget: { left: number }): number {
  if (game.result) return game.result === DRAW ? 0 : -(WIN + depth);
  if (depth === 0 || budget.left <= 0) return score(game, game.turn);
  let best = -Infinity;
  for (const move of legalMoves(game)) {
    budget.left--;
    const value = -search(play(game, move), depth - 1, -beta, -alpha, budget);
    if (value > best) best = value;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

export function pickMove(game: Game, level: Level, random: () => number = Math.random): number {
  const moves = legalMoves(game);
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [moves[i], moves[j]] = [moves[j], moves[i]];
  }
  if (random() < SLIP[level]) return moves[0];

  const budget = { left: MAX_POSITIONS };
  let choice = moves[0];
  // Look one step further each round, starting from the best move so far
  for (let depth = 1; depth <= DEPTH[level]; depth++) {
    let best = -Infinity;
    let bestMove = choice;
    for (const move of [choice, ...moves.filter((m) => m !== choice)]) {
      const value = -search(play(game, move), depth - 1, -Infinity, -best, budget);
      if (budget.left <= 0 && depth > 1) return choice; // ran out part-way: keep the last full answer
      if (value > best) {
        best = value;
        bestMove = move;
      }
    }
    choice = bestMove;
    if (best >= WIN) break;
  }
  return choice;
}
