/**
 * Code Typer: a few real lines of code against the clock. On a keyboard you type them. Without one, you tap
 * the pieces of the code in the right order.
 * This is only the game. src/components/arcade/CodeTyper.tsx draws it and passes on every key.
 */

import type { Limits } from "@/lib/arcade/coins";

export type Way = "type" | "tap";

export const KEYS = 6; // pieces to choose from
const LONGEST = 15; // characters on a key, so that they fit on the smallest phone
const WAIT = 0.7; // seconds in which the keys don't work after a wrong tap

/** When the first and the second coin fall, in seconds for each character or piece */
const PACE: Record<Way, Limits> = { type: [0.36, 0.65], tap: [1.3, 2.2] };

/** What a key did. "line" and "end" are right too: the last key of a line, or of everything. */
export type Outcome = "right" | "line" | "end" | "wrong" | null;

export const indentOf = (line: string) => line.length - line.trimStart().length;

/** Cuts a word that is too long for a key as late as it can, but only after one of _ . ( : */
function cutWord(word: string): string[] {
  if (word.length <= LONGEST) return [word];
  const places = [...word.matchAll(/[_.(:](?=[\w&'"])/g)].map((match) => match.index + 1);
  const at = places.findLast((place) => place <= LONGEST);
  return at ? [word.slice(0, at), ...cutWord(word.slice(at))] : [word];
}

export const cutLine = (line: string) => line.trim().split(" ").flatMap(cutWord);

interface Piece {
  text: string;
  line: number;
  /** Where the cursor goes after it */
  end: number;
}

function cutAll(lines: string[]): Piece[] {
  return lines.flatMap((code, line) => {
    let at = indentOf(code);
    return cutLine(code).map((text) => {
      at += text.length;
      if (code[at] === " ") at++;
      return { text, line, end: at };
    });
  });
}

export class TyperGame {
  time = 0;
  slips = 0;
  line = 0;
  column: number;
  /** Which piece lies on each key */
  keys: (number | null)[] = [];
  /** Goes up whenever the page has something new to show, apart from the time */
  version = 0;

  readonly limits: Limits;
  private readonly pieces: Piece[];
  private next = 0; // the piece that comes next
  private runs = false; // the clock waits for the first key
  private waitUntil = 0;

  constructor(
    readonly lines: string[],
    readonly way: Way,
    random = Math.random,
  ) {
    this.column = indentOf(lines[0]);
    this.pieces = cutAll(lines);
    const amount = way === "type" ? this.characters : this.pieces.length;
    this.limits = [Math.round(PACE[way][0] * amount), Math.round(PACE[way][1] * amount)];

    const first = this.pieces.slice(0, KEYS).map((_, piece) => ({ piece, order: random() }));
    this.keys = first.sort((a, b) => a.order - b.order).map(({ piece }) => piece);
  }

  get characters() {
    return this.lines.reduce((sum, line) => sum + line.trim().length, 0);
  }

  get isOver() {
    return this.line === this.lines.length;
  }

  get isWaiting() {
    return this.time < this.waitUntil;
  }

  /** The character under the cursor */
  get wanted(): string | undefined {
    return this.lines[this.line]?.[this.column];
  }

  /** How many characters are asked for at once */
  get wantedLength() {
    return this.way === "type" ? 1 : (this.pieces[this.next]?.text.length ?? 0);
  }

  textOf(key: number): string | null {
    const piece = this.keys[key];
    return piece === null ? null : (this.pieces[piece]?.text ?? null);
  }

  advance(seconds: number) {
    if (!this.runs || this.isOver) return;
    // After a pause, for example in another tab, the clock goes on where it was
    const waited = this.isWaiting;
    this.time += Math.max(0, Math.min(seconds, 0.1));
    if (waited && !this.isWaiting) this.version++;
  }

  type(character: string): Outcome {
    if (this.isOver) return null;
    this.runs = true;
    if (character !== this.wanted) return this.slip();
    this.column++;
    return this.moved();
  }

  tap(key: number): Outcome {
    const text = this.textOf(key);
    if (text === null || this.isOver || this.isWaiting) return null;
    this.runs = true;
    if (text !== this.pieces[this.next].text) {
      this.waitUntil = this.time + WAIT;
      return this.slip();
    }

    // Two keys can say the same: when it was the later one, the earlier one stays for later
    const other = this.keys.indexOf(this.next);
    this.keys[other] = this.keys[key];
    const following = this.next + KEYS;
    this.keys[key] = following < this.pieces.length ? following : null;

    this.column = this.pieces[this.next].end;
    this.next++;
    return this.moved();
  }

  private slip(): Outcome {
    this.slips++;
    this.version++;
    return "wrong";
  }

  private moved(): Outcome {
    this.version++;
    if (this.column < this.lines[this.line].length) return "right";
    this.line++;
    this.column = this.isOver ? 0 : indentOf(this.lines[this.line]);
    return this.isOver ? "end" : "line";
  }
}
