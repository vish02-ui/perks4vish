export type PurseCategory = "meals" | "transit" | "wellness" | "gift-card";

export type Purse = {
  id: string;
  name: string;
  balance: number;
  totalIssued: number;
  expiresOn: string;
  category: PurseCategory;
  eligibleItems: string[];
};

export type TransactionStatus = "approved" | "declined";

export type Transaction = {
  id: string;
  purseId: string;
  merchant: string;
  item: string;
  amount: number;
  occurredAt: string;
  status: TransactionStatus;
  declineReason?: string;
};

export type RewardActionStatus = "available" | "earned" | "redeemed";

export type RewardAction = {
  id: string;
  title: string;
  description: string;
  points: number;
  status: RewardActionStatus;
};

export type CosmeticSlot =
  | "shirt"
  | "pants"
  | "shoes"
  | "hat"
  | "costume"
  | "background";

export type EquippedSlots = Record<CosmeticSlot, string | null>;

export type BodyType = "male" | "female";

export type CharacterAppearance = {
  bodyType: BodyType;
  skinTone: string;
  hairStyle: string;
};

export type Habit =
  | "miles-walked"
  | "sleep-hours"
  | "food-logs"
  | "water-intake"
  | "annual-checkup"
  | "flu-shot";

export type HabitProgress = {
  habit: Habit;
  totalLogged: number;
  unit: string;
};

export type HabitLogEntry = {
  id: string;
  habit: Habit;
  amount: number;
  loggedOn: string;
};

export type Cosmetic = {
  id: string;
  name: string;
  slot: CosmeticSlot;
  /** Set when a habit reward grants this item. Null for the starter item. */
  habitRewardId: string | null;
};

export type HabitCondition = {
  habit: Habit;
  threshold: number;
};

export type HabitTotals = Record<Habit, number>;

/**
 * A reward either tracks one habit (habit + threshold) or lists conditions
 * that must all be met before it unlocks.
 */
export type HabitReward = {
  id: string;
  cosmeticId: string;
  /** Shown with the reward once every condition is met. */
  trivia: string;
} & (HabitCondition | { conditions: HabitCondition[] });

export type Character = {
  name: string;
  level: number;
  equipped: EquippedSlots;
  streakDays: number;
  appearance: CharacterAppearance;
};

const purseSeed: Array<Omit<Purse, "expiresOn"> & { expiresInDays: number }> = [
  {
    id: "purse-meals",
    name: "Healthy Meals",
    balance: 186.4,
    totalIssued: 250,
    expiresInDays: 30,
    category: "meals",
    eligibleItems: ["groceries", "prepared meals", "produce", "dairy"],
  },
  {
    id: "purse-transit",
    name: "Commuter Pass",
    balance: 42,
    totalIssued: 120,
    expiresInDays: 75,
    category: "transit",
    eligibleItems: ["bus fare", "train fare", "rideshare", "bike share"],
  },
  {
    id: "purse-wellness",
    name: "Wellness Rewards",
    balance: 0,
    totalIssued: 75,
    expiresInDays: 180,
    category: "wellness",
    eligibleItems: ["gym membership", "fitness classes", "sports equipment"],
  },
  {
    id: "purse-gift",
    name: "Holiday Gift Card",
    balance: 50,
    totalIssued: 100,
    expiresInDays: 240,
    category: "gift-card",
    eligibleItems: ["retail", "dining", "entertainment"],
  },
];

const transactionSeed: Array<
  Omit<Transaction, "occurredAt"> & { daysAgo: number; time: string }
