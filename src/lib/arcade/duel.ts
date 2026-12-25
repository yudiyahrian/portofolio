/**
 * The rules of Samurai Duel. There is no drawing and no React in here, so the same
 * rules run in the browser and in tests. Distances are canvas pixels, and time is
 * counted in ticks: 60 per second, however fast the screen is.
 */

import type { Level } from "@/lib/arcade/opponents";

export const WIDTH = 320;
export const HEIGHT = 180;
export const GROUND = 162; // where the feet stand
export const FULL_HEALTH = 100;
export const WINS_NEEDED = 2;

const TICKS = 60;
const ROUND_TIME = 60 * TICKS;
const READY_TIME = 75;
const AFTER_TIME = 150;

const WALK = 1.6;
const LEAP = 2;
const JUMP = 5.4;
const GRAVITY = 0.25;
const BODY = 10; // half the width of a fighter
const TALL = 48;
const WALL = 16; // the closest a fighter gets to the edge of the screen

const DAMAGE = 20;
const HURT = 24;
const SAFE = 20; // after that, nothing can hit you for a moment
const CLASH = 18;
const EARLY = 8; // a button pressed this many ticks too early still counts

// A swing, from pressing the button to being free again
export const WINDUP = 16; // the sword isn't out yet: a warning for the other fighter
export const SWING = 7; // now it can hit
export const RECOVER = 22; // after a miss you stand there, open. After a hit only half as long.
const STRIKE = WINDUP + SWING;
const SWISH = WINDUP - 4; // a swing is loudest a moment after its sound starts
export const REACH = 92; // from the middle of the body to the tip of the sword, the same for both
const TOP = 60; // how high a swing goes

export type Phase = "menu" | "ready" | "fight" | "after";
export type Act = "free" | "swing" | "hurt" | "clash" | "down";
export type Side = 0 | 1;
export type DuelSound = "round" | "fight" | "jump" | "swing" | "hit" | "clash" | "ko" | "time" | "blip";

export interface Fighter {
  x: number;
  y: number; // height above the ground
  vx: number;
  vy: number;
  face: 1 | -1;
  health: number;
  wins: number;
  act: Act;
  tick: number; // how long it has been doing that
  kind: 0 | 1; // which of its two swings
  landed: boolean; // this swing already hit something
  safe: number; // ticks in which nothing can hit it
}

export interface Spark {
  kind: "hit" | "clash";
  x: number;
  y: number;
  age: number;
}

interface Buttons {
  move: -1 | 0 | 1;
  jump: number; // ticks for which a press is still remembered
  attack: number;
}

interface Skill {
  notice: number; // ticks before it sees that you are swinging
  care: number; // how often it does something about it
  nerve: number; // how often it walks into your reach
  strike: number; // chance, every tick, that it swings once you are in its reach
  pause: [number, number]; // ticks between two decisions
}

/** Tuned with thousands of simulated matches: a beginner wins most of the easy ones and about half of the normal ones. */
const SKILLS: Record<Level, Skill> = {
  easy: { notice: 32, care: 0, nerve: 0.5, strike: 0.035, pause: [26, 58] },
  normal: { notice: 20, care: 0.6, nerve: 0.4, strike: 0.045, pause: [7, 19] },
  hard: { notice: 14, care: 0.8, nerve: 0.5, strike: 0.065, pause: [8, 16] },
};

const newFighter = (side: Side): Fighter => ({
  x: side === 0 ? 90 : WIDTH - 90,
  y: 0,
  vx: 0,
  vy: 0,
  face: side === 0 ? 1 : -1,
  health: FULL_HEALTH,
  wins: 0,
  act: "free",
  tick: 0,
  kind: 1,
  landed: false,
  safe: 0,
});

const inside = (x: number) => Math.min(WIDTH - WALL, Math.max(WALL, x));

export class Duel {
  fighters: [Fighter, Fighter] = [newFighter(0), newFighter(1)];
  phase: Phase = "menu";
  round = 1;
  /** Ticks left on the clock */
  clock = ROUND_TIME;
  /** How the last round ended */
  last: { winner: Side | null; knockout: boolean } | null = null;
  sparks: Spark[] = [];
  /** Ticks since the phase began */
  timer = 0;
  /** Ticks since the machine was switched on: the animations run on this */
  tick = 0;
  /** Called when there is something to hear, with the fighter it comes from */
  onSound: (sound: DuelSound, side?: Side) => void = () => {};

  private level: Level | null = null;
  private buttons = this.release();
  private freeze = 0; // a short stop that gives a hit its weight
  private spare = 0;
  private plan: "in" | "out" | "wait" = "wait";
  private rest = 0;
  private alert = false; // it saw this swing coming
  private eager = false; // you left yourself open

  constructor(private random: () => number = Math.random) {}

  get secondsLeft() {
    return Math.ceil(this.clock / TICKS);
  }

  get alone() {
    return this.level !== null;
  }

