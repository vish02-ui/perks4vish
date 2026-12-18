"use client";

import { io } from "next/cache";
import Link from "next/link";
import { use, useEffect, useRef, useState, type FormEvent } from "react";
import {
  getActivitySnapshot,
  logHabit,
  setEquipped,
  setEquippedPet,
  useActivity,
  type HatchedEgg,
} from "@/components/activity-store";
import { CharacterSprite, slotsHiddenByCostume } from "@/components/CharacterSprite";
import { DemoHelpButton, DemoHelpPanel, DemoHelpProvider } from "@/components/demo-help";
import { Insights } from "@/components/Insights";
import { MilesWeekChart } from "@/components/MilesWeekChart";
import { ProgressMeter } from "@/components/ProgressMeter";
import { ResetDemoButton } from "@/components/reset-demo";
import {
  character,
  cosmetics,
  habitProgress,
  habitRewards,
  isHabitRewardUnlocked,
  earnProgressLabel,
  hatchMiles,
  hatchProgressLabel,
  nextVariant,
  pets,
  pursesOn,
  rewardConditions,
  transactionsOn,
  type Habit,
  type HabitCondition,
  type Cosmetic,
  type HabitReward,
  type HabitTotals,
  type Purse,
} from "@/lib/data";

const habits: Habit[] = [
  "miles-walked",
  "sleep-hours",
  "food-logs",
  "water-intake",
  "annual-checkup",
  "flu-shot",
];

const habitLabels: Record<Habit, string> = {
  "miles-walked": "Miles walked",
  "sleep-hours": "Sleep hours",
  "food-logs": "Food logs",
  "water-intake": "Water intake",
  "annual-checkup": "Annual checkup",
  "flu-shot": "Flu shot",
};

const singularUnit: Record<string, string> = {
  miles: "mile",
  hours: "hour",
  logs: "log",
  glasses: "glass",
  visits: "visit",
  shots: "shot",
};

function isOneTime(habit: Habit): boolean {
  return habit === "annual-checkup" || habit === "flu-shot";
}

const amountUnit: Partial<Record<Habit, string>> = {
  "miles-walked": "miles",
  "sleep-hours": "hours",
  "food-logs": "servings",
  "water-intake": "glasses",
};

/** Inclusive maximum for one log. One-time habits have no amount. */
const logCap: Partial<Record<Habit, number>> = {
  "miles-walked": 30,
  "sleep-hours": 16,
  "food-logs": 10,
  "water-intake": 20,
};

function loggedPhrase(habit: Habit, amount: number): string {
  const n = formatAmount(amount);
  if (habit === "miles-walked") return `Logged ${n} ${amount === 1 ? "mile" : "miles"}.`;
  if (habit === "sleep-hours") {
    return `Logged ${n} ${amount === 1 ? "hour" : "hours"} of sleep.`;
  }
  if (habit === "food-logs") {
    return `Logged ${n} ${amount === 1 ? "serving" : "servings"} of food.`;
  }
  if (habit === "water-intake") {
    return `Logged ${n} ${amount === 1 ? "glass" : "glasses"} of water.`;
  }
  if (habit === "annual-checkup") return "Logged an annual checkup.";
  return "Logged a flu shot.";
}

function capPhrase(habit: Habit): string {
  if (habit === "miles-walked") return "Enter 30 miles or less.";
  if (habit === "sleep-hours") return "Enter 16 hours of sleep or less.";
  if (habit === "food-logs") return "Enter 10 food logs or less.";
  return "Enter 20 glasses of water or less.";
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function daysUntil(isoDate: string, todayStartMs: number): number {
  const expiry = new Date(`${isoDate}T00:00:00`);
  return Math.max(0, Math.round((expiry.getTime() - todayStartMs) / 86_400_000));
}

function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(`${isoDate}T00:00:00`));
}

function formatDateTime(isoDateTime: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoDateTime));
}

function formatAmount(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(1);
}

function formatTotal(amount: number, unit: string): string {
  const label = amount === 1 ? (singularUnit[unit] ?? unit) : unit;
  return `${formatAmount(amount)} ${label}`;
}

