import { type Purse, type PurseCategory, type Transaction } from "@/lib/data";

const categoryOrder: PurseCategory[] = ["meals", "transit", "wellness", "gift-card"];

const categoryLabel: Record<PurseCategory, string> = {
  meals: "Meals",
  transit: "Transit",
  wellness: "Wellness",
  "gift-card": "Gift Card",
};

/** One palette token per purse category, shared by both charts. */
const categoryColor: Record<PurseCategory, string> = {
  meals: "var(--primary)",
  transit: "var(--accent)",
  wellness: "var(--warning)",
  "gift-card": "var(--danger)",
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function daysUntil(isoDate: string, todayStartMs: number): number {
  const expiry = new Date(`${isoDate}T00:00:00`);
  return Math.max(0, Math.round((expiry.getTime() - todayStartMs) / 86_400_000));
}

function expiryPhrase(days: number): string {
  if (days === 0) return "expires today";
  if (days === 1) return "expires in 1 day";
  return `expires in ${days} days`;
}

function approvedSpend(list: Transaction[], purseList: Purse[]) {
  const purseById = new Map(purseList.map((purse) => [purse.id, purse]));
  const spent = new Map<PurseCategory, number>(categoryOrder.map((category) => [category, 0]));
  for (const transaction of list) {
    if (transaction.status !== "approved") continue;
    const purse = purseById.get(transaction.purseId);
    if (!purse) continue;
    spent.set(purse.category, (spent.get(purse.category) ?? 0) + transaction.amount);
  }
  const total = categoryOrder.reduce((sum, category) => sum + (spent.get(category) ?? 0), 0);
  const rows = categoryOrder.map((category) => {
    const amount = spent.get(category) ?? 0;
    return {
      category,
      amount,
      share: total > 0 ? Math.round((amount / total) * 100) : 0,
    };
  });
  rows.sort(
    (a, b) =>
      b.amount - a.amount ||
      categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category),
  );
  return { rows, total };
}

function SpendingDonut({
  rows,
  total,
}: {
  rows: { category: PurseCategory; amount: number }[];
  total: number;
}) {
  const size = 148;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  let cursor = 0;
  const slices = rows.filter((row) => row.amount > 0 && total > 0);

  return (
    <div className="relative h-[148px] w-[148px] shrink-0">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
        className="block"
      >
        <g transform={`rotate(-90 ${center} ${center})`}>
          {slices.length === 0 ? (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth={stroke}
            />
          ) : (
            slices.map((row) => {
              const length = (row.amount / total) * circumference;
              const dash = `${length} ${circumference - length}`;
              const offset = cursor;
              cursor += length;
              return (
                <circle
                  key={row.category}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={categoryColor[row.category]}
                  strokeWidth={stroke}
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                />
              );
            })
          )}
        </g>
      </svg>
      <p className="absolute inset-0 flex items-center justify-center px-7 text-center text-xs font-semibold leading-4 text-foreground">
        {currency.format(total)} spent
      </p>
    </div>
  );
}

export function Insights({
  purses,
  transactions,
  todayStartMs,
}: {
  purses: Purse[];
  transactions: Transaction[];
  todayStartMs: number;
}) {
  const { rows, total } = approvedSpend(transactions, purses);
  const balanceTotal = purses.reduce((sum, purse) => sum + purse.balance, 0);
  const expiring = purses
    .map((purse) => ({ purse, days: daysUntil(purse.expiresOn, todayStartMs) }))
    .filter((item) => item.purse.balance > 0 && item.days >= 0 && item.days <= 14)
    .sort((a, b) => a.days - b.days);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-foreground">Insights</h2>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <h3 className="text-sm font-medium text-foreground">Spending by category</h3>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <SpendingDonut rows={rows} total={total} />
          <ul className="flex w-full min-w-0 flex-col gap-2 sm:w-auto">
            {rows.map((row) => (
              <li key={row.category} className="flex min-w-0 items-center gap-2 text-sm">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: categoryColor[row.category] }}
                />
                <span className="min-w-0 text-foreground">{categoryLabel[row.category]}</span>
                <span className="shrink-0 text-muted">
                  {currency.format(row.amount)} · {row.share}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {expiring.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {expiring.map(({ purse, days }) => (
            <li
              key={purse.id}
              className="rounded-2xl border border-border bg-surface px-4 py-3 text-sm text-foreground"
            >
              {currency.format(purse.balance)} in {purse.name} {expiryPhrase(days)}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div>
          <h3 className="text-sm font-medium text-foreground">Balance by purse</h3>
          <p className="mt-1 text-lg font-semibold text-foreground">
            Total available {currency.format(balanceTotal)}
          </p>
        </div>
        <div className="flex h-4 overflow-hidden rounded-full bg-border">
          {purses.map((purse) =>
            purse.balance > 0 && balanceTotal > 0 ? (
              <div
                key={purse.id}
                style={{
                  width: `${(purse.balance / balanceTotal) * 100}%`,
                  backgroundColor: categoryColor[purse.category],
                }}
              />
            ) : null,
          )}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {purses.map((purse) => (
            <li key={purse.id} className="flex min-w-0 items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: categoryColor[purse.category] }}
              />
              <span className="text-foreground">{purse.name}</span>
              <span className="text-muted">{currency.format(purse.balance)} remaining</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
