"use client";

import Link from "next/link";
import { incubateEgg, setEquipped, useActivity } from "@/components/activity-store";
import {
  CharacterSprite,
  cosmeticColor,
  slotsHiddenByCostume,
} from "@/components/CharacterSprite";
import { ResetDemoButton } from "@/components/reset-demo";
import {
  character,
  cosmetics,
  habitRewards,
  isHabitRewardUnlocked,
  rewardConditions,
  type Cosmetic,
  type CosmeticSlot,
  type Egg,
  type Habit,
  type HabitReward,
  type HabitTotals,
} from "@/lib/data";

const slots: CosmeticSlot[] = [
  "shirt",
  "pants",
  "shoes",
  "hat",
  "costume",
  "background",
];

const slotLabels: Record<CosmeticSlot, string> = {
  shirt: "Shirts",
  pants: "Pants",
  shoes: "Shoes",
  hat: "Hats",
  costume: "Costumes",
  background: "Backgrounds",
};

const habitRequirement: Record<Habit, (amount: number) => string> = {
  "miles-walked": (amount) => `Walk ${amount} miles`,
  "sleep-hours": (amount) => `Sleep ${amount} hours`,
  "food-logs": (amount) => `Log ${amount} meals`,
  "water-intake": (amount) => `Drink ${amount} glasses`,
  "annual-checkup": (amount) =>
    amount === 1 ? "Get an annual checkup" : `Complete ${amount} annual checkups`,
  "flu-shot": (amount) =>
    amount === 1 ? "Get a flu shot" : `Get ${amount} flu shots`,
};

function rewardFor(item: Cosmetic): HabitReward | undefined {
  if (!item.habitRewardId) return undefined;
  return habitRewards.find((reward) => reward.id === item.habitRewardId);
}

const conditionLabel: Record<Habit, (amount: number) => string> = {
  "miles-walked": (amount) => `${amount} miles`,
  "sleep-hours": (amount) => `${amount} hours of sleep`,
  "food-logs": (amount) => `${amount} food logs`,
  "water-intake": (amount) => `${amount} glasses of water`,
  "annual-checkup": (amount) =>
    amount === 1 ? "annual checkup" : `${amount} annual checkups`,
  "flu-shot": (amount) => (amount === 1 ? "flu shot" : `${amount} flu shots`),
};

function isOwned(item: Cosmetic, totals: HabitTotals): boolean {
  const reward = rewardFor(item);
  if (!reward) return item.habitRewardId === null;
  return isHabitRewardUnlocked(reward, totals);
}

