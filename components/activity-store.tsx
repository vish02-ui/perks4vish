"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  character,
  habitLogsOn,
  isSeedLogSet,
  habitProgress,
  habitRewards,
  habitTotalsFrom,
  dayQualifies,
  habitTotalsOnDate,
  hatchMiles,
  isHabitRewardUnlocked,
  onceTasksMet,
  taskDays,
  nextVariant,
  pets,
  seedCollection,
  type CosmeticSlot,
  type EggTrack,
  type EggTracks,
  type EquippedSlots,
  type Habit,
  type HabitLogEntry,
  type HabitReward,
  type HabitTotals,
  type OwnedVariants,
  type PetId,
  type PetVariant,
} from "@/lib/data";

type ActivitySnapshot = {
  totals: HabitTotals;
  logs: HabitLogEntry[];
  equipped: EquippedSlots;
  ownedPetIds: PetId[];
  ownedVariants: OwnedVariants;
  equippedPet: PetId | null;
  equippedVariant: PetVariant;
  activeTarget: PetId | null;
  eggTracks: EggTracks;
};

const STORAGE_VERSION = 5;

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

const petIds: PetId[] = pets.map((pet) => pet.id);

function createSeed(today: Date): ActivitySnapshot {
  return {
    totals: habitTotalsFrom(habitProgress),
    logs: habitLogsOn(today),
    equipped: { ...character.equipped },
    ...seedCollection(),
  };
}

/** Fixed stand-in for prerender. The browser shifts the seed onto today before paint. */
const serverSnapshot = createSeed(new Date(2026, 11, 12));
let seedDatesApplied = false;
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

function parsePets(
  value: Record<string, unknown>,
): Pick<ActivitySnapshot, "ownedPetIds" | "equippedPet"> | null {
  if (!Array.isArray(value.ownedPetIds)) return null;
  const ownedPetIds: PetId[] = [];
  for (const id of value.ownedPetIds) {
    if (typeof id !== "string" || !petIds.includes(id as PetId)) return null;
    ownedPetIds.push(id as PetId);
  }
  const equipped = value.equippedPet;
  if (equipped !== null && (typeof equipped !== "string" || !petIds.includes(equipped as PetId))) {
    return null;
  }
  const equippedPet = equipped as PetId | null;
  return {
    ownedPetIds,
    equippedPet: equippedPet !== null && ownedPetIds.includes(equippedPet) ? equippedPet : null,
  };
}

const variantIds: PetVariant[] = ["base", "alt", "shiny"];

function parseTrack(value: unknown, maxDays: number, maxMiles: number): EggTrack | null {
  if (!isRecord(value)) return null;
  if (typeof value.days !== "number" || typeof value.miles !== "number") return null;
  if (!Number.isFinite(value.days) || !Number.isFinite(value.miles)) return null;
  if (value.days < 0 || value.miles < 0) return null;
  if (!Array.isArray(value.countedOn)) return null;
  const countedOn: string[] = [];
  for (const date of value.countedOn) {
    if (typeof date !== "string" || date.length === 0) return null;
    if (!countedOn.includes(date)) countedOn.push(date);
  }
  const days = Math.min(value.days, maxDays);
  const earned = value.earned === true && days >= maxDays;
  const miles = Math.min(value.miles, maxMiles);
  return { days, earned, miles: earned ? miles : 0, countedOn };
}

function parseCollection(
  value: Record<string, unknown>,
): Omit<
  ActivitySnapshot,
  "totals" | "logs" | "equipped"
