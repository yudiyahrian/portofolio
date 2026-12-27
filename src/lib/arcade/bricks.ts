/**
 * Brick Breaker: a wall of skills, and behind it a cage with the project that was made with them.
 * These are only the rules. bricksDrawing.ts draws them, and src/components/arcade/BrickBreaker.tsx is the machine.
 */

import { widthOfLetters } from "@/lib/arcade/pixelLetters";

export const WIDTH = 160;
export const HEIGHT = 192;

/** Balls for every level */
export const BALLS = 3;
export const RADIUS = 2.5;

export const PADDLE = { width: 30, height: 6, y: 178 };
export const CAGE = { x: 67, y: 6, width: 26, height: 27, strength: 3 };

const BRICK_HEIGHT = 11;
const GAP = 1;
const WALL_TOP = 41;
const PADDING = 3; // between a name and the side of its brick

const SERVE = 1.1; // seconds that a ball lies on the paddle
const PADDLE_SPEED = 185; // with the arrow keys
const STEP = 1 / 240; // so short that a ball never jumps over anything
const FASTER = 1.015; // with every hit of the paddle
const FASTEST = 1.3;
const STEEPEST = 6 * (Math.PI / 180); // straight up would be boring
const FLATTEST = 58 * (Math.PI / 180);

export interface BrickLevel {
  /** What is written on the bricks */
  names: string[];
  rows: number;
  /** Units per second */
  speed: number;
  /** Bricks that let out another ball */
  extraBalls: number;
  /** Bricks that break with the second hit */
  steel: number;
}

export interface Brick {
  name: string;
  row: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isSteel: boolean;
  hasBall: boolean;
  /** Hits until it breaks */
  strength: number;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export type BrickEvent =
  | { type: "launch" | "wall" | "paddle" | "miss" | "out" | "free" }
  | { type: "brick" | "cage"; x: number; y: number; brick?: Brick };

type Box = { x: number; y: number; width: number; height: number };

const limit = (value: number, from: number, to: number) => Math.min(to, Math.max(from, value));

const touches = (ball: Ball, box: Box) =>
  ball.x + RADIUS > box.x &&
  ball.x - RADIUS < box.x + box.width &&
  ball.y + RADIUS > box.y &&
  ball.y - RADIUS < box.y + box.height;

/** Bricks as wide as the names on them, stretched until every row is full */
export function buildWall({ names, rows }: Pick<BrickLevel, "names" | "rows">): Brick[] {
  const widthOf = (name: string) => widthOfLetters(name) + 2 * PADDING;
  const wall: Brick[] = [];
  let next = 0;
  for (let row = 0; row < rows; row++) {
    const inRow: string[] = [];
    let used = -GAP;
    for (; ; next++) {
      const name = names[next % names.length];
      if (used + GAP + widthOf(name) > WIDTH) break;
      used += GAP + widthOf(name);
      inRow.push(name);
    }
    const stretch = (WIDTH - used) / inRow.length;
    let x = 0;
    for (const name of inRow) {
      const right = x + widthOf(name) + stretch;
      wall.push({
        name,
        row,
        x: Math.round(x),
        y: WALL_TOP + row * (BRICK_HEIGHT + GAP),
        width: Math.round(right) - Math.round(x),
        height: BRICK_HEIGHT,
        isSteel: false,
        hasBall: false,
        strength: 1,
      });
      x = right + GAP;
    }
  }
  return wall;
}

export class BrickGame {
  phase: "ready" | "play" | "free" | "out" = "ready";
  bricks: Brick[];
  balls: Ball[] = [];
  /** Balls that are left, with the one in the game */
  ballsLeft = BALLS;
  cage = CAGE.strength;
  /** The middle of the paddle */
  paddle = WIDTH / 2;
  /** -1, 0 or 1, while an arrow key is down */
  push = 0;
  /** Bricks since the ball was on the paddle */
  combo = 0;
  /** Another number whenever the wall looks different */
  version = 0;

  onEvent: (event: BrickEvent) => void = () => {};

  private wait = SERVE;
  private speed: number;

  constructor(
    private level: BrickLevel,
    private random: () => number = Math.random,
  ) {
    this.bricks = buildWall(level);
    this.speed = level.speed;
    const pick = (from: Brick[]) => from[Math.floor(random() * from.length)];
    const plain = (lower: boolean) =>
      this.bricks.filter((brick) => !brick.isSteel && !brick.hasBall && (!lower || brick.row >= level.rows / 2));
    for (let i = 0; i < level.steel; i++) Object.assign(pick(plain(false)), { isSteel: true, strength: 2 });
    for (let i = 0; i < level.extraBalls; i++) pick(plain(true)).hasBall = true;
  }