> = [
  {
    id: "txn-1",
    purseId: "purse-meals",
    merchant: "Green Basket Market",
    item: "Weekly groceries",
    amount: 38.62,
    daysAgo: 4,
    time: "18:22:00",
    status: "approved",
  },
  {
    id: "txn-2",
    purseId: "purse-transit",
    merchant: "City Metro",
    item: "Monthly pass top-up",
    amount: 24,
    daysAgo: 5,
    time: "08:05:00",
    status: "approved",
  },
  {
    id: "txn-3",
    purseId: "purse-meals",
    merchant: "Corner Bodega",
    item: "Craft beer six-pack",
    amount: 14.99,
    daysAgo: 6,
    time: "20:41:00",
    status: "declined",
    declineReason: "Alcohol is not an eligible item for Healthy Meals.",
  },
  {
    id: "txn-4",
    purseId: "purse-gift",
    merchant: "Northline Cinema",
    item: "Two movie tickets",
    amount: 50,
    daysAgo: 7,
    time: "19:10:00",
    status: "approved",
  },
  {
    id: "txn-5",
    purseId: "purse-wellness",
    merchant: "Pulse Studio",
    item: "Yoga class pack",
    amount: 75,
    daysAgo: 9,
    time: "07:30:00",
    status: "approved",
  },
  {
    id: "txn-6",
    purseId: "purse-meals",
    merchant: "Harvest Kitchen",
    item: "Prepared lunch bowl",
    amount: 12.5,
    daysAgo: 10,
    time: "12:18:00",
    status: "approved",
  },
  {
    id: "txn-7",
    purseId: "purse-meals",
    merchant: "Orchard Co-op",
    item: "Produce and dairy",
    amount: 12.48,
    daysAgo: 16,
    time: "11:40:00",
    status: "approved",
  },
  {
    id: "txn-8",
    purseId: "purse-transit",
    merchant: "City Metro",
    item: "Monthly rail pass",
    amount: 36,
    daysAgo: 22,
    time: "08:15:00",
    status: "approved",
  },
  {
    id: "txn-9",
    purseId: "purse-transit",
    merchant: "Harbor Rideshare",
    item: "Evening rideshare",
    amount: 18,
    daysAgo: 27,
    time: "17:05:00",
    status: "approved",
  },
];

export const rewardActions: RewardAction[] = [
  {
    id: "reward-walk",
    title: "Log miles walked",
    description: "Add walking miles toward your total.",
    points: 40,
    status: "available",
  },
  {
    id: "reward-sleep",
    title: "Log hours of sleep",
    description: "Record last night's sleep toward your rest total.",
    points: 15,
    status: "earned",
  },
  {
    id: "reward-coffee",
    title: "Redeem a coffee credit",
    description: "Spend earned points on a cafe credit.",
    points: 25,
    status: "redeemed",
  },
  {
    id: "reward-meal",
    title: "Log a meal",
    description: "Record a food log from an eligible meal.",
    points: 10,
    status: "available",
  },
];

export const habitProgress: HabitProgress[] = [
  { habit: "miles-walked", totalLogged: 32, unit: "miles" },
  { habit: "sleep-hours", totalLogged: 46, unit: "hours" },
  { habit: "food-logs", totalLogged: 8, unit: "logs" },
  { habit: "water-intake", totalLogged: 18, unit: "glasses" },
  { habit: "annual-checkup", totalLogged: 1, unit: "visits" },
  { habit: "flu-shot", totalLogged: 0, unit: "shots" },
];

/**
 * Seed history as days before the newest mile log (2026-12-12). That day maps to
 * today. Amounts are unchanged: miles sum to 32 and sleep sums to 46.
 */
const habitLogSeed: Array<Omit<HabitLogEntry, "loggedOn"> & { daysAgo: number }> = [
  { id: "log-miles-1", habit: "miles-walked", amount: 3, daysAgo: 18 },
  { id: "log-miles-2", habit: "miles-walked", amount: 4, daysAgo: 16 },
  { id: "log-miles-3", habit: "miles-walked", amount: 2.5, daysAgo: 14 },
  { id: "log-miles-4", habit: "miles-walked", amount: 5, daysAgo: 11 },
  { id: "log-miles-5", habit: "miles-walked", amount: 3.5, daysAgo: 9 },
  { id: "log-miles-6", habit: "miles-walked", amount: 4, daysAgo: 7 },
  { id: "log-miles-7", habit: "miles-walked", amount: 3, daysAgo: 4 },
  { id: "log-miles-8", habit: "miles-walked", amount: 4, daysAgo: 2 },
  { id: "log-miles-9", habit: "miles-walked", amount: 3, daysAgo: 0 },
  { id: "log-sleep-1", habit: "sleep-hours", amount: 6, daysAgo: 19 },
  { id: "log-sleep-2", habit: "sleep-hours", amount: 7, daysAgo: 17 },
  { id: "log-sleep-3", habit: "sleep-hours", amount: 5, daysAgo: 15 },
  { id: "log-sleep-4", habit: "sleep-hours", amount: 6, daysAgo: 13 },
  { id: "log-sleep-5", habit: "sleep-hours", amount: 7, daysAgo: 11 },
  { id: "log-sleep-6", habit: "sleep-hours", amount: 5, daysAgo: 9 },
  { id: "log-sleep-7", habit: "sleep-hours", amount: 6, daysAgo: 7 },
  { id: "log-sleep-8", habit: "sleep-hours", amount: 4, daysAgo: 4 },
];

function localDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function shiftDate(today: Date, dayOffset: number): string {
  return localDateString(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset),
  );
}

/** Purse rows with expiry dates counted forward from `today`. */
export function pursesOn(today: Date): Purse[] {
  return purseSeed.map(({ expiresInDays, ...purse }) => ({
    ...purse,
    expiresOn: shiftDate(today, expiresInDays),
  }));
}

/** Transactions with dates counted back from `today`, newest first. */
export function transactionsOn(today: Date): Transaction[] {
  return transactionSeed.map(({ daysAgo, time, ...transaction }) => ({
    ...transaction,
    occurredAt: `${shiftDate(today, -daysAgo)}T${time}`,
  }));
}

/** Places each seed log on the local calendar, with daysAgo 0 on `today`. */
export function habitLogsOn(today: Date): HabitLogEntry[] {
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  return habitLogSeed.map((entry) => ({
    id: entry.id,
    habit: entry.habit,
    amount: entry.amount,
    loggedOn: localDateString(new Date(year, month, day - entry.daysAgo)),
  }));
}

/** True when the log is still the seed set, so its dates can be shifted to today. */
export function isSeedLogSet(logs: HabitLogEntry[]): boolean {
  if (logs.length !== habitLogSeed.length) return false;
  const byId = new Map(logs.map((entry) => [entry.id, entry]));
  return habitLogSeed.every((seed) => {
    const entry = byId.get(seed.id);
    return entry?.habit === seed.habit && entry.amount === seed.amount;
  });
}

export const habitRewards: HabitReward[] = [
  {
    id: "reward-caveman",
    habit: "miles-walked",
    threshold: 50,
    cosmeticId: "cosmetic-caveman",
    trivia:
      "Congratulations on 50 miles! It is estimated that the average hunter gatherer walked 5 to 10 miles every day. You have walked about a week's worth in hunter gatherer shoes. You have unlocked the Caveman outfit.",
  },
  {
    id: "reward-cap",
    habit: "sleep-hours",
    threshold: 40,
    cosmeticId: "cosmetic-cap",
    trivia:
      "Congratulations on 40 hours of sleep! Most adults need about 7 to 9 hours a night, so this is roughly a week's worth of rest. You have unlocked the Commuter Cap.",
  },
  {
    id: "reward-sunrise",
    habit: "annual-checkup",
    threshold: 1,
    cosmeticId: "cosmetic-sunrise",
    trivia:
      "Congratulations on completing your annual checkup! A yearly visit is one of the most reliable ways to catch problems early. You have unlocked the Sunrise Backdrop.",
  },
  {
    id: "reward-knight",
    conditions: [
      { habit: "annual-checkup", threshold: 1 },
      { habit: "flu-shot", threshold: 1 },
    ],
    cosmeticId: "cosmetic-knight",
    trivia:
      "Congratulations, your armor is maintained! A full suit of plate armor weighed about 50 pounds, but the weight was distributed so well that a knight could run, climb, and even do cartwheels in it. You have unlocked the Knight Costume.",
  },
];

export function rewardConditions(reward: HabitReward): HabitCondition[] {
  if ("conditions" in reward) return reward.conditions;
  return [{ habit: reward.habit, threshold: reward.threshold }];
}

export function habitTotalsFrom(progress: HabitProgress[]): HabitTotals {
  const totals: HabitTotals = {
    "miles-walked": 0,
    "sleep-hours": 0,
    "food-logs": 0,
    "water-intake": 0,
    "annual-checkup": 0,
    "flu-shot": 0,
  };
  for (const entry of progress) {
    totals[entry.habit] = entry.totalLogged;
  }
  return totals;
}

