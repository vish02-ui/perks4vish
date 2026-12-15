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

export type Cosmetic = {
  id: string;
  name: string;
  slot: CosmeticSlot;
  /** Set when a habit reward grants this item. Null for the starter item. */
  habitRewardId: string | null;
};

export type HabitReward = {
  id: string;
  habit: Habit;
  threshold: number;
  cosmeticId: string;
  /** Shown with the reward once the logged habit reaches the threshold. */
  trivia: string;
};

export type Character = {
  name: string;
  level: number;
  equipped: EquippedSlots;
  streakDays: number;
  appearance: CharacterAppearance;
};

export type EggStatus = "inventory" | "incubating" | "hatched";

export type Egg = {
  id: string;
  name: string;
  status: EggStatus;
  milesToHatch: number;
  milesWalked: number;
  /** Set when status is "hatched". */
  animal: string | null;
};

export const purses: Purse[] = [
  {
    id: "purse-meals",
    name: "Healthy Meals",
    balance: 186.4,
    totalIssued: 250,
    expiresOn: "2026-12-22",
    category: "meals",
    eligibleItems: ["groceries", "prepared meals", "produce", "dairy"],
  },
  {
    id: "purse-transit",
    name: "Commuter Pass",
    balance: 42,
    totalIssued: 120,
    expiresOn: "2027-01-31",
    category: "transit",
    eligibleItems: ["bus fare", "train fare", "rideshare", "bike share"],
  },
  {
    id: "purse-wellness",
    name: "Wellness Rewards",
    balance: 0,
    totalIssued: 75,
    expiresOn: "2027-04-30",
    category: "wellness",
    eligibleItems: ["gym membership", "fitness classes", "sports equipment"],
  },
  {
    id: "purse-gift",
    name: "Holiday Gift Card",
    balance: 50,
    totalIssued: 50,
    expiresOn: "2027-06-15",
    category: "gift-card",
    eligibleItems: ["retail", "dining", "entertainment"],
  },
];

export const transactions: Transaction[] = [
  {
    id: "txn-1",
    purseId: "purse-meals",
    merchant: "Green Basket Market",
    item: "Weekly groceries",
    amount: 38.62,
    occurredAt: "2026-12-13T18:22:00",
    status: "approved",
  },
  {
    id: "txn-2",
    purseId: "purse-transit",
    merchant: "City Metro",
    item: "Monthly pass top-up",
    amount: 24,
    occurredAt: "2026-12-12T08:05:00",
    status: "approved",
  },
  {
    id: "txn-3",
    purseId: "purse-meals",
    merchant: "Corner Bodega",
    item: "Craft beer six-pack",
    amount: 14.99,
    occurredAt: "2026-12-11T20:41:00",
    status: "declined",
    declineReason: "Alcohol is not an eligible item for Healthy Meals.",
  },
  {
    id: "txn-4",
    purseId: "purse-gift",
    merchant: "Northline Cinema",
    item: "Two movie tickets",
    amount: 28,
    occurredAt: "2026-12-10T19:10:00",
    status: "approved",
  },
  {
    id: "txn-5",
    purseId: "purse-wellness",
    merchant: "Pulse Studio",
    item: "Yoga class pack",
    amount: 75,
    occurredAt: "2026-12-08T07:30:00",
    status: "approved",
  },
  {
    id: "txn-6",
    purseId: "purse-meals",
    merchant: "Harvest Kitchen",
    item: "Prepared lunch bowl",
    amount: 12.5,
    occurredAt: "2026-12-07T12:18:00",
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
];

export function isHabitRewardUnlocked(
  reward: HabitReward,
  progress: HabitProgress[] = habitProgress,
): boolean {
  const logged = progress.find((entry) => entry.habit === reward.habit);
  return (logged?.totalLogged ?? 0) >= reward.threshold;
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

export const eggs: Egg[] = [
  {
    id: "egg-speckled",
    name: "Speckled Egg",
    status: "incubating",
    milesToHatch: 30,
    milesWalked: 18.5,
    animal: null,
  },
  {
    id: "egg-plain",
    name: "Plain Egg",
    status: "inventory",
    milesToHatch: 24,
    milesWalked: 0,
    animal: null,
  },
  {
    id: "egg-moss",
    name: "Moss Egg",
    status: "inventory",
    milesToHatch: 36,
    milesWalked: 0,
    animal: null,
  },
];

