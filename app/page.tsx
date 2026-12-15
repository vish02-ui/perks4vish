"use client";

import { io } from "next/cache";
import Link from "next/link";
import { use, useState, type FormEvent } from "react";
import { logHabit, useActivity } from "@/components/activity-store";
import { CharacterSprite } from "@/components/CharacterSprite";
import { ResetDemoButton } from "@/components/reset-demo";
import {
  character,
  cosmetics,
  habitProgress,
  habitRewards,
  isHabitRewardUnlocked,
  purses,
  rewardConditions,
  transactions,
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
  return Math.round((expiry.getTime() - todayStartMs) / 86_400_000);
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
  const { totals, equipped } = useActivity();
  const [habit, setHabit] = useState<Habit>("miles-walked");
  const [amount, setAmount] = useState("");
  const [celebrations, setCelebrations] = useState<HabitReward[]>([]);
  use(io());
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStartMs = today.getTime();

  const totalAvailable = purses.reduce((sum, purse) => sum + purse.balance, 0);
  const purseNames = new Map(purses.map((purse) => [purse.id, purse.name]));
  const distanceLabel = nextUnlockLabel(totals);
  const oneTime = isOneTime(habit);
  const completed = oneTime && totals[habit] >= 1;

  function celebrate(rewards: HabitReward[]) {
    if (rewards.length === 0) return;
    setCelebrations((current) => [
      ...rewards,
      ...current.filter((shown) => !rewards.some((reward) => reward.id === shown.id)),
    ]);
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
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-10">
      <header className="flex items-start justify-between gap-6">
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
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3">
            <p className="text-sm font-medium text-accent">
              {character.streakDays} day streak
            </p>
            <Link
              href="/character"
              aria-label="Open character profile"
              className="character-bob block shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <CharacterSprite equipped={equipped} size={64} decorative />
            </Link>
          </div>
          {distanceLabel ? (
            <p className="text-right text-sm text-muted">{distanceLabel}</p>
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
        </form>
      </section>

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
                  <p className="text-xl font-semibold text-foreground">
                    {currency.format(purse.balance)}
                  </p>
                </div>

                <div>
                  <div className="h-2 overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${used}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted">{used}% used</p>
                </div>

                <p
                  className={
                    expiringSoon
                      ? "text-sm font-medium text-warning"
                      : "text-sm text-muted"
                  }
                >
                  {expiringSoon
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
                    {currency.format(transaction.amount)}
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

      <ResetDemoButton onReset={() => setCelebrations([])} />
    </main>
  );
}