  get isOver() {
    return this.phase === "free" || this.phase === "out";
  }

  movePaddle(middle: number) {
    if (this.isOver) return;
    this.paddle = limit(middle, PADDLE.width / 2, WIDTH - PADDLE.width / 2);
  }

  launch() {
    if (this.phase !== "ready") return;
    const lean = (8 + this.random() * 14) * (this.random() < 0.5 ? -1 : 1) * (Math.PI / 180);
    this.balls = [this.fly(this.paddle, PADDLE.y - RADIUS, lean)];
    this.phase = "play";
    this.combo = 0;
    this.onEvent({ type: "launch" });
  }

  advance(seconds: number) {
    // If the browser had a hiccup, the game goes on where it was
    let left = Math.min(seconds, 0.1);
    while (left > 0 && !this.isOver) {
      const step = Math.min(left, STEP);
      left -= step;
      if (this.push) this.movePaddle(this.paddle + this.push * PADDLE_SPEED * step);
      if (this.phase === "ready") {
        this.wait -= step;
        if (this.wait <= 0) this.launch();
      } else {
        for (const ball of [...this.balls]) this.move(ball, step);
        this.lose();
      }
    }
  }

  /** A ball on its way up (or down, with a lean of more than 90 degrees) */
  private fly(x: number, y: number, lean: number): Ball {
    return { x, y, vx: Math.sin(lean) * this.speed, vy: -Math.cos(lean) * this.speed };
  }

  private move(ball: Ball, step: number) {
    // One direction after the other: that way it's clear which side of a brick was hit
    const { x, y } = ball;
    ball.x += ball.vx * step;
    if (ball.x < RADIUS || ball.x > WIDTH - RADIUS) {
      ball.x = limit(ball.x, RADIUS, WIDTH - RADIUS);
      ball.vx *= -1;
      this.onEvent({ type: "wall" });
    } else if (this.hits(ball)) {
      ball.x = x;
      ball.vx *= -1;
    }
    if (this.isOver) return;

    ball.y += ball.vy * step;
    if (ball.y < RADIUS) {
      ball.y = RADIUS;
      ball.vy *= -1;
      this.onEvent({ type: "wall" });
    } else if (this.hits(ball)) {
      ball.y = y;
      ball.vy *= -1;
    } else if (ball.vy > 0 && touches(ball, { ...PADDLE, x: this.paddle - PADDLE.width / 2 })) {
      this.bounce(ball);
    }
  }

  /** The nearer to the end of the paddle, the flatter the ball flies away. That's how you aim. */
  private bounce(ball: Ball) {
    const place = limit((ball.x - this.paddle) / (PADDLE.width / 2 + RADIUS), -1, 1);
    const side = place < 0 || (place === 0 && ball.vx < 0) ? -1 : 1;
    this.speed = Math.min(this.speed * FASTER, this.level.speed * FASTEST);
    Object.assign(ball, this.fly(ball.x, PADDLE.y - RADIUS, side * Math.max(STEEPEST, Math.abs(place) * FLATTEST)));
    this.combo = 0;
    this.onEvent({ type: "paddle" });
  }

  private hits(ball: Ball): boolean {
    if (this.cage > 0 && touches(ball, CAGE)) {
      this.cage--;
      this.onEvent({ type: "cage", x: ball.x, y: ball.y });
      if (this.cage === 0) {
        this.phase = "free";
        this.onEvent({ type: "free" });
      }
      return true;
    }

    // Between two bricks, the nearer one is hit
    const distance = (brick: Brick) => Math.abs(brick.x + brick.width / 2 - ball.x) - brick.width / 2;
    const [brick] = this.bricks.filter((b) => touches(ball, b)).sort((a, b) => distance(a) - distance(b));
    if (!brick) return false;

    brick.strength--;
    this.combo++;
    this.version++;
    if (brick.strength === 0) {
      this.bricks = this.bricks.filter((b) => b !== brick);
      if (brick.hasBall) {
        const lean = Math.PI + (this.random() - 0.5) * 0.9; // down
        this.balls.push(this.fly(brick.x + brick.width / 2, brick.y + brick.height / 2, lean));
      }
    }
    this.onEvent({ type: "brick", x: ball.x, y: ball.y, brick });
    return true;
  }

  private lose() {
    this.balls = this.balls.filter((ball) => ball.y < HEIGHT + 2 * RADIUS);
    if (this.balls.length || this.phase !== "play") return;
    this.ballsLeft--;
    this.speed = this.level.speed;
    this.wait = SERVE;
    this.phase = this.ballsLeft ? "ready" : "out";
    this.onEvent({ type: this.ballsLeft ? "miss" : "out" });
  }
}
