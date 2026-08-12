import { formatFxrp, formatArs } from "@/lib/format";

export function PoolProgress({
  contributed,
  goal,
  arsRate,
  size = "md",
}: {
  contributed: number;
  goal: number;
  arsRate?: number;
  size?: "sm" | "md" | "lg";
}) {
  const pct = goal > 0 ? Math.min(100, (contributed / goal) * 100) : 0;
  const complete = pct >= 100;
  const barH = size === "lg" ? "h-4" : size === "sm" ? "h-2" : "h-3";
  const amountCls =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "sm"
      ? "text-sm"
      : "text-lg";

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className={`num font-bold text-foreground ${amountCls}`}>
            {formatFxrp(contributed)}
            <span className="text-muted-foreground"> / {formatFxrp(goal)}</span>
          </p>
          {arsRate ? (
            <p className="num mt-0.5 text-xs text-muted-foreground">
              {formatArs(contributed * arsRate)} de {formatArs(goal * arsRate)}
            </p>
          ) : null}
        </div>
        <span
          className={`num shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
            complete
              ? "bg-success/15 text-success"
              : "bg-primary/10 text-primary"
          }`}
        >
          {pct.toFixed(pct >= 99.95 ? 0 : 1)}%
        </span>
      </div>
      <div
        className={`relative w-full overflow-hidden rounded-full bg-secondary ${barH}`}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${
            complete
              ? "bg-gradient-to-r from-success to-success/80"
              : "bg-gradient-to-r from-primary via-primary to-accent"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
