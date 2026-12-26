"use client";

import { useSyncExternalStore } from "react";

/** Everything the arcade remembers. It stays in the visitor's own browser. */
export interface ArcadeSave {
  coins: number;
  plushies: string[];
  snacks: string[];
  /** Questions of the quiz that were answered right */
  answers: string[];
  /** Most bugs in one round of Bug Squash */
  record: number;
  sound: boolean;
}

const KEY = "yudiya-arcade";
const FRESH: ArcadeSave = { coins: 3, plushies: [], snacks: [], answers: [], record: 0, sound: false };

const listeners = new Set<() => void>();

let save = FRESH;
let text: string | null = null; // What the browser has stored for this save

function parse(stored: string | null): ArcadeSave {
  try {
    const saved = JSON.parse(stored ?? "null");
    if (!saved) return FRESH;
    const strings = (list: unknown) =>
      Array.isArray(list) ? list.filter((item): item is string => typeof item === "string") : [];
    const count = (number: unknown, otherwise: number) =>
      Number.isInteger(number) && Number(number) >= 0 ? Number(number) : otherwise;
    return {
      coins: count(saved.coins, FRESH.coins),
      plushies: strings(saved.plushies),
      snacks: strings(saved.snacks),
      answers: strings(saved.answers),
      record: count(saved.record, FRESH.record),
      sound: saved.sound === true,
    };
  } catch {
    return FRESH; // damaged: start over
  }
}

/** Looks at what is stored every time, because the board at /dimeboard spends the same coins. */
export function readSave(): ArcadeSave {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored !== text) {
      save = parse(stored);
      text = stored;
    }
  } catch {
    // Storage is blocked: the games still work until the tab closes
  }
  return save;
}

function write(next: ArcadeSave) {
  save = next;
  try {
    const stored = JSON.stringify(next);
    localStorage.setItem(KEY, stored);
    text = stored;
  } catch {
    // See above
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Coins were won or spent in another tab, or on the board while the browser kept this page for the back button
  window.addEventListener("storage", listener);
  window.addEventListener("pageshow", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
    window.removeEventListener("pageshow", listener);
  };
}

export function useArcadeSave(): ArcadeSave {
  return useSyncExternalStore(subscribe, readSave, () => FRESH);
}

export function setSound(sound: boolean) {
  write({ ...readSave(), sound });
}

export function addCoins(amount: number) {
  const current = readSave();
  write({ ...current, coins: current.coins + amount });
}

export function setRecord(record: number) {
  write({ ...readSave(), record });
}

/** Takes one coin. Returns false when there are none left. */
export function spendCoin(): boolean {
  const current = readSave();
  if (current.coins < 1) return false;
  write({ ...current, coins: current.coins - 1 });
  return true;
}

/** Puts something into one of the collections. Returns true when it is a new one. */
export function collect(shelf: "plushies" | "snacks" | "answers", id: string): boolean {
  const current = readSave();
  if (current[shelf].includes(id)) return false;
  write({ ...current, [shelf]: [...current[shelf], id] });
  return true;
}
