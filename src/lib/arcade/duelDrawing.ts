import { GROUND, RECOVER, SWING, WINDUP, type Duel, type Fighter, type Side } from "@/lib/arcade/duel";

/** duel-fighters.png: rows of 8 cells. In every cell the fighter looks right, with the feet at (x, y). */
const CELL = { width: 132, height: 86, x: 34, y: 85, perRow: 8 };

interface Swing {
  windup: number[];
  swing: number[];
  recover: number[];
}

interface Poses {
  idle: number[];
  run: number[];
  jump: number[];
  fall: number[];
  hurt: number[];
  down: number[];
  swings: [Swing, Swing];
}

/** Which cells of the sheet belong to which movement: first red, then blue. */
const POSES: [Poses, Poses] = [
  {
    idle: [0, 1, 2, 3, 4, 5, 6, 7],
    run: [8, 9, 10, 11, 12, 13, 14, 15],
    jump: [16, 17],
    fall: [18, 19],
    hurt: [32, 33, 34, 35],
    down: [36, 37, 38, 39, 40, 41],
    swings: [
      { windup: [20, 21, 22, 23], swing: [24, 25], recover: [23, 22] },
      { windup: [26, 27, 28, 29], swing: [30, 31], recover: [23, 22] },
    ],
  },
  {
    idle: [42, 43, 44, 45],
    run: [46, 47, 48, 49, 50, 51, 52, 53],
    jump: [54, 55],
    fall: [56, 57],
    hurt: [66, 67, 68],
    down: [69, 70, 71, 72, 73, 74, 75],
    swings: [
      { windup: [58], swing: [59], recover: [60, 61] },
      { windup: [62], swing: [63], recover: [64, 65] },
    ],
  },
];

/** The blue sword is drawn shorter than the red one: a step forward makes both reach equally far. */
const STEP: [number, number] = [0, 14];

function stepOf(side: Side, { act, tick }: Fighter): number {
  if (act !== "swing") return 0;
  const strike = WINDUP + SWING;
  const part = tick < WINDUP ? tick / WINDUP : tick < strike ? 1 : Math.max(0, 1 - (tick - strike) / (RECOVER / 2));
  return STEP[side] * part;
}

/** Plays the cells once, spread over the given number of ticks, and stays on the last one. */
const once = (cells: number[], tick: number, ticks: number) =>
  cells[Math.min(cells.length - 1, Math.floor((tick / ticks) * cells.length))];

const loop = (cells: number[], tick: number, ticksPerCell: number) =>
  cells[Math.floor(tick / ticksPerCell) % cells.length];

function cellOf(side: Side, fighter: Fighter, tick: number): number {
  const poses = POSES[side];
  if (fighter.act === "down") return once(poses.down, fighter.tick, 42);
  if (fighter.act === "hurt") return once(poses.hurt, fighter.tick, 24);
  if (fighter.act === "clash") return poses.hurt[0];
  if (fighter.act === "swing") {
    const cells = poses.swings[fighter.kind];
    if (fighter.tick < WINDUP) return once(cells.windup, fighter.tick, WINDUP);
    if (fighter.tick < WINDUP + SWING) return once(cells.swing, fighter.tick - WINDUP, SWING);
    return once(cells.recover, fighter.tick - WINDUP - SWING, RECOVER);
  }
  if (fighter.y > 0) return loop(fighter.vy > 0 ? poses.jump : poses.fall, tick, 5);
  if (fighter.vx !== 0) {
    // Walking backwards is the same walk, played backwards
    return loop(fighter.vx * fighter.face > 0 ? poses.run : [...poses.run].reverse(), tick, 5);
  }
  return loop(poses.idle, tick, side === 0 ? 7 : 10);
}

const loaded = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0;

/** Draws the fight. It loads its own pictures. */
export class DuelPainter {
  private stage = new Image();
  private sheet = new Image();
  private white: HTMLCanvasElement | null = null;
  private tick = 0;

