import { CAGE, HEIGHT, PADDLE, RADIUS, WIDTH, type Brick, type BrickEvent, type BrickGame } from "@/lib/arcade/bricks";
import { drawLetters, LETTER_HEIGHT, widthOfLetters } from "@/lib/arcade/pixelLetters";

/** Everything is measured in the big pixels of the game. The canvas has four times as many, so that a ball moves smoothly. */
export const SCALE = 4;

const INK = "#1a1c2c";
const PLUSH = 20; // size of a plushie in public/images/arcade/plushies.png
const LEAP = 0.9; // seconds from the cage to the paddle
const SHAKE = 0.25;

/** Body, light edge and dark edge, one for each row from the top */
const ROWS = [
  ["#f87171", "#fecaca", "#b91c1c"],
  ["#fb923c", "#fed7aa", "#c2410c"],
  ["#facc15", "#fef08a", "#a16207"],
  ["#4ade80", "#bbf7d0", "#15803d"],
  ["#60a5fa", "#bfdbfe", "#1d4ed8"],
  ["#c084fc", "#e9d5ff", "#7e22ce"],
];
const WHITE = ["#ffffff", "#ffffff", "#94a3b8"];
const STEEL = ["#8291a8", "#cbd5e1", "#475569"];

const colorsOf = (brick: Brick) => (brick.hasBall ? WHITE : brick.isSteel ? STEEL : ROWS[brick.row % ROWS.length]);

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  color: string;
}

function newCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * SCALE;
  canvas.height = HEIGHT * SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  return { canvas, ctx };
}

type Box = (color: string, x: number, y: number, width: number, height: number) => void;
const boxOn =
  (ctx: CanvasRenderingContext2D): Box =>
  (color, x, y, width, height) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };

function drawBackdrop() {
  const { canvas, ctx } = newCanvas();
  const box = boxOn(ctx);
  box("#0f1642", 0, 0, WIDTH, HEIGHT);
  for (let y = 4; y < HEIGHT; y += 8) {
    for (let x = y % 16 === 4 ? 4 : 8; x < WIDTH; x += 8) box("#222d6b", x, y, 1, 1);
  }
  return canvas;
}

function drawBrick(ctx: CanvasRenderingContext2D, brick: Brick) {
  const { name, x, y, width, height } = brick;
  const box = boxOn(ctx);
  const [body, light, dark] = colorsOf(brick);
  box(dark, x, y, width, height);
  box(light, x, y, width - 1, height - 1);
  box(body, x + 1, y + 1, width - 2, height - 2);
  ctx.fillStyle = INK;
  drawLetters(ctx, name, x + Math.floor((width - widthOfLetters(name)) / 2), y + (height - LETTER_HEIGHT) / 2);
  if (brick.isSteel && brick.strength === 1) {
    // A crack from the top to the bottom
    const middle = x + Math.floor(width / 2);
    [0, 1, 2, 1, 0, -1, -2, -1, 0, 1, 2].forEach((shift, i) => box("#f8fafc", middle + shift, y + i, 1, 1));
  }
}

export class BrickPainter {
  private ctx: CanvasRenderingContext2D;
  private backdrop = drawBackdrop();
  private wall = newCanvas();
  private drawn = -1; // the version of the wall that is on its canvas
  private sheet = new Image();
  private sparks: Spark[] = [];
  private shake = 0;
  private leap = 0;

  /** `calm` is for people who don't want things to move around: no sparks, no shaking, no leap. */
  constructor(
    canvas: HTMLCanvasElement,
    private sprite: number,
    private calm: boolean,
    onReady: () => void,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.sheet.onload = onReady;
    this.sheet.src = "/images/arcade/plushies.png";
  }

  /** Whether the plushie is still on its way out of the cage */
  get isLeaping() {
    return !this.calm && this.leap < LEAP;
  }

  react(event: BrickEvent) {
    if (this.calm) return;
    if (event.type === "cage") this.shake = SHAKE;
    if (event.type !== "brick" && event.type !== "cage") return;
    const { brick } = event;
    const isBroken = !brick || brick.strength === 0;
    const [body, light] = brick ? colorsOf(brick) : STEEL;
    for (let i = 0; i < (isBroken ? 10 : 4); i++) {
      this.sparks.push({
        x: event.x + (Math.random() - 0.5) * (isBroken ? 14 : 4),
        y: event.y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 90,
        vy: -20 - Math.random() * 50,
        age: Math.random() * 0.2,
        color: i % 2 ? body : light,
      });
    }
  }