export function isHabitRewardUnlocked(
  reward: HabitReward,
  progress: HabitProgress[] | HabitTotals = habitProgress,
): boolean {
  const totals = Array.isArray(progress) ? habitTotalsFrom(progress) : progress;
  return rewardConditions(reward).every(
    (condition) => totals[condition.habit] >= condition.threshold,
  );
}

/** Trivia that is currently visible because its habit reward has unlocked. */
export function visibleTrivia(progress: HabitProgress[] = habitProgress) {
  return habitRewards
    .filter((reward) => isHabitRewardUnlocked(reward, progress))
    .map((reward) => ({
      rewardId: reward.id,
      cosmeticId: reward.cosmeticId,
      message: reward.trivia,
    }));
}

export const cosmetics: Cosmetic[] = [
  {
    id: "cosmetic-shirt",
    name: "Plain Shirt",
    slot: "shirt",
    habitRewardId: null,
  },
  {
    id: "cosmetic-pants",
    name: "Plain Pants",
    slot: "pants",
    habitRewardId: null,
  },
  {
    id: "cosmetic-sneakers",
    name: "Trail Sneakers",
    slot: "shoes",
    habitRewardId: null,
  },
  {
    id: "cosmetic-cap",
    name: "Commuter Cap",
    slot: "hat",
    habitRewardId: "reward-cap",
  },
  {
    id: "cosmetic-caveman",
    name: "Caveman Outfit",
    slot: "costume",
    habitRewardId: "reward-caveman",
  },
  {
    id: "cosmetic-knight",
    name: "Knight Costume",
    slot: "costume",
    habitRewardId: "reward-knight",
  },
  {
    id: "cosmetic-sunrise",
    name: "Sunrise Backdrop",
    slot: "background",
    habitRewardId: "reward-sunrise",
  },
];

export const character: Character = {
  name: "Vish",
  level: 4,
  streakDays: 6,
  appearance: {
    bodyType: "male",
    skinTone: "#c68642",
    hairStyle: "short",
  },
  equipped: {
    shirt: "cosmetic-shirt",
    pants: "cosmetic-pants",
    shoes: "cosmetic-sneakers",
    hat: "cosmetic-cap",
    costume: null,
    background: "cosmetic-sunrise",
  },
};

export type PetId =
  | "frog"
  | "bunny"
  | "pig"
  | "parrot"
  | "cat"
  | "eagle"
  | "dog"
  | "horse"
  | "dragon";

export type PetTier = "Common" | "Rare" | "Epic" | "Legendary";

export type PetVariant = "base" | "alt" | "shiny";

export type PetDefinition = {
  id: PetId;
  name: string;
  /** Miles walked to own the pet. */
  miles: number;
  tier: PetTier;
};

export const pets: PetDefinition[] = [
  { id: "frog", name: "Frog", miles: 5, tier: "Common" },
  { id: "bunny", name: "Bunny", miles: 8, tier: "Common" },
  { id: "pig", name: "Pig", miles: 12, tier: "Common" },
  { id: "parrot", name: "Parrot", miles: 18, tier: "Rare" },
  { id: "cat", name: "Cat", miles: 25, tier: "Rare" },
  { id: "eagle", name: "Eagle", miles: 40, tier: "Rare" },
  { id: "dog", name: "Dog", miles: 60, tier: "Epic" },
  { id: "horse", name: "Horse", miles: 85, tier: "Epic" },
  { id: "dragon", name: "Dragon", miles: 120, tier: "Legendary" },
];

export const seedOwnedPets: PetId[] = ["frog"];
export const seedEquippedPet: PetId = "frog";

export const petVariants: PetVariant[] = ["base", "alt", "shiny"];

/** Miles walked to hatch an earned egg. Shiny costs double. */
export function hatchMiles(pet: PetDefinition, variant: PetVariant): number {
  return variant === "shiny" ? pet.miles * 2 : pet.miles;
}

type EggTask = {
  /** Days for the base egg and for the alt egg. Shiny doubles this. */
  days: number;
  unit: "days" | "nights";
  /** Progress line, before the count: "sleep logged 2 of 5 nights". */
  progressLead: string;
  phrase: (count: number, again: boolean) => string;
  qualifies: (day: HabitTotals) => boolean;
  /** Logged once across the whole history, not on every counted day. */
  once?: readonly Habit[];
};

