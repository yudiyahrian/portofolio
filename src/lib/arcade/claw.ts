/**
 * The claw machine's physics, measured in canvas pixels. There is no drawing and
 * no React in here, so the same rules run in the browser and in tests.
 */

export const WIDTH = 164;
export const HEIGHT = 132;
export const FLOOR = 126;
export const RAIL = 7;
export const RADIUS = 9.5; // a plushie is a soft ball about 19px wide
export const CHUTE = 30; // width of the prize chute on the left
export const WALL = 3; // thickness of the glass between the chute and the pile
export const WALL_TOP = 84;

const PARK = 15; // above the middle of the chute
const REST = 27; // claw height while it travels
const LOWEST = FLOOR - 20;
const REACH = 10.5; // how far off-center the claw can still touch a plushie
const FIRM = 3.5; // closer than this and the grip never slips
const GRAVITY = 520;
const STEP = 1 / 120;
const NOTCH = 6; // the motor ticks once every so many pixels

export type Phase = "idle" | "aim" | "drop" | "grab" | "lift" | "carry" | "release";
export type ClawSound = "motor" | "grab" | "fall" | "land";

export interface Plushie {
  id: string;
  x: number;
  y: number;
  px: number; // previous position: speed is the difference (Verlet)
  py: number;
  angle: number;
  spin: number;
}

export class ClawGame {
  plushies: Plushie[] = [];
  phase: Phase = "idle";
  /** Position of the carriage on the rail, and how far the claw hangs below it. */
  x = PARK;
  y = REST;
  swing = 0;
  /** 0 = open, 1 = closed */
  grip = 0;
  held: Plushie | null = null;
  /** -1 left, 0 stop, 1 right */
  input = 0;
  /** What fell down the chute during this turn. */
  won: string[] = [];
  /** Called when there is something to hear */
  onSound: (sound: ClawSound) => void = () => {};

  private velocity = 0;
  private swingSpeed = 0;
  private nudge = 0;
  private offset = { x: 0, y: 0 };
  private reach: { plushie: Plushie; offCenter: number } | null = null;
  private timer = 0;
  private slipAfter = Infinity;
  private spare = 0;
  private stillFor = 0;
  private travel = 0;

  constructor(
    ids: string[],
    private canSwing = true,
    private random: () => number = Math.random,
  ) {
    this.fill(ids);
  }

  /** Pour the plushies in and let the pile settle before anyone sees it. */
  fill(ids: string[]) {
    // Every now and then, one rolls over the glass into the chute. Then pour them in again.
    for (let tries = 0; tries < 5; tries++) {
      this.pour(ids);
      if (this.plushies.length === ids.length && this.plushies.every((p) => p.x > CHUTE + WALL)) break;
    }
    this.won = [];
  }

  private pour(ids: string[]) {
    const order = [...ids];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const left = CHUTE + WALL + RADIUS;
    const room = WIDTH - RADIUS - left;
    this.plushies = order.map((id, i) => {
      // An unfinished row goes to the middle. Next to the glass, a high one would roll into the chute.
      const inRow = Math.min(6, order.length - Math.floor(i / 6) * 6);
      const place = inRow === 6 ? (i % 6) / 5 : ((i % 6) + 0.5) / inRow;
      const x = left + place * room + (this.random() - 0.5) * 4;
      const y = FLOOR - RADIUS - Math.floor(i / 6) * 24 - this.random() * 6;
      return { id, x, y, px: x, py: y, angle: (this.random() - 0.5) * 0.8, spin: 0 };
    });
    for (let i = 0, still = 0; i < 1200 && still < 60; i++) {
      this.movePlushies();
      still = this.settled ? still + 1 : 0;
    }
    for (const p of this.plushies) {
      p.px = p.x;
      p.py = p.y;
    }
  }

  private get settled() {
    return this.plushies.every((p) => Math.abs(p.x - p.px) + Math.abs(p.y - p.py) < 0.03);
  }

  get clawX() {
    return this.x + Math.sin(this.swing) * (this.y - RAIL);
  }

  /** True once nothing moves any more, so the drawing loop can rest. */
  get asleep() {
    return this.phase === "idle" && this.stillFor > 1 && this.settled;
  }

  get steady() {
    return Math.abs(this.velocity) < 1 && Math.abs(this.swing) < 0.02 && this.nudge === 0;
  }

  /** The plushie the claw would land on if it dropped now. */
  get target(): Plushie | null {
    let top: Plushie | null = null;
    for (const p of this.plushies) {
      if (Math.abs(p.x - this.clawX) < REACH && (!top || p.y < top.y)) top = p;
    }
    return top;
  }