  draw(game: BrickGame, seconds: number) {
    const { ctx } = this;
    if (this.drawn !== game.version) {
      this.wall.ctx.clearRect(0, 0, WIDTH, HEIGHT);
      game.bricks.forEach((brick) => drawBrick(this.wall.ctx, brick));
      this.drawn = game.version;
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.backdrop, 0, 0);
    ctx.drawImage(this.wall.canvas, 0, 0);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const box = boxOn(ctx);

    this.shake = Math.max(0, this.shake - seconds);
    this.drawCage(box, game, Math.round(Math.sin(this.shake * 60) * 1.5));

    // The paddle is a space bar
    const left = game.paddle - PADDLE.width / 2;
    box("#64748b", left, PADDLE.y, PADDLE.width, PADDLE.height);
    box("#ffffff", left, PADDLE.y, PADDLE.width, PADDLE.height - 2);
    box("#e2e8f0", left + 1, PADDLE.y + 1, PADDLE.width - 2, PADDLE.height - 3);
    box("#64748b", game.paddle - 5, PADDLE.y + 1, 1, 2);
    box("#64748b", game.paddle + 4, PADDLE.y + 1, 1, 2);
    box("#64748b", game.paddle - 5, PADDLE.y + 2, 10, 1);

    const balls = game.phase === "ready" ? [{ x: game.paddle, y: PADDLE.y - RADIUS }] : game.balls;
    for (const { x, y } of balls) {
      box("#ffffff", x - 1.5, y - 2.5, 3, 5);
      box("#ffffff", x - 2.5, y - 1.5, 5, 3);
      box("#a5b4cf", x - 0.5, y + 1.5, 2, 1);
      box("#a5b4cf", x + 1.5, y - 0.5, 1, 2);
    }

    this.sparks = this.sparks.filter((spark) => spark.age < 0.6);
    for (const spark of this.sparks) {
      spark.age += seconds;
      spark.vy += 220 * seconds;
      spark.x += spark.vx * seconds;
      spark.y += spark.vy * seconds;
      box(spark.color, Math.round(spark.x), Math.round(spark.y), spark.age < 0.3 ? 2 : 1, spark.age < 0.3 ? 2 : 1);
    }

    if (game.phase === "free") {
      this.leap = this.calm ? LEAP : Math.min(LEAP, this.leap + seconds);
      this.drawLeap(game);
    }
  }

  private drawPlushie(x: number, y: number) {
    this.ctx.drawImage(this.sheet, this.sprite * PLUSH, 0, PLUSH, PLUSH, x, y, PLUSH, PLUSH);
  }

  private drawCage(box: Box, game: BrickGame, shift: number) {
    const { y, width, height } = CAGE;
    const x = CAGE.x + shift;
    box("#64748b", WIDTH / 2 - 0.5, 0, 1, y); // the chain
    box("#0b1026", x + 1, y + 2, width - 2, height - 4);
    if (game.cage > 0) this.drawPlushie(x + (width - PLUSH) / 2, y + height - 2 - PLUSH);
    box("#cbd5e1", x, y, width, 2);
    box("#64748b", x, y + 1, width, 1);
    box("#cbd5e1", x, y + height - 2, width, 2);
    box("#64748b", x, y + height - 1, width, 1);

    // Every hit breaks some bars out of it, from the middle to the sides
    const bars = [0, 5, 10, 15, 20, 25];
    const whole = [[], [0, 25], [0, 5, 20, 25], bars][game.cage];
    for (const bar of bars) {
      if (whole.includes(bar)) box("#cbd5e1", x + bar, y + 2, 1, height - 4);
      else {
        box("#cbd5e1", x + bar, y + 2, 1, 3);
        box("#cbd5e1", x + bar, y + height - 5, 1, 3);
      }
    }
  }

  /** In a bow out of the cage and down to the paddle */
  private drawLeap(game: BrickGame) {
    const part = this.leap / LEAP;
    const from = { x: CAGE.x + (CAGE.width - PLUSH) / 2, y: CAGE.y + CAGE.height - 2 - PLUSH };
    const to = { x: game.paddle - PLUSH / 2, y: PADDLE.y - PLUSH };
    const x = from.x + (to.x - from.x) * part;
    const y = from.y + (to.y - from.y) * part ** 2 - Math.sin(part * Math.PI) * 8;
    this.drawPlushie(x, y);
  }
}