function onSpan(count: number, again: boolean, unit: string): string {
  return `${count}${again ? " more" : ""} ${unit}`;
}

function logged(day: HabitTotals, habit: Habit, minimum = 0): boolean {
  const total = day[habit];
  return total > 0 && total >= minimum;
}

const eggTasks: Record<PetId, EggTask> = {
  frog: {
    days: 5,
    unit: "days",
    progressLead: "1+ mile walked",
    phrase: (count, again) => `walk at least 1 mile on ${onSpan(count, again, "days")}`,
    qualifies: (day) => logged(day, "miles-walked", 1),
  },
  bunny: {
    days: 5,
    unit: "nights",
    progressLead: "sleep logged",
    phrase: (count, again) => `log sleep on ${onSpan(count, again, "nights")}`,
    qualifies: (day) => logged(day, "sleep-hours"),
  },
  pig: {
    days: 5,
    unit: "days",
    progressLead: "food logged",
    phrase: (count, again) => `log food on ${onSpan(count, again, "days")}`,
    qualifies: (day) => logged(day, "food-logs"),
  },
  parrot: {
    days: 10,
    unit: "days",
    progressLead: "water logged",
    phrase: (count, again) => `log water on ${onSpan(count, again, "days")}`,
    qualifies: (day) => logged(day, "water-intake"),
  },
  cat: {
    days: 10,
    unit: "nights",
    progressLead: "7+ hours slept",
    phrase: (count, again) => `sleep 7+ hours on ${onSpan(count, again, "nights")}`,
    qualifies: (day) => logged(day, "sleep-hours", 7),
  },
  eagle: {
    days: 10,
    unit: "days",
    progressLead: "3+ miles walked",
    phrase: (count, again) => `walk 3+ miles on ${onSpan(count, again, "days")}`,
    qualifies: (day) => logged(day, "miles-walked", 3),
  },
  dog: {
    days: 20,
    unit: "days",
    progressLead: "2+ miles walked",
    phrase: (count, again) => `walk 2+ miles on ${onSpan(count, again, "days")}`,
    qualifies: (day) => logged(day, "miles-walked", 2),
  },
  horse: {
    days: 15,
    unit: "days",
    progressLead: "sleep, food, and water logged",
    phrase: (count, again) =>
      `log sleep, food, and water on ${onSpan(count, again, "days")}`,
    qualifies: (day) =>
      logged(day, "sleep-hours") && logged(day, "food-logs") && logged(day, "water-intake"),
  },
  dragon: {
    days: 30,
    unit: "days",
    progressLead: "every habit logged",
    phrase: (count, again) =>
      `log every habit on ${onSpan(count, again, "days")}, including annual checkup and flu shot once each`,
    qualifies: (day) =>
      logged(day, "miles-walked") &&
      logged(day, "sleep-hours") &&
      logged(day, "food-logs") &&
      logged(day, "water-intake"),
    once: ["annual-checkup", "flu-shot"],
  },
};

export function taskDays(petId: PetId, variant: PetVariant): number {
  const days = eggTasks[petId].days;
  return variant === "shiny" ? days * 2 : days;
}

export function dayQualifies(petId: PetId, day: HabitTotals): boolean {
  return eggTasks[petId].qualifies(day);
}

export function habitTotalsOnDate(logs: readonly HabitLogEntry[], date: string): HabitTotals {
  const totals: HabitTotals = {
    "miles-walked": 0,
    "sleep-hours": 0,
    "food-logs": 0,
    "water-intake": 0,
    "annual-checkup": 0,
    "flu-shot": 0,
  };
  for (const log of logs) {
    if (log.loggedOn !== date || log.amount <= 0) continue;
    totals[log.habit] += log.amount;
  }
  return totals;
}

function onceHabitMet(habit: Habit, logs: readonly HabitLogEntry[]): boolean {
  return logs.some((log) => log.habit === habit && log.amount > 0);
}

/** True when every one-time habit for this pet is somewhere in the log. */
export function onceTasksMet(petId: PetId, logs: readonly HabitLogEntry[]): boolean {
  return (eggTasks[petId].once ?? []).every((habit) => onceHabitMet(habit, logs));
}

