export function ProgressMeter({
  label,
  value,
  percent,
  complete = false,
}: {
  label: string;
  value: string;
  percent: number;
  complete?: boolean;
}) {
  const width = Math.max(0, Math.min(100, percent));

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="min-w-0 text-foreground">{label}</span>
        <span className="shrink-0 text-muted">{complete ? "Complete" : value}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-border">
        <div className="h-full bg-primary" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
