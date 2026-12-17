import type { HabitLogEntry } from "@/lib/data";

function localDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatMiles(miles: number): string {
  return Number.isInteger(miles) ? String(miles) : miles.toFixed(1);
}

const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" });

export function MilesWeekChart({ logs, today }: { logs: HabitLogEntry[]; today: Date }) {
  const todayIso = localDateString(today);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - index));
    const iso = localDateString(date);
    const miles = logs
      .filter((entry) => entry.habit === "miles-walked" && entry.loggedOn === iso)
      .reduce((sum, entry) => sum + entry.amount, 0);
    return {
      iso,
      label: `${weekday.format(date)} ${date.getDate()}`,
      miles,
      isToday: iso === todayIso,
    };
  });
  const total = days.reduce((sum, day) => sum + day.miles, 0);
  const max = Math.max(...days.map((day) => day.miles), 1);
  const totalLabel = `${formatMiles(total)} ${total === 1 ? "mile" : "miles"} this week`;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-foreground">{totalLabel}</h2>
      <div className="rounded-2xl border border-border bg-surface p-3 sm:p-4">
        <div className="flex items-end gap-1">
          {days.map((day) => (
            <div key={day.iso} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <div className="flex h-24 w-full max-w-8 flex-col justify-end">
                <span className="pb-1 text-center text-[11px] leading-none text-foreground tabular-nums">
                  {formatMiles(day.miles)}
                </span>
                <div
                  className={day.miles > 0 ? "w-full rounded-sm bg-primary" : "h-0.5 w-full bg-border"}
                  style={
                    day.miles > 0
                      ? { height: `calc((100% - 14px) * ${day.miles / max})` }
                      : undefined
                  }
                />
              </div>
              <span
                className={`w-full text-center text-[11px] leading-tight ${
                  day.isToday ? "font-semibold text-primary" : "text-muted"
                }`}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
