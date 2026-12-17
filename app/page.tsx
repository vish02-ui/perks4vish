"use client";

import { io } from "next/cache";
import Link from "next/link";
import { use, useState, type FormEvent } from "react";
import { logHabit, setEquippedPet, useActivity, type HatchedEgg } from "@/components/activity-store";
import { CharacterSprite } from "@/components/CharacterSprite";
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
  actionsToEarn,
  hatchMiles,
  nextVariant,
  pets,
  pursesOn,
  rewardConditions,
  transactionsOn,
  type Habit,
  type HabitCondition,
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
  const { totals, equipped, logs, equippedPet, equippedVariant, activeTarget, ownedVariants, eggTracks } =
    useActivity();
  const [habit, setHabit] = useState<Habit>("miles-walked");
  const [amount, setAmount] = useState("");
  const [celebrations, setCelebrations] = useState<HabitReward[]>([]);
  const [hatches, setHatches] = useState<HatchedEgg[]>([]);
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
        ? `${targetPet.name} egg: ${formatAmount(targetTrack.miles)} / ${formatAmount(hatchMiles(targetPet, targetVariant))} miles`
        : `${targetPet.name} egg: ${targetTrack.actions} / ${actionsToEarn(targetPet.tier)} actions`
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

  function handleLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (oneTime) {
      if (totals[habit] >= 1) return;
      celebrate(logHabit(habit, 1));
      return;
    }
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return;
    celebrate(logHabit(habit, value));
    setAmount("");
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-6">
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/" className="text-primary">
              Wallet
            </Link>
            <Link href="/character" className="text-muted hover:text-foreground">
              Character
            </Link>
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
              <p className="text-xs text-muted">any healthy habit</p>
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
          <Link href="/character" className="text-sm font-medium text-primary">
            Equip it on your character
          </Link>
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
            const expiringSoon = remainingDays < 14;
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
                  <div className="shrink-0 text-right">
                    <p className="text-xl font-semibold text-foreground">
                      {currency.format(purse.balance)}
                    </p>
                    <p className="text-xs text-muted">remaining</p>
                  </div>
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
          onSubmit={handleLog}
          className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
              Habit
              <select
                value={habit}
                onChange={(event) => setHabit(event.target.value as Habit)}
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
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="rounded-xl border border-border bg-background px-3 py-2 font-normal text-foreground"
                />
              </label>
            )}
          </div>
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
              <p className="text-sm font-medium text-foreground">Knight Costume</p>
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

      <ResetDemoButton onReset={() => setCelebrations([])} />
    </main>
  );
}
