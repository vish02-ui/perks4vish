"use client";

import Link from "next/link";
import { setActiveTarget, setEquipped, setEquippedPet, useActivity } from "@/components/activity-store";
import {
  CharacterSprite,
  cosmeticColor,
  slotsHiddenByCostume,
} from "@/components/CharacterSprite";
import { PetEgg } from "@/components/PetEgg";
import { PetSprite } from "@/components/PetSprite";
import { ResetDemoButton } from "@/components/reset-demo";
import {
  character,
  cosmetics,
  actionsToEarn,
  habitRewards,
  hatchMiles,
  isHabitRewardUnlocked,
  nextVariant,
  pets,
  petVariants,
  rewardConditions,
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

function formatMiles(miles: number): string {
  return Number.isInteger(miles) ? String(miles) : miles.toFixed(1);
}

export default function CharacterPage() {
  const {
    totals,
    equipped,
    ownedVariants,
    equippedPet,
    equippedVariant,
    activeTarget,
    eggTracks,
  } = useActivity();

  function toggleEquip(item: Cosmetic) {
    if (!isOwned(item, totals)) return;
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
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10">
      <nav className="flex gap-4 text-sm font-medium">
        <Link href="/" className="text-muted hover:text-foreground">
          Wallet
        </Link>
        <Link href="/character" className="text-primary">
          Character
        </Link>
      </nav>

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
            <span className="mt-1 block text-xs">any healthy habit</span>
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Pets</h2>
        <p className="text-sm leading-6 text-muted">
          Pick one pet and earn its egg with one action per healthy habit each day. Common pets take 5
          actions, Rare pets 12, Epic 25, and Legendary 40. Once that egg is earned, it
          sits in the incubator and walking miles hatches it at the pet&apos;s price. Alt
          is a second egg of the same pet, hatched at the same miles. Shiny is a third
          egg, gold, hatched at double miles. Progress stays if you switch targets.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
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
                    return (
                      <li key={variant}>
                        <button
                          type="button"
                          onClick={() =>
                            hatched ? setEquippedPet(pet.id, variant) : setActiveTarget(pet.id)
                          }
                          className="flex w-full items-start gap-2 text-left"
                        >
                          <PetEgg id={pet.id} variant={variant} size={18} decorative />
                          <span className="min-w-0">
                            <span
                              className={`block text-xs ${hatched ? "text-foreground" : "text-muted"}`}
                            >
                              {variantLabel(pet, variant)}
                            </span>
                            {hatched ? (
                              <span className="mt-1 block text-xs font-medium text-primary">
                                {isEquipped && equippedVariant === variant ? "Equipped" : "Hatched"}
                              </span>
                            ) : isTarget && isNext ? (
                              <span className="mt-1 block text-xs font-medium text-primary">
                                Target
                              </span>
                            ) : null}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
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
                      } ${isEquipped && !hiddenByCostume ? "ring-2 ring-primary" : ""}`}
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
        <p className="text-sm leading-6 text-muted">
          One target at a time. Earn its egg with one action per healthy habit each day, then walk miles to hatch it.
          Switching keeps the progress you already logged.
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
                      ? `${formatMiles(targetTrack.miles)} / ${formatMiles(hatchMiles(targetPet, targetVariant))} miles`
                      : `${targetTrack.actions} / ${actionsToEarn(targetPet.tier)} actions`}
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
                        : (targetTrack.actions / actionsToEarn(targetPet.tier)) * 100,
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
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

      <ResetDemoButton />
    </main>
  );
}