  start() {
    if (this.phase !== "idle") return;
    this.won = [];
    this.stillFor = 0;
    this.next("aim");
  }

  drop() {
    // A double tap on the start button shouldn't throw the turn away
    if (this.phase !== "aim" || this.timer < 0.35) return;
    this.input = 0;
    this.nudge = 0;
    this.phase = "drop";
  }

  /** A single small step, for people who press the arrows with a keyboard or switch. */
  tap(direction: number) {
    if (this.phase === "aim") this.nudge = direction * 6;
  }

  advance(seconds: number) {
    this.spare = Math.min(this.spare + seconds, 0.1);
    while (this.spare >= STEP) {
      this.spare -= STEP;
      this.step();
    }
  }

  private step() {
    this.moveClaw();
    this.movePlushies();
    if (this.phase === "idle") this.stillFor += STEP;
  }

  // ── Claw ───────────────────────────────────────────────────────────────────

  private moveClaw() {
    const from = this.x + this.y;
    let goal = 0;
    if (this.phase === "aim") {
      goal = this.input * 52;
      if (this.nudge) {
        const move = Math.sign(this.nudge) * Math.min(Math.abs(this.nudge), 30 * STEP);
        this.x += move;
        this.nudge -= move;
      }
    } else if (this.phase === "carry") {
      goal = this.x > PARK + 4 ? -58 : -14;
    }

    const before = this.velocity;
    this.velocity += Math.max(-300 * STEP, Math.min(300 * STEP, goal - this.velocity));
    this.x += this.velocity * STEP;
    if (this.x < PARK || this.x > WIDTH - RADIUS) {
      this.x = Math.max(PARK, Math.min(WIDTH - RADIUS, this.x));
      this.velocity = 0;
    }

    if (this.canSwing) {
      const length = this.y - RAIL;
      const push = ((this.velocity - before) / STEP) * 0.55;
      this.swingSpeed += (-(GRAVITY * Math.sin(this.swing) + push) / length - this.swingSpeed * 2.6) * STEP;
      this.swing += this.swingSpeed * STEP;
    }

    this.timer += STEP;
    switch (this.phase) {
      case "drop": {
        this.y += 64 * STEP;
        const touching = this.plushies.some(
          (p) => Math.abs(p.x - this.clawX) < RADIUS && p.y - RADIUS <= this.y + 5,
        );
        if (touching || this.y >= LOWEST) {
          this.reach = this.withinReach(); // judged before the fingers pull it in
          this.next("grab");
          this.onSound("grab");
        }
        break;
      }
      case "grab":
        this.grip = Math.min(1, this.timer / 0.35);
        if (this.timer > 0.45) {
          if (this.reach) this.hold(this.reach.plushie, this.reach.offCenter);
          this.next("lift");
        }
        break;
      case "lift":
        this.y -= 52 * STEP;
        if (this.y <= REST) {
          this.y = REST;
          this.next("carry");
        }
        break;
      case "carry":
        if (this.x <= PARK && Math.abs(this.swing) < 0.12) {
          this.next("release");
          this.onSound("grab");
        }
        break;
      case "release":
        this.grip = Math.max(0, 1 - this.timer / 0.2);
        if (this.held && this.timer > 0.1) this.letGo();
        if (this.timer > 1 && (this.timer > 3 || !this.plushies.some((p) => p.x < CHUTE && p.y > RAIL))) {
          this.next("idle");
        }
        break;
    }

    this.travel += Math.abs(this.x + this.y - from);
    if (this.travel > NOTCH) {
      this.travel = 0;
      this.onSound("motor");
    }

    if (this.held) {
      const p = this.held;
      p.px = p.x;
      p.py = p.y;
      p.x = this.clawX + this.offset.x;
      p.y = this.y + 12 + this.offset.y;
      p.spin = 0;
      p.angle += (this.swing * 0.6 - p.angle) * 6 * STEP;
      if (this.phase !== "grab") this.slipAfter -= STEP;
      if (this.slipAfter <= 0) {
        this.letGo();
        this.onSound("fall");
      }
    }
  }

  private next(phase: Phase) {
    this.phase = phase;
    this.timer = 0;
  }

  private withinReach() {
    let best: { plushie: Plushie; offCenter: number } | null = null;
    for (const p of this.plushies) {
      const offCenter = Math.abs(p.x - this.clawX);
      const height = p.y - (this.y + 12);
      if (offCenter < (best?.offCenter ?? REACH) && height > -8 && height < 10) {
        best = { plushie: p, offCenter };
      }
    }
    return best;
  }