function formatCount(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(1);
}

const onceLabels: Partial<Record<Habit, string>> = {
  "annual-checkup": "annual checkup",
  "flu-shot": "flu shot",
};

export function earnProgressLabel(
  petId: PetId,
  variant: PetVariant,
  days: number,
  logs: readonly HabitLogEntry[],
): string {
  const task = eggTasks[petId];
  const goal = taskDays(petId, variant);
  let label = `${task.progressLead} ${formatCount(days)} of ${goal} ${task.unit}`;
  if (days >= goal) {
    const missing = (task.once ?? [])
      .filter((habit) => !onceHabitMet(habit, logs))
      .map((habit) => onceLabels[habit] ?? habit);
    if (missing.length > 0) {
      label += `, ${missing.join(" and ")} still needed`;
    }
  }
  return label;
}

export function hatchProgressLabel(miles: number, goal: number): string {
  return `hatch ${formatCount(miles)} of ${formatCount(goal)} miles`;
}

export function variantLabel(pet: PetDefinition, variant: PetVariant): string {
  const task = eggTasks[pet.id];
  const miles = hatchMiles(pet, variant);
  const days = taskDays(pet.id, variant);
  if (variant === "base") {
    const article = /^[aeiou]/i.test(pet.name) ? "an" : "a";
    return `Base color: ${task.phrase(days, false)} to earn ${article} ${pet.name} egg, hatch it (${miles} miles)`;
  }
  if (variant === "alt") {
    return `Alt color: ${task.phrase(task.days, true)} to earn a second ${pet.name} egg, hatch it (${miles} miles)`;
  }
  return `Shiny: ${task.phrase(days, false)} to earn a third ${pet.name} egg, hatch it at double miles (${miles} miles)`;
}

export type EggTrack = {
  days: number;
  earned: boolean;
  miles: number;
  /** Dates already counted toward this egg, so a day cannot count twice. */
  countedOn: string[];
};

export type EggTracks = Record<PetId, Record<PetVariant, EggTrack>>;

export type OwnedVariants = Record<PetId, PetVariant[]>;

export function nextVariant(owned: readonly PetVariant[]): PetVariant | null {
  if (!owned.includes("base")) return "base";
  if (!owned.includes("alt")) return "alt";
  if (!owned.includes("shiny")) return "shiny";
  return null;
}

function blankTrack(): EggTrack {
  return { days: 0, earned: false, miles: 0, countedOn: [] };
}

export function blankEggTracks(): EggTracks {
  const tracks = {} as EggTracks;
  for (const pet of pets) {
    tracks[pet.id] = { base: blankTrack(), alt: blankTrack(), shiny: blankTrack() };
  }
  return tracks;
}

/** Shown on the bunny base egg so the earn loop is visible before any new log. */
export const seedBunnyNights = 2;

export function seedCollection(owned: readonly PetId[] = seedOwnedPets): {
  ownedPetIds: PetId[];
  ownedVariants: OwnedVariants;
  equippedPet: PetId | null;
  equippedVariant: PetVariant;
  activeTarget: PetId | null;
  eggTracks: EggTracks;
} {
  const ownedPetIds = owned.filter((id) => pets.some((pet) => pet.id === id));
  const ownedVariants = {} as OwnedVariants;
  const eggTracks = blankEggTracks();
  for (const pet of pets) {
    ownedVariants[pet.id] = ownedPetIds.includes(pet.id) ? ["base"] : [];
    if (ownedPetIds.includes(pet.id)) {
      eggTracks[pet.id].base = {
        days: taskDays(pet.id, "base"),
        earned: true,
        miles: pet.miles,
        countedOn: [],
      };
    }
  }
  const activeTarget = pets.find((pet) => !ownedPetIds.includes(pet.id))?.id ?? null;
  if (activeTarget === "bunny") {
    eggTracks.bunny.base.days = seedBunnyNights;
  }
  const equippedPet = ownedPetIds.includes(seedEquippedPet)
    ? seedEquippedPet
    : (ownedPetIds[0] ?? null);
  return {
    ownedPetIds,
    ownedVariants,
    equippedPet,
    equippedVariant: "base",
    activeTarget,
    eggTracks,
  };
}