function percentUsed(purse: Purse): number {
  if (purse.totalIssued <= 0) return 0;
  const used = Math.min(
    purse.totalIssued,
    Math.max(0, purse.totalIssued - purse.balance),
  );
  return Math.round((used / purse.totalIssued) * 100);
}

function unitFor(habit: Habit): string {
  return habitProgress.find((entry) => entry.habit === habit)?.unit ?? "";
}

function conditionGap(condition: HabitCondition, totals: HabitTotals): string | null {
  const left = condition.threshold - totals[condition.habit];
  if (left <= 0) return null;
  if (isOneTime(condition.habit)) return habitLabels[condition.habit];
  return formatTotal(left, unitFor(condition.habit));
}

function nextUnlockLabel(totals: HabitTotals): string | null {
  const locked = habitRewards.filter((reward) => !isHabitRewardUnlocked(reward, totals));
  const next =
    locked.find((reward) =>
      rewardConditions(reward).some((condition) => condition.habit === "miles-walked"),
    ) ?? locked[0];
  if (!next) return null;

  const gaps = rewardConditions(next)
    .map((condition) => conditionGap(condition, totals))
    .filter((gap): gap is string => gap !== null);
  const cosmetic = cosmetics.find((item) => item.id === next.cosmeticId);
  return `${gaps.join(" + ")} to ${cosmetic?.name ?? "the next reward"}`;
}