> | null {
  const petsState = parsePets(value);
  if (!petsState) return null;
  if (!isRecord(value.ownedVariants) || !isRecord(value.eggTracks)) return null;
  if (value.activeTarget !== null && (typeof value.activeTarget !== "string" || !petIds.includes(value.activeTarget as PetId))) {
    return null;
  }
  if (typeof value.equippedVariant !== "string" || !variantIds.includes(value.equippedVariant as PetVariant)) {
    return null;
  }

  const ownedVariants = {} as OwnedVariants;
  const eggTracks = {} as EggTracks;
  const ownedPetIds = new Set(petsState.ownedPetIds);

  for (const pet of pets) {
    const owned = value.ownedVariants[pet.id];
    if (!Array.isArray(owned)) return null;
    const variants: PetVariant[] = [];
    for (const variant of owned) {
      if (typeof variant !== "string" || !variantIds.includes(variant as PetVariant)) return null;
      if (!variants.includes(variant as PetVariant)) variants.push(variant as PetVariant);
    }
    if (variants.includes("alt") && !variants.includes("base")) return null;
    if (variants.includes("shiny") && !variants.includes("alt")) return null;
    ownedVariants[pet.id] = variants;
    if (variants.includes("base")) ownedPetIds.add(pet.id);

    const tracks = value.eggTracks[pet.id];
    if (!isRecord(tracks)) return null;
    const parsed = {} as Record<PetVariant, EggTrack>;
    for (const variant of variantIds) {
      const track = parseTrack(tracks[variant], taskDays(pet.id, variant), hatchMiles(pet, variant));
      if (!track) return null;
      if (variants.includes(variant)) {
        parsed[variant] = {
          days: taskDays(pet.id, variant),
          earned: true,
          miles: hatchMiles(pet, variant),
          countedOn: track.countedOn,
        };
      } else {
        parsed[variant] = track;
      }
    }
    eggTracks[pet.id] = parsed;
  }

  let activeTarget = value.activeTarget as PetId | null;
  if (activeTarget !== null && nextVariant(ownedVariants[activeTarget]) === null) {
    activeTarget = null;
  }
  const equippedVariant = value.equippedVariant as PetVariant;
  const equippedPet =
    petsState.equippedPet !== null &&
    ownedVariants[petsState.equippedPet].includes(equippedVariant)
      ? petsState.equippedPet
      : null;

  return {
    ownedPetIds: pets.filter((pet) => ownedPetIds.has(pet.id)).map((pet) => pet.id),
    ownedVariants,
    equippedPet,
    equippedVariant: equippedPet ? equippedVariant : "base",
    activeTarget,
    eggTracks,
  };
}

function parseSnapshot(raw: string): ActivitySnapshot | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (
      !isRecord(value) ||
      (value.version !== 1 &&
        value.version !== 2 &&
        value.version !== 3 &&
        value.version !== 4 &&
        value.version !== STORAGE_VERSION)
    ) {
      return null;
    }
    if (!isRecord(value.totals) || !isRecord(value.equipped)) return null;
    if (!Array.isArray(value.logs)) return null;
    if ((value.version === 1 || value.version === 2) && !Array.isArray(value.eggs)) return null;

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

    let collection: Omit<ActivitySnapshot, "totals" | "logs" | "equipped">;
    if (value.version === STORAGE_VERSION) {
      const parsed = parseCollection(value);
      if (!parsed) return null;
      collection = parsed;
    } else if (value.version === 2 || value.version === 3 || value.version === 4) {
      const petsState = parsePets(value);
      if (!petsState) return null;
      collection = seedCollection(petsState.ownedPetIds);
      if (
        petsState.equippedPet !== null &&
        collection.ownedPetIds.includes(petsState.equippedPet)
      ) {
        collection = { ...collection, equippedPet: petsState.equippedPet };
      }
    } else {
      collection = seedCollection();
    }

    return { totals, logs, equipped, ...collection };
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
      JSON.stringify({ version: STORAGE_VERSION, ...snapshot }),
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

function applyRelativeSeed(today: Date): boolean {
  if (seedDatesApplied) return false;
  seedDatesApplied = true;
  if (snapshot === serverSnapshot) {
    snapshot = createSeed(today);
    return true;
  }
  if (isSeedLogSet(snapshot.logs)) {
    snapshot = { ...snapshot, logs: habitLogsOn(today) };
    return true;
  }
  return false;
}

export function getActivitySnapshot(): ActivitySnapshot {
  return snapshot;
}

