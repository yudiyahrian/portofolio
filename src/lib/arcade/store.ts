"use client";

import { useSyncExternalStore } from "react";

/** Coins, prizes and whether the sound is on. They stay in the visitor's own browser. */
export interface ArcadeSave {
  coins: number;
  plushies: string[];
  snacks: string[];
  sound: boolean;
}

const KEY = "yudiya-arcade";
const FRESH: ArcadeSave = { coins: 3, plushies: [], snacks: [], sound: false };

const listeners = new Set<() => void>();

let save = FRESH;
let text: string | null = null; // What the browser has stored for this save

function parse(stored: string | null): ArcadeSave {
  try {
    const saved = JSON.parse(stored ?? "null");
    if (!saved) return FRESH;
    const strings = (list: unknown) =>
      Array.isArray(list) ? list.filter((item): item is string => typeof item === "string") : [];
    return {
      coins: Number.isInteger(saved.coins) && saved.coins >= 0 ? saved.coins : FRESH.coins,
      plushies: strings(saved.plushies),
      snacks: strings(saved.snacks),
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

/** Takes one coin. Returns false when there are none left. */
export function spendCoin(): boolean {
  const current = readSave();
  if (current.coins < 1) return false;
  write({ ...current, coins: current.coins - 1 });
  return true;
}

/** Puts a prize on the shelf. Returns true when it is a new one. */
export function collect(shelf: "plushies" | "snacks", id: string): boolean {
  const current = readSave();
  if (current[shelf].includes(id)) return false;
  write({ ...current, [shelf]: [...current[shelf], id] });
  return true;
}
