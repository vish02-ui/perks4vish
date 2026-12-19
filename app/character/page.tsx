"use client";

import Link from "next/link";
import { setActiveTarget, setEquipped, setEquippedPet, useActivity } from "@/components/activity-store";
import {
  CharacterSprite,
  cosmeticColor,
  slotsHiddenByCostume,
} from "@/components/CharacterSprite";
import { DemoHelpButton, DemoHelpPanel, DemoHelpProvider } from "@/components/demo-help";
import { PetEgg } from "@/components/PetEgg";
import { PetSprite } from "@/components/PetSprite";
import { ResetDemoButton } from "@/components/reset-demo";
import {
  character,
  cosmetics,
  earnProgressLabel,
  habitRewards,
  hatchMiles,
  hatchProgressLabel,
  isHabitRewardUnlocked,
  nextVariant,
  pets,
  petVariants,
  rewardConditions,
  taskDays,
  variantLabel,
  type Cosmetic,
  type CosmeticSlot,
  type Habit,
  type HabitReward,
  type HabitTotals,
  type PetTier,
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

const tierClass: Record<PetTier, string> = {
  Common: "text-muted",
  Rare: "text-primary",
  Epic: "text-accent",
  Legendary: "text-warning",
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

export default function CharacterPage() {
  const {
    totals,
    logs,
    equipped,
    ownedVariants,
    equippedPet,
    equippedVariant,
    activeTarget,
    eggTracks,
  } = useActivity();

  function toggleEquip(item: Cosmetic) {
    if (!isOwned(item, totals)) return;
    const costumeHidesSlot =
      equipped.costume !== null &&
      slotsHiddenByCostume(equipped.costume).includes(item.slot);
    if (costumeHidesSlot) {
      setEquipped({
        ...equipped,
        costume: null,
        [item.slot]: item.id,
      });
      return;
    }
    setEquipped({
      ...equipped,
      [item.slot]: equipped[item.slot] === item.id ? null : item.id,
    });
  }

  const hiddenSlots = slotsHiddenByCostume(equipped.costume);
  const targetPet = pets.find((pet) => pet.id === activeTarget) ?? null;
  const targetVariant = targetPet ? nextVariant(ownedVariants[targetPet.id] ?? []) : null;
  const targetTrack =
    targetPet && targetVariant ? eggTracks[targetPet.id][targetVariant] : null;
  const openPets = pets.filter((pet) => nextVariant(ownedVariants[pet.id] ?? []) !== null);

  return (
    <DemoHelpProvider>
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10">
      <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium">
        <Link href="/" className="text-muted hover:text-foreground">
          Wallet
        </Link>
        <Link href="/character" className="text-primary">
          Character
        </Link>
        <DemoHelpButton />
      </nav>

      <DemoHelpPanel />

      <section className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex max-w-full justify-center">
          <div className="sm:hidden">
            <CharacterSprite
              equipped={equipped}
              pet={equippedPet}
              petVariant={equippedVariant}
              size={148}
            />
          </div>
          <div className="hidden sm:block">
            <CharacterSprite
              equipped={equipped}
              pet={equippedPet}
              petVariant={equippedVariant}
              size={240}
            />
          </div>
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {character.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Level {character.level} ·{" "}
            <span className="font-medium text-accent">
              {character.streakDays} day streak
            </span>
            <span className="mt-1 block text-xs">any healthy habit, today counts</span>
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold text-foreground">Cosmetics</h2>
          <p className="text-sm leading-6 text-muted">
            Knight hides shirt, pants, and hat. Caveman hides shirt and pants, and the hat
            stays. Tap a hidden item to remove the costume and equip that item.
          </p>
        </div>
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
                      className={`flex items-center gap-3 rounded-2xl border px-3 py-3 text-left ${
                        owned
                          ? "border-border bg-surface hover:border-primary/40"
                          : "cursor-not-allowed border-border bg-background text-muted"
                      } ${isEquipped && !hiddenByCostume ? "ring-2 ring-primary" : ""}`}
                    >
                      <span
                        className="h-12 w-12 shrink-0 rounded-lg border border-border"
                        style={{ backgroundColor: cosmeticColor(item.id, item.slot) }}
                      />
                      <span className="flex min-w-0 flex-col gap-1">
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
                          <span className="text-xs text-muted">
                            Hidden by costume. Tap to remove the costume and equip this.
                          </span>
                        ) : null}
                        {isEquipped && !hiddenByCostume ? (
                          <span className="text-xs font-medium text-primary">Equipped</span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid items-start gap-10 lg:grid-cols-2">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Pets</h2>
        <p className="text-sm leading-6 text-muted">
          Pick one pet and earn its egg by completing that pet&apos;s task. A day counts once,
          using that day&apos;s total. Frog walks at least 1 mile on 5 days, Bunny logs sleep
          on 5 nights, Pig logs food on 5 days, Parrot logs water on 10 days, Cat sleeps
          7+ hours on 10 nights, Eagle walks 3+ miles on 10 days, Dog walks 2+ miles on
          20 days, Horse logs sleep, food, and water on 15 days, and Dragon logs every
          habit on 30 days, including an annual checkup and a flu shot once each. Alt
          color repeats the same task. Shiny repeats it for twice as many days. Once the
          egg is earned, walking miles hatches it. Shiny hatches at double miles.
          Progress counts only while that pet is your target. Switching targets keeps
          each pet&apos;s progress. Past habit history does not fill in a new target.
        </p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          {pets.map((pet) => {
            const owned = ownedVariants[pet.id] ?? [];
            const baseOwned = owned.includes("base");
            const isEquipped = equippedPet === pet.id;
            const isTarget = activeTarget === pet.id;
            const upcoming = nextVariant(owned);
            const worn = isEquipped ? equippedVariant : "base";
            return (
              <div
                key={pet.id}
                className={`flex min-w-0 flex-col items-start gap-2 rounded-2xl border px-3 py-3 text-left ${
                  baseOwned ? "border-border bg-surface" : "border-border bg-background"
                } ${isTarget ? "ring-2 ring-primary" : ""}`}
              >
                <button
                  type="button"
                  aria-pressed={isEquipped || isTarget}
                  onClick={() =>
                    baseOwned ? setEquippedPet(pet.id, "base") : setActiveTarget(pet.id)
                  }
                  className="flex min-w-0 flex-col items-start gap-2 text-left"
                >
                  <div className="flex items-end gap-2">
                    <PetSprite
                      id={pet.id}
                      variant={baseOwned ? worn : "base"}
                      silhouette={!baseOwned}
                      decorative
                      size={64}
                    />
                    {baseOwned ? null : <PetEgg id={pet.id} size={40} decorative />}
                  </div>
                  <span className="text-sm font-medium text-foreground">{pet.name}</span>
                  <span className={`text-xs font-medium ${tierClass[pet.tier]}`}>{pet.tier}</span>
                  <span className="text-xs text-muted">
                    {baseOwned
                      ? isEquipped && equippedVariant === "base"
                        ? "Equipped"
                        : "Tap to equip"
                      : isTarget
                        ? "Target"
                        : "Tap to target"}
                  </span>
                </button>
                <ul className="flex w-full flex-col gap-2">
                  {petVariants.map((variant) => {
                    const hatched = owned.includes(variant);
                    const isNext = upcoming === variant;
                    const blocked =
                      !hatched &&
                      ((variant === "alt" && !owned.includes("base")) ||
                        (variant === "shiny" && !owned.includes("alt")));
                    const reason =
                      variant === "shiny"
                        ? "Hatch the alt color first"
                        : "Hatch the base color first";
                    const body = (
                      <>
                        <PetEgg id={pet.id} variant={variant} size={18} decorative />
                        <span className="min-w-0">
                          <span
                            className={`block text-xs ${hatched ? "text-foreground" : "text-muted"}`}
                          >
                            {variantLabel(pet, variant)}
                          </span>
                          {blocked ? (
                            <span className="mt-1 block text-xs text-muted">{reason}</span>
                          ) : hatched ? (
                            <span className="mt-1 block text-xs font-medium text-primary">
                              {isEquipped && equippedVariant === variant ? "Equipped" : "Hatched"}
                            </span>
                          ) : isTarget && isNext ? (
                            <span className="mt-1 block text-xs font-medium text-primary">
                              Target
                            </span>
                          ) : null}
                        </span>
                      </>
                    );
                    return (
                      <li key={variant}>
                        {blocked ? (
                          <div className="flex w-full items-start gap-2 text-left">{body}</div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              hatched ? setEquippedPet(pet.id, variant) : setActiveTarget(pet.id)
                            }
                            className="flex w-full items-start gap-2 text-left"
                          >
                            {body}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Incubator</h2>
        <p className="text-sm leading-6 text-muted">
          One target at a time. Earn its egg by completing the task named below, then walk
          miles to hatch it. Switching keeps the days you already counted.
        </p>
        <div className="rounded-2xl border border-border bg-surface p-5">
          {targetPet && targetVariant && targetTrack ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <PetEgg id={targetPet.id} variant={targetVariant} size={112} />
                <div>
                  <p className="text-lg font-medium text-foreground">{targetPet.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {targetTrack.earned
                      ? hatchProgressLabel(
                          targetTrack.miles,
                          hatchMiles(targetPet, targetVariant),
                        )
                      : earnProgressLabel(
                          targetPet.id,
                          targetVariant,
                          targetTrack.days,
                          logs,
                        )}
                  </p>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full bg-primary"
                  style={{
                    width: `${Math.min(
                      100,
                      targetTrack.earned
                        ? (targetTrack.miles / hatchMiles(targetPet, targetVariant)) * 100
                        : (targetTrack.days / taskDays(targetPet.id, targetVariant)) * 100,
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">Choose a pet to earn an egg.</p>
          )}
        </div>

        {openPets.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {openPets.map((pet) => {
              const selected = activeTarget === pet.id;
              const upcoming = nextVariant(ownedVariants[pet.id]);
              const eggName =
                upcoming === "alt"
                  ? `${pet.name} alt egg`
                  : upcoming === "shiny"
                    ? `${pet.name} shiny egg`
                    : null;
              return (
                <button
                  key={pet.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveTarget(pet.id)}
                  className={`flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-3 text-left hover:border-primary/40 ${
                    selected ? "ring-2 ring-primary" : ""
                  }`}
                >
                  <PetEgg id={pet.id} variant={nextVariant(ownedVariants[pet.id]) ?? "base"} size={48} decorative />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-foreground">{pet.name}</span>
                    <span className="mt-1 block text-xs text-muted">
                      {eggName ?? (selected ? "Target" : "Set as target")}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted">Every egg has hatched.</p>
        )}
      </section>
      </div>

      <ResetDemoButton />
    </main>
    </DemoHelpProvider>
  );
}