export function useActivity() {
  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useLayoutEffect(() => {
    const loaded = loadFromStorage();
    const redated = applyRelativeSeed(new Date());
    if (loaded || redated) emit();
  }, []);
  return value;
}

function localDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export type HatchedEgg = { petId: PetId; variant: PetVariant };

/** Rewards that crossed into unlocked, plus an egg if this log hatched one. */
export function logHabit(
  habit: Habit,
  amount: number,
): { rewards: HabitReward[]; hatch: HatchedEgg | null } {
  const beforeTotals = snapshot.totals;
  const afterTotals = { ...beforeTotals, [habit]: beforeTotals[habit] + amount };
  const loggedOn = localDateString(new Date());
  const entry: HabitLogEntry = {
    id: `log-${snapshot.logs.length + 1}`,
    habit,
    amount,
    loggedOn,
  };
  const logs = [entry, ...snapshot.logs];
  let { activeTarget, eggTracks, ownedPetIds, ownedVariants } = snapshot;
  let hatch: HatchedEgg | null = null;
  if (activeTarget !== null && amount > 0) {
    const pet = pets.find((item) => item.id === activeTarget);
    const variant = pet ? nextVariant(ownedVariants[activeTarget]) : null;
    if (pet && variant) {
      const track = eggTracks[activeTarget][variant];
      const dayGoal = taskDays(pet.id, variant);
      const mileGoal = hatchMiles(pet, variant);
      let nextTrack = track;
      if (!track.earned) {
        const day = habitTotalsOnDate(logs, loggedOn);
        let days = track.days;
        let countedOn = track.countedOn;
        if (dayQualifies(pet.id, day) && !countedOn.includes(loggedOn) && days < dayGoal) {
          days += 1;
          countedOn = [...countedOn, loggedOn];
        }
        const earned = days >= dayGoal && onceTasksMet(pet.id, logs);
        nextTrack = { days, countedOn, earned, miles: 0 };
      } else if (habit === "miles-walked") {
        const miles = Math.min(mileGoal, track.miles + amount);
        nextTrack = { ...track, miles };
        if (miles >= mileGoal && !ownedVariants[activeTarget].includes(variant)) {
          ownedVariants = {
            ...ownedVariants,
            [activeTarget]: [...ownedVariants[activeTarget], variant],
          };
          if (variant === "base" && !ownedPetIds.includes(activeTarget)) {
            ownedPetIds = [...ownedPetIds, activeTarget];
          }
          hatch = { petId: activeTarget, variant };
        }
      }
      eggTracks = {
        ...eggTracks,
        [activeTarget]: { ...eggTracks[activeTarget], [variant]: nextTrack },
      };
    }
  }

  commit({
    ...snapshot,
    totals: afterTotals,
    ownedPetIds,
    ownedVariants,
    activeTarget,
    eggTracks,
    logs,
  });

  return {
    rewards: habitRewards.filter(
      (reward) =>
        !isHabitRewardUnlocked(reward, beforeTotals) &&
        isHabitRewardUnlocked(reward, afterTotals),
    ),
    hatch,
  };
}

export function setEquipped(equipped: EquippedSlots) {
  commit({ ...snapshot, equipped });
}

export function setEquippedPet(petId: PetId, variant: PetVariant = "base") {
  if (!snapshot.ownedVariants[petId]?.includes(variant)) return;
  const same = snapshot.equippedPet === petId && snapshot.equippedVariant === variant;
  commit({
    ...snapshot,
    equippedPet: same ? null : petId,
    equippedVariant: same ? "base" : variant,
  });
}

export function setActiveTarget(petId: PetId) {
  if (!petIds.includes(petId)) return;
  if (nextVariant(snapshot.ownedVariants[petId] ?? []) === null) return;
  commit({ ...snapshot, activeTarget: petId });
}

export function resetDemo() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // The in-memory seed is restored either way.
  }
  snapshot = createSeed(new Date());
  seedDatesApplied = true;
  storageRead = true;
  emit();
}
