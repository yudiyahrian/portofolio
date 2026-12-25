import { CHUTE, FLOOR, HEIGHT, RAIL, WALL, WALL_TOP, WIDTH, type ClawGame } from "@/lib/arcade/claw";

const INK = "#1a1c2c";

type Point = [number, number];

/** A hard-edged line. The canvas's own lines are blurry at this size. */
function line(ctx: CanvasRenderingContext2D, from: Point, to: Point, size: number, color: string) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]))));
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    const x = from[0] + ((to[0] - from[0]) * i) / steps;
    const y = from[1] + ((to[1] - from[1]) * i) / steps;
    ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
  }
}

/** Everything behind the glass that never moves. */
export function drawBackdrop(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const box = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  box("#1b2559", 0, 0, WIDTH, HEIGHT);
  for (let y = 4; y < HEIGHT; y += 8) {
    for (let x = (y / 4) % 4 === 1 ? 4 : 8; x < WIDTH; x += 8) box("#2a3672", x, y, 1, 1);
  }
  box("#64748b", 0, RAIL - 3, WIDTH, 3);
  box("#cbd5e1", 0, RAIL - 3, WIDTH, 1);

  // Floor under the pile
  box("#475a94", CHUTE + WALL, FLOOR, WIDTH, HEIGHT - FLOOR);
  box("#8fa3e0", CHUTE + WALL, FLOOR, WIDTH, 1);

  // Prize chute, with an arrow pointing down
  box("#0b1026", 0, WALL_TOP, CHUTE, HEIGHT);
  for (let i = 0; i < CHUTE; i += 6) box("#facc15", i, WALL_TOP, 3, 2);
  for (let i = 0; i < 6; i++) box("#facc15", 9 + i, 108 + i, 12 - i * 2, 1);
  box("#facc15", 13, 100, 4, 8);
  return canvas;
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  backdrop: HTMLCanvasElement,
  sheet: HTMLImageElement,
  sprites: Map<string, number>,
  game: ClawGame,
) {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(backdrop, 0, 0);

  const plushie = (p: ClawGame["plushies"][number]) => {
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y));
    ctx.rotate(Math.round(p.angle * 8) / 8);
    ctx.drawImage(sheet, (sprites.get(p.id) ?? 0) * 20, 0, 20, 20, -10, -10, 20, 20);
    ctx.restore();
  };

  // A dotted line shows where the claw will come down
  if (game.phase === "aim") {
    const bottom = game.target ? game.target.y - 10 : FLOOR;
    ctx.fillStyle = "#facc15";
    for (let y = game.y + 22; y < bottom; y += 5) ctx.fillRect(Math.round(game.clawX), Math.round(y), 1, 2);
  }

  for (const p of game.plushies) if (p !== game.held) plushie(p);

  // Glass wall between the chute and the pile
  ctx.fillStyle = "rgba(203, 213, 225, 0.55)";
  ctx.fillRect(CHUTE, WALL_TOP, WALL, HEIGHT);
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(CHUTE, WALL_TOP, WALL, 1);

  // Claw: carriage, cable, then the hub and fingers tilted by the swing
  const hub: Point = [game.clawX, game.y];
  const sin = Math.sin(game.swing);
  const cos = Math.cos(game.swing);
  const at = (dx: number, dy: number): Point => [hub[0] + dx * cos + dy * sin, hub[1] - dx * sin + dy * cos];

  line(ctx, [game.x, RAIL], hub, 1, "#cbd5e1");
  const cart = Math.round(game.x);
  ctx.fillStyle = INK;
  ctx.fillRect(cart - 7, RAIL - 6, 14, 8);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(cart - 6, RAIL - 5, 12, 6);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(cart - 6, RAIL - 1, 12, 2);

  if (game.held) plushie(game.held);

  const tips = game.fingertips();
  const closed = game.held ? Math.min(game.grip, 0.55) : game.grip;
  for (const [size, color] of [[4, INK], [2, "#f1f5f9"]] as const) {
    tips.forEach((tip, i) => {
      const side = i === 0 ? -1 : 1;
      const elbow = at(side * (12 - closed * 2), 8);
      line(ctx, at(side * 4, 0), elbow, size, color);
      line(ctx, elbow, [tip.x + (tip.y - hub[1]) * sin, tip.y], size, color);
    });
    const [x, y] = at(0, -1);
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x - 3 - size / 2), Math.round(y - 1 - size / 2), 6 + size, 3 + size);
  }

  // Light on the glass
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  for (let y = 0; y < HEIGHT; y++) {
    ctx.fillRect(108 - Math.floor(y / 2), y, 14, 1);
    ctx.fillRect(130 - Math.floor(y / 2), y, 5, 1);
  }
}