  /** The winner of the match, once somebody has enough rounds */
  get champion(): Side | null {
    const side = this.fighters.findIndex((f) => f.wins >= WINS_NEEDED);
    return side === -1 ? null : (side as Side);
  }

  /** Starts a match against the computer, or against a friend when there is no level. */
  start(level: Level | null) {
    this.level = level;
    this.buttons = this.release(); // the computer may still be holding one
    this.fighters = [newFighter(0), newFighter(1)];
    this.round = 1;
    this.beginRound();
  }

  /** Back to the menu in the middle of a fight */
  quit() {
    this.fighters = [newFighter(0), newFighter(1)];
    this.sparks = [];
    this.enter("menu");
  }

  steer(side: Side, move: -1 | 0 | 1) {
    this.buttons[side].move = move;
  }

  press(side: Side, button: "jump" | "attack") {
    this.buttons[side][button] = EARLY;
  }

  /** Moves the fight forward by this much real time. */
  advance(seconds: number) {
    const slow = this.phase === "after" && this.last?.knockout && this.timer < 36 ? 0.4 : 1;
    this.spare += Math.min(seconds, 0.1) * TICKS * slow;
    for (; this.spare >= 1; this.spare--) this.step();
  }

  private release(): [Buttons, Buttons] {
    return [
      { move: 0, jump: 0, attack: 0 },
      { move: 0, jump: 0, attack: 0 },
    ];
  }

  private enter(phase: Phase) {
    this.phase = phase;
    this.timer = 0;
    if (phase === "ready") this.onSound("round");
    if (phase === "fight") this.onSound("fight");
  }

  private beginRound() {
    this.fighters = this.fighters.map((f, i) => ({ ...newFighter(i as Side), wins: f.wins })) as [Fighter, Fighter];
    this.clock = ROUND_TIME;
    this.sparks = [];
    this.freeze = 0;
    this.plan = "wait";
    this.eager = false;
    this.rest = 0;
    this.enter("ready");
  }

  private endRound(winner: Side | null, knockout: boolean) {
    this.last = { winner, knockout };
    if (winner !== null) this.fighters[winner].wins++;
    this.enter("after");
  }

  private step() {
    this.tick++;
    this.sparks = this.sparks.filter((spark) => ++spark.age < 20);
    if (this.freeze > 0) {
      this.freeze--;
      return;
    }
    this.timer++;

    if (this.phase === "ready" && this.timer >= READY_TIME) {
      this.enter("fight");
    } else if (this.phase === "after" && this.timer >= AFTER_TIME) {
      if (this.champion === null) {
        this.round++;
        this.beginRound();
      } else {
        this.enter("menu");
      }
    }

    if (this.phase === "fight" && this.level) this.think(SKILLS[this.level]);
    this.move(0);
    this.move(1);
    this.keepApart();

    if (this.phase === "fight") {
      this.strike();
      if (this.phase === "fight") this.countDown();
    }
  }

  private countDown() {
    this.clock--;
    if (this.clock <= 0) {
      const [a, b] = this.fighters;
      this.onSound("time");
      this.endRound(a.health === b.health ? null : a.health > b.health ? 0 : 1, false);
    } else if (this.clock <= 5 * TICKS && this.clock % TICKS === 0) {
      this.onSound("blip");
    }
  }

  private move(side: Side) {
    const me = this.fighters[side];
    const other = this.fighters[1 - side];
    const buttons = this.buttons[side];
    const recover = me.landed ? RECOVER / 2 : RECOVER;
    const busyFor = { free: 0, swing: STRIKE + recover, hurt: HURT, clash: CLASH, down: Infinity };

    me.tick++;
    if (me.safe > 0) me.safe--;
    if (me.act !== "free" && me.tick >= busyFor[me.act]) {
      if (me.act === "hurt") me.safe = SAFE;
      this.act(me, "free");
    }
    if (me.act === "swing" && me.tick === SWISH) this.onSound("swing", side);

    const fighting = this.phase === "fight";
    const facing = other.x === me.x ? me.face : other.x > me.x ? 1 : -1;
    if (fighting && me.act === "free") {
      if (buttons.attack > 0) {
        buttons.attack = 0;
        me.face = facing;
        me.kind = me.kind === 0 ? 1 : 0;
        me.landed = false;
        this.act(me, "swing");
      } else if (buttons.jump > 0 && me.y === 0) {
        buttons.jump = 0;
        me.vy = JUMP;
        this.onSound("jump", side);
      }
    }
    buttons.jump = Math.max(0, buttons.jump - 1);
    buttons.attack = Math.max(0, buttons.attack - 1);

    const flying = me.y > 0 || me.vy > 0;
    if (me.act === "free") {
      me.vx = fighting ? buttons.move * (flying ? LEAP : WALK) : 0;
      if (!flying) me.face = facing;
    } else if (me.act === "swing") {
      // You can't walk while you swing. But if you were too far away, holding forward brings you closer
      // right after it, so tapping attack very fast doesn't keep you in the same place forever.
      const tooFar = Math.abs(other.x - me.x) > REACH + BODY;
      if (!flying) me.vx = tooFar && me.tick >= STRIKE && buttons.move === me.face ? (me.face * WALK) / 2 : 0;
    } else {
      me.vx *= 0.88; // pushed back, sliding to a stop
    }

    me.x = inside(me.x + me.vx);
    if (flying) {
      me.y = Math.max(0, me.y + me.vy);
      me.vy = me.y === 0 ? 0 : me.vy - GRAVITY;
    }
  }

