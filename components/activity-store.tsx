"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  character,
  eggs as seedEggs,
  habitLogs,
  habitProgress,
  habitRewards,
  habitTotalsFrom,
  isHabitRewardUnlocked,
  type CosmeticSlot,
  type Egg,
  type EquippedSlots,
  type Habit,
  type HabitLogEntry,
  type HabitReward,
  type HabitTotals,
} from "@/lib/data";

type ActivitySnapshot = {
  totals: HabitTotals;
  eggs: Egg[];
  logs: HabitLogEntry[];
  equipped: EquippedSlots;
};

const STORAGE_KEY = "perks4vish-demo";

const habitIds: Habit[] = [
  "miles-walked",
  "sleep-hours",
  "food-logs",
  "water-intake",
  "annual-checkup",
  "flu-shot",
];

const slotIds: CosmeticSlot[] = [
  "shirt",
  "pants",
  "shoes",
  "hat",
  "costume",
  "background",
];

function createSeed(): ActivitySnapshot {
  return {
    totals: habitTotalsFrom(habitProgress),
    eggs: seedEggs.map((egg) => ({ ...egg })),
    logs: habitLogs.map((entry) => ({ ...entry })),
    equipped: { ...character.equipped },
  };
}

const serverSnapshot = createSeed();
let snapshot: ActivitySnapshot = serverSnapshot;
let storageRead = false;

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseSnapshot(raw: string): ActivitySnapshot | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || value.version !== 1) return null;
    if (!isRecord(value.totals) || !isRecord(value.equipped)) return null;
    if (!Array.isArray(value.eggs) || !Array.isArray(value.logs)) return null;

    const totals = {} as HabitTotals;
    for (const habit of habitIds) {
      const amount = value.totals[habit];
      if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
        return null;
      }
      totals[habit] = amount;
    }

    const equipped = {} as EquippedSlots;
    for (const slot of slotIds) {
      const id = value.equipped[slot];
      if (id !== null && typeof id !== "string") return null;
      equipped[slot] = id;
    }

    const eggs: Egg[] = [];
    for (const egg of value.eggs) {
      if (!isRecord(egg)) return null;
      if (typeof egg.id !== "string" || typeof egg.name !== "string") return null;
      if (
        egg.status !== "inventory" &&
        egg.status !== "incubating" &&
        egg.status !== "hatched"
      ) {
        return null;
      }
      if (typeof egg.milesToHatch !== "number" || typeof egg.milesWalked !== "number") {
        return null;
      }
      if (egg.animal !== null && typeof egg.animal !== "string") return null;
      eggs.push({
        id: egg.id,
        name: egg.name,
        status: egg.status,
        milesToHatch: egg.milesToHatch,
        milesWalked: egg.milesWalked,
        animal: egg.animal,
      });
    }

    const logs: HabitLogEntry[] = [];
    for (const entry of value.logs) {
      if (!isRecord(entry)) return null;
      if (typeof entry.id !== "string" || typeof entry.loggedOn !== "string") return null;
      if (typeof entry.amount !== "number" || !Number.isFinite(entry.amount)) return null;
      if (!habitIds.includes(entry.habit as Habit)) return null;
      logs.push({
        id: entry.id,
        habit: entry.habit as Habit,
        amount: entry.amount,
        loggedOn: entry.loggedOn,
      });
    }

    return { totals, eggs, logs, equipped };
  } catch {
    return null;
  }
}

function loadFromStorage(): boolean {
  if (storageRead || typeof window === "undefined") return false;
  storageRead = true;
  if (snapshot !== serverSnapshot) return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const saved = parseSnapshot(raw);
    if (!saved) return false;
    snapshot = saved;
    return true;
  } catch {
    return false;
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, ...snapshot }),
    );
  } catch {
    // Ignore quota and private-mode failures; the in-memory demo still works.
  }
}

function commit(next: ActivitySnapshot) {
  snapshot = next;
  storageRead = true;
  persist();
  emit();
}

function getSnapshot() {
  loadFromStorage();
  return snapshot;
}

function getServerSnapshot() {
  return serverSnapshot;
}

export function useActivity() {
  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useLayoutEffect(() => {
    if (loadFromStorage()) emit();
  }, []);
  return value;
}

function localDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Returns the rewards that were locked before this log and unlocked after it. */
export function logHabit(habit: Habit, amount: number): HabitReward[] {
  const beforeTotals = snapshot.totals;
  const afterTotals = { ...beforeTotals, [habit]: beforeTotals[habit] + amount };
  const entry: HabitLogEntry = {
    id: `log-${snapshot.logs.length + 1}`,
    habit,
    amount,
    loggedOn: localDateString(new Date()),
  };
  const eggs =
    habit === "miles-walked"
      ? snapshot.eggs.map((egg) =>
          egg.status === "incubating"
            ? { ...egg, milesWalked: egg.milesWalked + amount }
            : egg,
        )
      : snapshot.eggs;

  commit({
    totals: afterTotals,
    eggs,
    logs: [entry, ...snapshot.logs],
    equipped: snapshot.equipped,
  });

  return habitRewards.filter(
    (reward) =>
      !isHabitRewardUnlocked(reward, beforeTotals) &&
      isHabitRewardUnlocked(reward, afterTotals),
  );
}

export function setEquipped(equipped: EquippedSlots) {
  commit({ ...snapshot, equipped });
}

export function incubateEgg(eggId: string) {
  commit({
    ...snapshot,
    eggs: snapshot.eggs.map((egg) => {
      if (egg.status === "hatched") return egg;
      if (egg.id === eggId) return { ...egg, status: "incubating" as const };
      if (egg.status === "incubating") return { ...egg, status: "inventory" as const };
      return egg;
    }),
  });
}

export function resetDemo() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // The in-memory seed is restored either way.
  }
  snapshot = createSeed();
  storageRead = true;
  emit();
}