function requirementLabel(item: Cosmetic, totals: HabitTotals): string | null {
  const reward = rewardFor(item);
  if (!reward || isHabitRewardUnlocked(reward, totals)) return null;
  const conditions = rewardConditions(reward);
  if (conditions.length === 1) {
    return habitRequirement[conditions[0].habit](conditions[0].threshold);
  }
  const label = conditions
    .map((condition) => conditionLabel[condition.habit](condition.threshold))
    .join(" + ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatMiles(miles: number): string {
  return Number.isInteger(miles) ? String(miles) : miles.toFixed(1);
}

function hatchPercent(egg: Egg): number {
  if (egg.milesToHatch <= 0) return 0;
  return Math.min(100, (egg.milesWalked / egg.milesToHatch) * 100);
}

function EggGlyph({ eggId }: { eggId: string }) {
  const shell =
    eggId === "egg-moss" ? "#d5ddb8" : eggId === "egg-speckled" ? "#f3e6c8" : "#f7f1e1";
  const spot = eggId === "egg-moss" ? "#7d8f62" : "#8a6244";

  return (
    <svg viewBox="0 0 16 18" className="h-10 w-9" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="1" width="6" height="2" fill={shell} />
      <rect x="3" y="3" width="10" height="3" fill={shell} />
      <rect x="2" y="6" width="12" height="7" fill={shell} />
      <rect x="3" y="13" width="10" height="3" fill={shell} />
      <rect x="5" y="16" width="6" height="1" fill={shell} />
      {eggId !== "egg-plain" ? (
        <>
          <rect x="6" y="6" width="2" height="2" fill={spot} />
          <rect x="9" y="10" width="2" height="2" fill={spot} />
        </>
      ) : null}
    </svg>
  );
}

export default function CharacterPage() {
  const { totals, eggs: eggList, equipped } = useActivity();

  function toggleEquip(item: Cosmetic) {
    if (!isOwned(item, totals)) return;
    setEquipped({
      ...equipped,
      [item.slot]: equipped[item.slot] === item.id ? null : item.id,
    });
  }

  function incubate(eggId: string) {
    incubateEgg(eggId);
  }

  const incubating = eggList.find((egg) => egg.status === "incubating");
  const storedEggs = eggList.filter((egg) => egg.status === "inventory");
  const hatchedEggs = eggList.filter((egg) => egg.status === "hatched");
  const hiddenSlots = slotsHiddenByCostume(equipped.costume);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-10">
      <nav className="flex gap-4 text-sm font-medium">
        <Link href="/" className="text-muted hover:text-foreground">
          Wallet
        </Link>
        <Link href="/character" className="text-primary">
          Character
        </Link>
      </nav>

      <section className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-8">
        <CharacterSprite equipped={equipped} size={240} />
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {character.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Level {character.level} ·{" "}
            <span className="font-medium text-accent">
              {character.streakDays} day streak
            </span>
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-lg font-semibold text-foreground">Cosmetics</h2>
        {slots.map((slot) => {
          const items = cosmetics.filter((item) => item.slot === slot);
          if (items.length === 0) return null;

          return (
            <div key={slot} className="flex flex-col gap-3">
              <h3 className="text-xs font-medium tracking-wide text-muted uppercase">
                {slotLabels[slot]}
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {items.map((item) => {
                  const owned = isOwned(item, totals);
                  const requirement = requirementLabel(item, totals);
                  const isEquipped = equipped[item.slot] === item.id;
                  const hiddenByCostume = isEquipped && hiddenSlots.includes(item.slot);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!owned}
                      aria-pressed={isEquipped}
                      onClick={() => toggleEquip(item)}
                      className={`flex flex-col items-start gap-2 rounded-2xl border px-4 py-3 text-left ${
                        owned
                          ? "border-border bg-surface hover:border-primary/40"
                          : "cursor-not-allowed border-border bg-background text-muted"
                      } ${isEquipped ? "ring-2 ring-primary" : ""}`}
                    >
                      <span
                        className="h-3 w-3"
                        style={{ backgroundColor: cosmeticColor(item.id, item.slot) }}
                      />
                      <span
                        className={`text-sm font-medium ${
                          owned ? "text-foreground" : "text-muted"
                        }`}
                      >
                        {item.name}
                      </span>
                      {requirement ? (
                        <span className="text-xs text-muted">{requirement}</span>
                      ) : null}
                      {hiddenByCostume ? (
                        <span className="text-xs text-muted">Hidden by costume</span>
                      ) : null}
                      {isEquipped && !hiddenByCostume ? (
                        <span className="text-xs font-medium text-primary">Equipped</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Incubator</h2>
        <div className="rounded-2xl border border-border bg-surface p-5">
          {incubating ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <EggGlyph eggId={incubating.id} />
                <div>
                  <p className="font-medium text-foreground">{incubating.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {formatMiles(incubating.milesWalked)} / {formatMiles(incubating.milesToHatch)} miles
                  </p>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${hatchPercent(incubating)}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">No egg is incubating.</p>
          )}
        </div>

        <h3 className="text-xs font-medium tracking-wide text-muted uppercase">
          Eggs
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {storedEggs.map((egg) => (
            <button
              key={egg.id}
              type="button"
              onClick={() => incubate(egg.id)}
              className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left hover:border-primary/40"
            >
              <EggGlyph eggId={egg.id} />
              <span>
                <span className="block text-sm font-medium text-foreground">
                  {egg.name}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {formatMiles(egg.milesWalked)} / {formatMiles(egg.milesToHatch)} miles
                </span>
              </span>
            </button>
          ))}
        </div>
        {hatchedEggs.length > 0 ? (
          <ul className="flex flex-col gap-2 text-sm text-muted">
            {hatchedEggs.map((egg) => (
              <li key={egg.id}>
                {egg.name} hatched into {egg.animal ?? "an unknown animal"}.
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <ResetDemoButton />
    </main>
  );
}
