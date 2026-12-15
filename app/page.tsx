import { cacheLife } from "next/cache";
import { purses, transactions } from "@/lib/data";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

async function getTodayStartMs(): Promise<number> {
  "use cache";
  cacheLife("days");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.getTime();
}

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

export default async function Home() {
  const totalAvailable = purses.reduce((sum, purse) => sum + purse.balance, 0);
  const purseNames = new Map(purses.map((purse) => [purse.id, purse.name]));
  const todayStartMs = await getTodayStartMs();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">
          Perks4Vish
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Available balance
        </h1>
        <p className="text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {currency.format(totalAvailable)}
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Combined balance across {purses.length} purses
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          Purses
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {purses.map((purse) => {
            const remainingDays = daysUntil(purse.expiresOn, todayStartMs);
            const expiringSoon = remainingDays < 14;

            return (
              <article
                key={purse.id}
                className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {purse.name}
                    </h3>
                    <p className="mt-1 text-sm capitalize text-zinc-500">
                      {purse.category.replace("-", " ")}
                    </p>
                  </div>
                  <p className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                    {currency.format(purse.balance)}
                  </p>
                </div>

                <p
                  className={
                    expiringSoon
                      ? "text-sm font-medium text-amber-700 dark:text-amber-400"
                      : "text-sm text-zinc-600 dark:text-zinc-400"
                  }
                >
                  {expiringSoon
                    ? `Expires ${formatDate(purse.expiresOn)} · ${remainingDays} days left`
                    : `Expires ${formatDate(purse.expiresOn)}`}
                </p>

                <div>
                  <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                    Eligible items
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {purse.eligibleItems.map((item) => (
                      <li
                        key={item}
                        className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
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
        <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          Recent transactions
        </h2>
        <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {transactions.map((transaction) => {
            const declined = transaction.status === "declined";

            return (
              <li
                key={transaction.id}
                className="flex flex-col gap-2 bg-white px-5 py-4 sm:flex-row sm:items-start sm:justify-between dark:bg-zinc-950"
              >
                <div className="min-w-0">
                  <p className="font-medium text-zinc-950 dark:text-zinc-50">
                    {transaction.merchant}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {transaction.item} · {purseNames.get(transaction.purseId)} ·{" "}
                    {formatDateTime(transaction.occurredAt)}
                  </p>
                  {declined && transaction.declineReason ? (
                    <p className="mt-1 text-sm text-red-700 dark:text-red-400">
                      {transaction.declineReason}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <p
                    className={
                      declined
                        ? "font-medium text-zinc-400 line-through"
                        : "font-medium text-zinc-950 dark:text-zinc-50"
                    }
                  >
                    {currency.format(transaction.amount)}
                  </p>
                  <span
                    className={
                      declined
                        ? "rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300"
                        : "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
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
    </main>
  );
}