  private hold(p: Plushie, offCenter: number) {
    this.held = p;
    this.offset = { x: (p.x - this.clawX) * 0.6, y: Math.max(0, p.y - (this.y + 12)) * 0.4 + 2 };
    // Near the center is always safe. The further off, the likelier it slips on the way up.
    const risk = (offCenter - FIRM) / (REACH - FIRM);
    this.slipAfter = this.random() < risk ? 0.25 + this.random() * 1.2 : Infinity;
  }

  private letGo() {
    const p = this.held;
    if (!p) return;
    p.px = p.x - this.velocity * STEP * 0.5;
    p.py = p.y;
    p.spin = (this.random() - 0.5) * 5;
    this.held = null;
    this.slipAfter = Infinity;
  }

  // ── Pile ───────────────────────────────────────────────────────────────────

  private movePlushies() {
    for (const p of this.plushies) {
      if (p === this.held) continue;
      const vx = (p.x - p.px) * 0.996;
      const vy = (p.y - p.py) * 0.996;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + GRAVITY * STEP * STEP;
    }

    const tips = this.phase === "drop" || this.phase === "grab" ? this.fingertips() : [];
    for (let round = 0; round < 6; round++) {
      for (const p of this.plushies) {
        if (p === this.held) continue;
        for (const other of this.plushies) {
          if (other === p) continue;
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const gap = Math.hypot(dx, dy) || 0.01;
          if (gap >= RADIUS * 2) continue;
          const push = (RADIUS * 2 - gap) / gap / (other === this.held ? 1 : 2);
          p.x += dx * push;
          p.y += dy * push;
          if (other !== this.held) {
            other.x -= dx * push;
            other.y -= dy * push;
          }
        }
        for (const tip of tips) {
          // Fingers slide between plushies, so they only push sideways
          if (Math.abs(p.y - tip.y) < RADIUS && Math.abs(p.x - tip.x) < RADIUS * 0.6) {
            p.x += (Math.sign(p.x - tip.x) || 1) * 0.05;
          }
        }
        this.keepInside(p);
      }
    }

    for (let i = this.plushies.length - 1; i >= 0; i--) {
      const p = this.plushies[i];
      if (p === this.held) continue;
      const vx = p.x - p.px;
      const vy = p.y - p.py;
      if (Math.abs(vx) + Math.abs(vy) < 0.03) {
        p.px = p.x;
        p.py = p.y;
      } else if (Math.abs(vy) < 0.4) {
        p.px = p.x - vx * 0.9; // rub against what it touches
        p.spin += (vx / STEP / RADIUS) * 0.25;
      }
      // Weighted at the bottom, so plushies roll a little and come back upright
      p.spin += (-Math.sin(p.angle) * 26 - p.spin * 7) * STEP;
      p.angle += p.spin * STEP;

      if (p.y > HEIGHT + RADIUS * 2) {
        this.won.push(p.id);
        this.onSound("land");
        this.plushies.splice(i, 1);
      }
    }
  }

  private keepInside(p: Plushie) {
    p.x = Math.max(RADIUS, Math.min(WIDTH - RADIUS, p.x));
    if (p.x > CHUTE + WALL / 2) p.y = Math.min(p.y, FLOOR - RADIUS);

    const nearX = Math.max(CHUTE, Math.min(CHUTE + WALL, p.x));
    const nearY = Math.max(WALL_TOP, p.y);
    const dx = p.x - nearX;
    const dy = p.y - nearY;
    const gap = Math.hypot(dx, dy);
    if (gap >= RADIUS) return;
    if (gap < 0.01) {
      p.x = p.x < CHUTE + WALL / 2 ? CHUTE - RADIUS : CHUTE + WALL + RADIUS;
    } else {
      p.x += (dx / gap) * (RADIUS - gap);
      p.y += (dy / gap) * (RADIUS - gap);
    }
  }

  /** Where the two fingertips are, kept inside the glass. */
  fingertips(): { x: number; y: number }[] {
    const closed = this.held ? Math.min(this.grip, 0.55) : this.grip;
    const spread = 13 - closed * 10;
    const y = this.y + 17 + closed * 2;
    const left = this.y + 17 > WALL_TOP && this.clawX > CHUTE ? CHUTE + WALL + 1 : 1;
    return [
      { x: Math.max(left, this.clawX - spread), y },
      { x: Math.min(WIDTH - 2, this.clawX + spread), y },
    ];
  }
}
