/**
 * Bug Squash: for half a minute, bugs crawl over nine lines of code.
 * This is only the game. src/components/arcade/BugSquash.tsx draws it and passes on every tap.
 */

export const LINES = 9;
export const SECONDS = 30;
export const BUGS_PER_COIN = 10;
const MOST_COINS = 3;

/** Same order as the drawings in public/images/arcade/bugs.png */
export const KINDS = ["typo", "race condition", "heisenbug"] as const;
export type Kind = (typeof KINDS)[number];

// All in seconds
const POP = 0.12; // to crawl out of the code, and back into it
const SPLAT = 0.5;
const BROKEN = 1.2; // until a line is repaired
const MERCY = 0.4; // a tap that comes just too late, or twice, breaks nothing

export interface Bug {
  id: number;
  kind: Kind;
  line: number;
  /** Places between the left edge of the window (0) and the right one (1) */
  from: number;
  to: number;
  age: number;
  life: number;
}

export interface Splat {
  id: number;
  kind: Kind;
  line: number;
  x: number;
  until: number;
}

export const coinsFor = (fixed: number) => Math.min(MOST_COINS, Math.floor(fixed / BUGS_PER_COIN));

/** Where a bug is, and how much of it there is to see. Heisenbugs are gone every now and then. */
export function look({ kind, from, to, age, life }: Bug) {
  const hidden = kind === "heisenbug" && age % 0.95 > 0.6;
  return {
    x: from + ((to - from) * age) / life,
    size: Math.max(0, Math.min(1, age / POP, (life - age) / POP)),
    opacity: hidden ? 0.1 : 1,
  };
}

export class SquashGame {
  playing = false;
  time = 0;
  fixed = 0;
  bugs: Bug[] = [];
  splats: Splat[] = [];
  /** Goes up whenever the page has something new to show, apart from bugs that only walk */
  version = 0;

  private repaired: number[] = []; // when each line will be good again
  private left: number[] = []; // when the last bug left each line
  private wait = 0; // seconds until the next bug
  private bugsSoFar = 0;

  /** Without `moves`, the bugs only appear and disappear. */
  constructor(
    private readonly moves = true,
    private readonly random = Math.random,
  ) {}

  get secondsLeft() {
    return Math.ceil(SECONDS - this.time);
  }

  isBroken(line: number) {
    return this.repaired[line] > this.time;
  }

  start() {
    this.playing = true;
    this.time = this.fixed = 0;
    this.bugs = [];
    this.splats = [];
    this.repaired = Array(LINES).fill(0);
    this.left = Array(LINES).fill(-1);
    this.wait = 0.5;
    this.version++;
  }

  advance(seconds: number) {
    if (!this.playing) return;
    // After a pause, for example in another tab, the round goes on where it was
    const step = Math.max(0, Math.min(seconds, 0.1));
    const before = this.time;
    this.time += step;
    if (this.time >= SECONDS) {
      this.playing = false;
      this.bugs = [];
      this.splats = [];
      this.version++;
      return;
    }

    for (const bug of this.bugs) {
      bug.age += step;
      if (bug.age >= bug.life) this.left[bug.line] = this.time;
    }
    const bugs = this.bugs.filter((bug) => bug.age < bug.life);
    const splats = this.splats.filter((splat) => splat.until > this.time);
    const repaired = this.repaired.some((until) => until > before && until <= this.time);
    if (bugs.length < this.bugs.length || splats.length < this.splats.length || repaired) this.version++;
    this.bugs = bugs;
    this.splats = splats;

    // Who is fast doesn't have to wait
    this.wait = Math.min(this.wait - step, bugs.length ? Infinity : 0.25);
    const most = 3 + Math.floor((this.time / SECONDS) * 3);
    if (this.wait <= 0 && bugs.length < most && this.time < SECONDS - 0.7) this.send();
  }

  /** A tap on a bug */
  squash(id: number): Kind | null {
    const bug = this.bugs.find((other) => other.id === id);
    if (!bug) return null;
    this.bugs = this.bugs.filter((other) => other !== bug);
    this.splats = [...this.splats, { ...bug, x: look(bug).x, until: this.time + SPLAT }];
    this.left[bug.line] = this.time;
    this.fixed++;
    this.version++;
    return bug.kind;
  }

  /** A tap on the code. When there is no bug in that line, it breaks. Returns whether it did. */
  hitCode(line: number): boolean {
    if (!this.playing || this.isBroken(line) || this.time - this.left[line] < MERCY) return false;
    if (this.bugs.some((bug) => bug.line === line)) return false;
    this.repaired[line] = this.time + BROKEN;
    this.fixed = Math.max(0, this.fixed - 1);
    this.version++;
    return true;
  }

  /** The key with the number of a line. There is never more than one bug in a line. */
  press(line: number): Kind | "broken" | null {
    const bug = this.bugs.find((other) => other.line === line);
    if (bug) return this.squash(bug.id);
    return this.hitCode(line) ? "broken" : null;
  }

  private send() {
    const part = this.time / SECONDS;
    const slower = (first: number, last: number) => first + (last - first) * part;
    const between = (low: number, high: number) => low + (high - low) * this.random();

    const lines = Array.from({ length: LINES }, (_, line) => line)
      .filter((line) => !this.isBroken(line) && this.time - this.left[line] > MERCY)
      .filter((line) => !this.bugs.some((bug) => bug.line === line))
      .map((line) => ({ line, order: this.random() }))
      .sort((a, b) => a.order - b.order)
      .map(({ line }) => line);

    // The first seconds are for getting to know the game
    const dice = this.time < 4 ? 1 : this.random();
    const kind: Kind = dice < 0.2 ? "heisenbug" : dice < 0.42 && lines.length > 1 ? "race condition" : "typo";

    const add = (line: number, from: number, to: number, life: number) =>
      this.bugs.push({ id: this.bugsSoFar++, kind, line, from, to: this.moves ? to : from, age: 0, life });

    this.wait = slower(0.9, 0.45);
    if (kind === "race condition") {
      const toTheRight = this.random() < 0.5;
      const seconds = slower(2.2, 1.4);
      for (const line of lines.slice(0, 2)) {
        const life = seconds * between(0.9, 1.1);
        if (!this.moves) add(line, between(0.05, 0.95), 0, life * 0.8);
        else if (toTheRight) add(line, -0.15, 1.15, life);
        else add(line, 1.15, -0.15, life);
      }
      this.wait *= 1.6;
    } else if (lines.length) {
      const from = between(0.05, 0.95);
      const way = between(0.08, 0.2);
      const life = kind === "typo" ? slower(2.3, 1.2) : slower(2.8, 1.8);
      add(lines[0], from, from < 0.5 ? from + way : from - way, life);
    }
    this.version++;
  }
}