  private act(me: Fighter, act: Act) {
    me.act = act;
    me.tick = 0;
  }

  /** Two fighters can't stand in the same place, but one can jump over the other. */
  private keepApart() {
    const [a, b] = this.fighters;
    if (a.act === "down" || b.act === "down" || Math.abs(a.y - b.y) > 30) return;
    const overlap = BODY * 2 - Math.abs(a.x - b.x);
    if (overlap <= 0) return;
    const push = (Math.min(overlap, 6) / 2) * (a.x <= b.x ? 1 : -1);
    a.x = inside(a.x - push);
    b.x = inside(b.x + push);
  }

  /** Is the sword of this fighter out, and is the other one in the way? */
  private touches(side: Side): boolean {
    const me = this.fighters[side];
    const other = this.fighters[1 - side];
    if (me.act !== "swing" || me.landed || me.tick < WINDUP || me.tick >= STRIKE) return false;
    if (other.act === "hurt" || other.act === "down" || other.safe > 0) return false;
    const ahead = (other.x - me.x) * me.face;
    return ahead >= -BODY && ahead <= REACH + BODY && other.y < me.y + TOP && other.y + TALL > me.y;
  }

  private strike() {
    const touching: Side[] = ([0, 1] as Side[]).filter((side) => this.touches(side));
    if (touching.length === 0) return;

    const [a, b] = this.fighters;
    const armed = this.fighters.every((f) => f.act === "swing" && f.tick >= WINDUP - 4 && f.tick < STRIKE);
    if (armed && a.face !== b.face) {
      // Two swords at the same moment: they bounce off each other
      for (const f of this.fighters) {
        f.vx = -f.face * 3;
        this.act(f, "clash");
      }
      this.sparks.push({ kind: "clash", x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 34, age: 0 });
      this.freeze = 6;
      this.onSound("clash");
      return;
    }

    const side = touching[0];
    const me = this.fighters[side];
    const other = this.fighters[1 - side];
    me.landed = true;
    other.health = Math.max(0, other.health - DAMAGE);
    other.face = me.face === 1 ? -1 : 1;
    other.vx = me.face * 3.2;
    this.act(other, other.health > 0 ? "hurt" : "down");
    this.sparks.push({ kind: "hit", x: other.x, y: other.y + 32, age: 0 });
    this.freeze = other.health > 0 ? 6 : 14;
    if (other.health > 0) {
      this.onSound("hit", (1 - side) as Side);
    } else {
      this.onSound("ko");
      this.endRound(side, true);
    }
  }

  /** The computer plays blue. It has the same buttons as you, and sees your swing as late as a person would. */
  private think(skill: Skill) {
    const [you, me] = this.fighters;
    const buttons = this.buttons[1];
    const gap = Math.abs(you.x - me.x);
    const toward = you.x >= me.x ? 1 : -1;
    const away = toward === 1 ? -1 : 1;
    const cornered = me.x <= WALL || me.x >= WIDTH - WALL;
    const reach = REACH + BODY;

    if (you.act === "swing") {
      if (you.tick === 1) this.alert = this.random() < skill.care;
      if (this.alert && you.tick >= skill.notice) {
        const left = STRIKE - you.tick; // ticks until your sword is gone
        const tooFar = gap - reach > left * WALK;
        if (left <= 0 || tooFar) {
          // You missed: run in and answer before you can swing again
          this.plan = "in";
          this.eager = true;
          this.rest = 30;
        } else if (!cornered) {
          this.plan = "out";
          this.rest = left;
        }
      }
    }

    if (--this.rest <= 0) {
      const [least, most] = skill.pause;
      this.rest = least + Math.floor(this.random() * (most - least));
      this.eager = false;
      const dice = this.random();
      if (gap > reach + 24) this.plan = dice < 0.85 ? "in" : "wait";
      else if (dice < skill.nerve) this.plan = "in";
      else this.plan = dice < skill.nerve + (1 - skill.nerve) / 2 && !cornered ? "out" : "wait";
      if (this.plan === "in" && gap > 60 && this.random() < 0.08) buttons.jump = EARLY;
    }

    const open = me.act === "free" && you.safe === 0 && you.act !== "hurt" && gap <= reach - 4;
    if (open && this.plan !== "out" && this.random() < (this.eager ? 0.5 : skill.strike)) {
      buttons.attack = 1;
      this.eager = false;
    }
    buttons.move = this.plan === "in" && gap > 40 ? toward : this.plan === "out" ? away : 0;
  }
}
