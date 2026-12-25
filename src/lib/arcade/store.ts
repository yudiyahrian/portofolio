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

let save: ArcadeSave | null = null;
const listeners = new Set<() => void>();

function load(): ArcadeSave {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!stored) return FRESH;
    const strings = (list: unknown) =>
      Array.isArray(list) ? list.filter((item): item is string => typeof item === "string") : [];
    return {
      coins: Number.isInteger(stored.coins) && stored.coins >= 0 ? stored.coins : FRESH.coins,
      plushies: strings(stored.plushies),
      snacks: strings(stored.snacks),
      sound: stored.sound === true,
    };
  } catch {
    return FRESH; // storage is blocked or damaged: start over
  }
}

export function readSave(): ArcadeSave {
  save ??= load();
  return save;
}

function write(next: ArcadeSave) {
  save = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked: the game still works until the tab closes
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    save = load();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", fromOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromOtherTab);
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
