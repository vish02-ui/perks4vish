import { cacheLife } from "next/cache";
import Link from "next/link";
import { CharacterSprite } from "@/components/CharacterSprite";
import { character, purses, transactions } from "@/lib/data";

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
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-accent">
            {character.streakDays} day streak
          </p>
          <Link
            href="/character"
            aria-label="Open character profile"
            className="character-bob block shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <CharacterSprite
              equipped={character.equipped}
              size={64}
              decorative
            />
          </Link>
        </div>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Purses</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {purses.map((purse) => {
            const remainingDays = daysUntil(purse.expiresOn, todayStartMs);
            const expiringSoon = remainingDays < 14;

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
    </main>
  );
}