  /** `calm` leaves out the flashes, for visitors who asked for less motion. */
  constructor(private ctx: CanvasRenderingContext2D, private calm: boolean) {
    this.stage.src = "/images/arcade/duel-stage.png";
    this.sheet.src = "/images/arcade/duel-fighters.png";
  }

  draw(duel: Duel) {
    const { ctx } = this;
    if (!this.calm || duel.phase !== "menu") this.tick = duel.tick;
    if (loaded(this.stage)) ctx.drawImage(this.stage, 0, 0);
    if (!loaded(this.sheet)) return;

    duel.fighters.forEach((fighter, side) => this.shadow(fighter.x + fighter.face * stepOf(side as Side, fighter), fighter.y));
    // Whoever swings is in front
    const order: Side[] = duel.fighters[0].act === "swing" ? [1, 0] : [0, 1];
    for (const side of order) this.fighter(side, duel.fighters[side]);
    for (const spark of duel.sparks) this.spark(spark.x, GROUND - spark.y, spark.age, spark.kind);
    if (duel.alone && (duel.phase === "ready" || (duel.phase === "fight" && duel.timer < 60))) this.arrow(duel.fighters[0]);
  }

  /** Points at the fighter you play */
  private arrow(fighter: Fighter) {
    const { ctx } = this;
    const x = Math.round(fighter.x);
    const y = Math.round(GROUND - fighter.y) - 68 + (Math.floor(this.tick / 15) % 2);
    ctx.fillStyle = "#1a1c2c";
    for (let i = 0; i < 6; i++) ctx.fillRect(x - 6 + i, y - 1 + i, 12 - i * 2, 2);
    ctx.fillStyle = "#ffd166";
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 4 + i, y + i, 8 - i * 2, 1);
  }

  private shadow(middle: number, height: number) {
    const half = Math.round(15 - height / 8);
    const x = Math.round(middle);
    this.ctx.fillStyle = "rgba(36, 16, 40, 0.45)";
    this.ctx.fillRect(x - half, GROUND, half * 2, 2);
    this.ctx.fillRect(x - half + 3, GROUND - 1, half * 2 - 6, 4);
  }

  private fighter(side: Side, fighter: Fighter) {
    const { ctx } = this;
    const cell = cellOf(side, fighter, this.tick);
    const flash = !this.calm && (fighter.act === "hurt" || fighter.act === "down") && fighter.tick === 0;
    ctx.save();
    ctx.translate(Math.round(fighter.x + fighter.face * stepOf(side, fighter)), Math.round(GROUND - fighter.y));
    ctx.scale(fighter.face, 1);
    if (fighter.safe > 0) ctx.globalAlpha = 0.6; // you can't hit it now
    ctx.drawImage(
      flash ? this.silhouette() : this.sheet,
      (cell % CELL.perRow) * CELL.width,
      Math.floor(cell / CELL.perRow) * CELL.height,
      CELL.width,
      CELL.height,
      -CELL.x,
      -CELL.y,
      CELL.width,
      CELL.height,
    );
    ctx.restore();
  }

  /** The same sheet in white, for the moment of a hit */
  private silhouette(): HTMLCanvasElement {
    if (this.white) return this.white;
    const canvas = document.createElement("canvas");
    canvas.width = this.sheet.naturalWidth;
    canvas.height = this.sheet.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(this.sheet, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return (this.white = canvas);
  }

  private spark(x: number, y: number, age: number, kind: "hit" | "clash") {
    const colors = kind === "hit" ? ["#ffffff", "#fde047", "#fb7185"] : ["#ffffff", "#a5f3fc", "#fde047"];
    const size = age < 8 ? 4 : age < 14 ? 3 : 2;
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + 0.3;
      const distance = 4 + age * (i % 2 ? 2.2 : 1.4);
      this.ctx.fillStyle = colors[i % 3];
      this.ctx.fillRect(
        Math.round(x + Math.cos(angle) * distance - size / 2),
        Math.round(y + Math.sin(angle) * distance - size / 2),
        size,
        size,
      );
    }
  }
}