export default function Home() {
  const {
    totals,
    equipped,
    logs,
    equippedPet,
    equippedVariant,
    activeTarget,
    ownedVariants,
    eggTracks,
  } = useActivity();
  const [habit, setHabit] = useState<Habit>("miles-walked");
  const [amount, setAmount] = useState("");
  const [celebrations, setCelebrations] = useState<HabitReward[]>([]);
  const [hatches, setHatches] = useState<HatchedEgg[]>([]);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [logNotice, setLogNotice] = useState<string | null>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    };
  }, []);
  use(io());
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStartMs = today.getTime();

  const purses = pursesOn(today);
  const transactions = transactionsOn(today);
  const totalAvailable = purses.reduce((sum, purse) => sum + purse.balance, 0);
  const purseNames = new Map(purses.map((purse) => [purse.id, purse.name]));
  const distanceLabel = nextUnlockLabel(totals);
  const targetPet = pets.find((pet) => pet.id === activeTarget) ?? null;
  const targetVariant = targetPet ? nextVariant(ownedVariants[targetPet.id] ?? []) : null;
  const targetTrack =
    targetPet && targetVariant ? eggTracks[targetPet.id][targetVariant] : null;
  const eggLine =
    targetPet && targetVariant && targetTrack
      ? targetTrack.earned
        ? `${targetPet.name} egg: ${hatchProgressLabel(targetTrack.miles, hatchMiles(targetPet, targetVariant))}`
        : `${targetPet.name} egg: ${earnProgressLabel(targetPet.id, targetVariant, targetTrack.days, logs)}`
      : null;
  const oneTime = isOneTime(habit);
  const completed = oneTime && totals[habit] >= 1;

  function celebrate(result: { rewards: HabitReward[]; hatch: HatchedEgg | null }) {
    if (result.rewards.length > 0) {
      setCelebrations((current) => [
        ...result.rewards,
        ...current.filter((shown) => !result.rewards.some((reward) => reward.id === shown.id)),
      ]);
    }
    if (result.hatch) {
      setHatches((current) => [
        result.hatch!,
        ...current.filter(
          (shown) =>
            shown.petId !== result.hatch!.petId || shown.variant !== result.hatch!.variant,
        ),
      ]);
    }
  }

  function showNotice(message: string) {
    setLogNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setLogNotice(null), 6000);
  }

  function eggNotice(): string | null {
    const next = getActivitySnapshot();
    const pet = pets.find((item) => item.id === next.activeTarget) ?? null;
    const variant = pet ? nextVariant(next.ownedVariants[pet.id] ?? []) : null;
    const track = pet && variant ? next.eggTracks[pet.id][variant] : null;
    if (!pet || !variant || !track) return null;
    return track.earned
      ? `${pet.name} egg: ${hatchProgressLabel(track.miles, hatchMiles(pet, variant))}`
      : `${pet.name} egg: ${earnProgressLabel(pet.id, variant, track.days, next.logs)}`;
  }

  function equipReward(reward: HabitReward) {
    const item = cosmetics.find((cosmetic) => cosmetic.id === reward.cosmeticId);
    if (!item) return;
    const costumeHidesSlot =
      equipped.costume !== null && slotsHiddenByCostume(equipped.costume).includes(item.slot);
    setEquipped({
      ...equipped,
      ...(costumeHidesSlot ? { costume: null } : {}),
      [item.slot]: item.id,
    });
  }

  function rewardIsWorn(item: Cosmetic): boolean {
    if (equipped[item.slot] !== item.id) return false;
    return !(
      equipped.costume !== null && slotsHiddenByCostume(equipped.costume).includes(item.slot)
    );
  }

  function clearLogForm() {
    setCelebrations([]);
    setHatches([]);
    setHabit("miles-walked");
    setAmount("");
    setAmountError(null);
    setLogNotice(null);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    amountRef.current?.setCustomValidity("");
  }

  function handleLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLogNotice(null);
    if (oneTime) {
      if (totals[habit] >= 1) return;
      setAmountError(null);
      celebrate(logHabit(habit, 1));
      const egg = eggNotice();
      showNotice(egg ? `${loggedPhrase(habit, 1)} ${egg}` : loggedPhrase(habit, 1));
      return;
    }
    const raw = amount.trim();
    const value = Number(raw);
    const cap = logCap[habit];
    let message: string | null = null;
    if (raw === "" || !Number.isFinite(value)) {
      message = "Enter an amount.";
    } else if (value <= 0) {
      message = "Enter an amount greater than zero.";
    } else if (cap !== undefined && value > cap) {
      message = capPhrase(habit);
    }
    if (message) {
      setAmountError(message);
      amountRef.current?.setCustomValidity(message);
      amountRef.current?.reportValidity();
      return;
    }
    amountRef.current?.setCustomValidity("");
    setAmountError(null);
    celebrate(logHabit(habit, value));
    const egg = eggNotice();
    showNotice(egg ? `${loggedPhrase(habit, value)} ${egg}` : loggedPhrase(habit, value));
    setAmount("");
  }

  return (
    <DemoHelpProvider>
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-6">
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium">
            <Link href="/" className="text-primary">
              Wallet
            </Link>
            <Link href="/character" className="text-muted hover:text-foreground">
              Character
            </Link>
            <DemoHelpButton />
          </nav>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium tracking-wide text-muted uppercase">
              Perks4Vish
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Available balance
            </h1>
            <p className="text-4xl font-semibold tracking-tight text-foreground">
              {currency.format(totalAvailable)}
            </p>
            <p className="text-sm text-muted">
              Combined balance across {purses.length} purses
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 self-end sm:self-auto">
          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-sm font-medium text-accent">
                {character.streakDays} day streak
              </p>
              <p className="text-xs text-muted">any healthy habit, today counts</p>
            </div>
            <Link
              href="/character"
              aria-label="Open character profile"
              className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <CharacterSprite
                equipped={equipped}
                pet={equippedPet}
                petVariant={equippedVariant}
                size={64}
                decorative
              />
            </Link>
          </div>
          {distanceLabel ? (
            <p className="max-w-44 text-right text-xs text-muted sm:max-w-none sm:text-sm">
              {distanceLabel}
            </p>
          ) : null}
        </div>
      </header>

      <DemoHelpPanel />

      {celebrations.map((reward) => (
        <section
          key={reward.id}
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-accent bg-accent/10 p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold text-accent">
              {cosmetics.find((item) => item.id === reward.cosmeticId)?.name ?? "Reward"}{" "}
              unlocked
            </h2>
            <button
              type="button"
              onClick={() =>
                setCelebrations((current) =>
                  current.filter((shown) => shown.id !== reward.id),
                )
              }
              className="text-sm font-medium text-muted hover:text-foreground"
            >
              Dismiss
            </button>
          </div>
          <p className="text-sm leading-6 text-foreground">{reward.trivia}</p>
          <div className="flex flex-wrap items-center gap-4">
            {(() => {
              const item = cosmetics.find((cosmetic) => cosmetic.id === reward.cosmeticId);
              if (item && rewardIsWorn(item)) {
                return <p className="text-sm font-medium text-primary">Equipped</p>;
              }
              return (
                <button
                  type="button"
                  onClick={() => equipReward(reward)}
                  className="text-sm font-medium text-primary"
                >
                  Equip it
                </button>
              );
            })()}
            <Link href="/character" className="text-sm font-medium text-primary">
              View it on the character page
            </Link>
          </div>
        </section>
      ))}

      {hatches.map((hatch) => {
        const pet = pets.find((item) => item.id === hatch.petId);
        const color =
          hatch.variant === "alt" ? "Alt color" : hatch.variant === "shiny" ? "Shiny" : "Base color";
        return (
          <section
            key={`${hatch.petId}-${hatch.variant}`}
            role="status"
            className="flex flex-col gap-3 rounded-2xl border border-accent bg-accent/10 p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-semibold text-accent">
                {color} {pet?.name ?? "Pet"} hatched
              </h2>
              <button
                type="button"
                onClick={() =>
                  setHatches((current) =>
                    current.filter(
                      (shown) =>
                        shown.petId !== hatch.petId || shown.variant !== hatch.variant,
                    ),
                  )
                }
                className="text-sm font-medium text-muted hover:text-foreground"
              >
                Dismiss
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setEquippedPet(hatch.petId, hatch.variant);
                setHatches((current) =>
                  current.filter(
                    (shown) => shown.petId !== hatch.petId || shown.variant !== hatch.variant,
                  ),
                );
              }}
              className="self-start text-sm font-medium text-primary"
            >
              Equip
            </button>
          </section>
        );
      })}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Purses</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {purses.map((purse) => {
            const remainingDays = daysUntil(purse.expiresOn, todayStartMs);
            const expiringSoon = purse.balance > 0 && remainingDays <= 30;
            const used = percentUsed(purse);

            return (
              <article
                key={purse.id}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {purse.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted capitalize">
                      {purse.category.replace("-", " ")}
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-sm text-foreground">
                    <span className="text-xl font-semibold">
                      {currency.format(purse.balance)}
                    </span>{" "}
                    remaining of {currency.format(purse.totalIssued)}
                  </p>
                </div>

                <ProgressMeter label="Used" value={`${used}% used`} percent={used} />

                <p
                  className={
                    expiringSoon
                      ? "text-sm font-medium text-warning"
                      : "text-sm text-muted"
                  }
                >
                  {remainingDays === 0
                    ? `Expires today`
                    : expiringSoon
                      ? `Expires ${formatDate(purse.expiresOn)} · ${remainingDays} days left`
                      : `Expires ${formatDate(purse.expiresOn)}`}
                </p>

                <div>
                  <p className="text-xs font-medium tracking-wide text-muted uppercase">
                    Eligible items
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {purse.eligibleItems.map((item) => (
                      <li
                        key={item}
                        className="rounded-full bg-background px-2.5 py-1 text-xs text-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <Insights purses={purses} transactions={transactions} todayStartMs={todayStartMs} />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">
          Recent transactions
        </h2>
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
          {transactions.map((transaction) => {
            const declined = transaction.status === "declined";

            return (
              <li
                key={transaction.id}
                className="flex flex-col gap-2 bg-surface px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium text-foreground">
                    {transaction.merchant}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {transaction.item} · {purseNames.get(transaction.purseId)} ·{" "}
                    {formatDateTime(transaction.occurredAt)}
                  </p>
                  {declined && transaction.declineReason ? (
                    <p className="mt-1 text-sm text-danger">
                      {transaction.declineReason}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <p
                    className={
                      declined
                        ? "font-medium text-muted line-through"
                        : "font-medium text-foreground"
                    }
                  >
                    -{currency.format(transaction.amount)}
                  </p>
                  <span
                    className={
                      declined
                        ? "rounded-full bg-danger/10 px-2.5 py-1 text-xs font-medium text-danger"
                        : "rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                    }
                  >
                    {declined ? "Declined" : "Approved"}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <MilesWeekChart logs={logs} today={today} />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Log activity</h2>
        <form
          noValidate
          onSubmit={handleLog}
          className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
              Habit
              <select
                value={habit}
                onChange={(event) => {
                  setHabit(event.target.value as Habit);
                  setAmountError(null);
                  amountRef.current?.setCustomValidity("");
                }}
                className="rounded-xl border border-border bg-background px-3 py-2 font-normal text-foreground"
              >
                {habits.map((option) => (
                  <option key={option} value={option}>
                    {habitLabels[option]}
                  </option>
                ))}
              </select>
            </label>
            {oneTime ? (
              <div className="flex flex-col gap-2 text-sm font-medium text-foreground">
                <span>Status</span>
                <p className="rounded-xl border border-border bg-background px-3 py-2 font-normal text-muted">
                  {completed ? "Completed" : "Not yet logged"}
                </p>
              </div>
            ) : (
              <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                Amount
                <div className="flex items-center gap-2">
                  <input
                    ref={amountRef}
                    type="number"
                    inputMode="decimal"
                    required
                    min={0}
                    max={logCap[habit]}
                    step="any"
                    value={amount}
                    aria-invalid={amountError ? true : undefined}
                    aria-describedby={
                      amountError ? "amount-unit amount-error" : "amount-unit"
                    }
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setAmountError(null);
                      event.target.setCustomValidity("");
                    }}
                    className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2 font-normal text-foreground"
                  />
                  <span
                    id="amount-unit"
                    className="shrink-0 text-sm font-normal text-muted"
                  >
                    {amountUnit[habit]}
                  </span>
                </div>
              </label>
            )}
          </div>
          {amountError ? (
            <p id="amount-error" role="alert" className="text-sm text-danger">
              {amountError}
            </p>
          ) : null}
          {logNotice ? (
            <p role="status" className="text-sm text-foreground">
              {logNotice}
            </p>
          ) : null}
          {completed ? null : (
            <button
              type="submit"
              className="w-fit rounded-full bg-primary px-4 py-2 text-sm font-medium text-background"
            >
              {oneTime ? "Mark done" : "Log activity"}
            </button>
          )}
          <ul className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            {habits.map((option) => (
              <li key={option}>
                <p className="text-muted">{habitLabels[option]}</p>
                <p className="font-medium text-foreground">
                  {formatTotal(totals[option], unitFor(option))}
                </p>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            {eggLine ? <p className="text-sm text-foreground">{eggLine}</p> : null}
            {habitRewards
              .filter((reward) => rewardConditions(reward).length === 1)
              .map((reward) => {
                const cosmetic = cosmetics.find((item) => item.id === reward.cosmeticId);
                if (reward.id === "reward-sunrise") {
                  if (!isHabitRewardUnlocked(reward, totals)) return null;
                  return (
                    <div
                      key={reward.id}
                      className="flex items-baseline justify-between gap-3 text-xs"
                    >
                      <span className="min-w-0 text-foreground">
                        {cosmetic?.name ?? "Sunrise Backdrop"}
                      </span>
                      <span className="shrink-0 text-muted">Complete</span>
                    </div>
                  );
                }
                const condition = rewardConditions(reward)[0];
                const current = totals[condition.habit];
                const goal = condition.threshold;
                return (
                  <ProgressMeter
                    key={reward.id}
                    label={cosmetic?.name ?? "Reward"}
                    value={`${formatAmount(current)} / ${formatAmount(goal)} ${unitFor(condition.habit)}`}
                    percent={(current / goal) * 100}
                    complete={current >= goal}
                  />
                );
              })}
            <div className="flex flex-col gap-2">
              <p className="text-xs text-foreground">Knight Costume</p>
              {rewardConditions(habitRewards.find((reward) => reward.id === "reward-knight")!).map(
                (condition) => {
                  const current = totals[condition.habit];
                  const goal = condition.threshold;
                  return (
                    <ProgressMeter
                      key={condition.habit}
                      label={habitLabels[condition.habit]}
                      value={`${formatAmount(current)} / ${formatAmount(goal)} ${unitFor(condition.habit)}`}
                      percent={(current / goal) * 100}
                      complete={current >= goal}
                    />
                  );
                },
              )}
            </div>
          </div>
        </form>
      </section>

      <ResetDemoButton onReset={clearLogForm} />
    </main>
    </DemoHelpProvider>
  );
}
