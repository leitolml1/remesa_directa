import { TrendingDown, Sparkles } from "lucide-react";
import { useSavings } from "@/hooks/use-savings";
import { useI18n } from "@/lib/i18n";
import { formatArs } from "@/lib/format";

export function SavingsWidget({
  amountFxrp,
  compact = false,
}: {
  amountFxrp: number | null;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const q = useSavings(amountFxrp);

  if (!amountFxrp || amountFxrp <= 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 bg-secondary/40 p-4 text-sm text-muted-foreground">
        {t("savings.enterAmount")}
      </div>
    );
  }

  if (q.isLoading && !q.data) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-secondary/60" />
        ))}
      </div>
    );
  }

  if (q.isError || !q.data) {
    return (
      <div className="rounded-2xl border border-border/70 bg-secondary/40 p-4 text-xs text-muted-foreground">
        {t("savings.calcError")}
      </div>
    );
  }

  const { bancoTradicional, mtoDigital, remesaDirecta, ahorroVsBancoArs, ahorroVsBancoPct, montoArs, fuente } = q.data;

  const maxRecibe = Math.max(
    bancoTradicional.recibeArs,
    mtoDigital.recibeArs,
    remesaDirecta.recibeArs,
  );

  const rows = [
    { key: "banco", label: t("savings.bank"), data: bancoTradicional, tone: "bg-destructive/70" },
    { key: "mto", label: t("savings.mto"), data: mtoDigital, tone: "bg-warm" },
    { key: "rd", label: t("savings.rd"), data: remesaDirecta, tone: "bg-primary", best: true },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            {t("savings.vsBank")}
          </p>
          <p className="num mt-1 text-2xl font-bold text-foreground">
            {formatArs(ahorroVsBancoArs)}
            <span className="ml-2 text-sm font-semibold text-success">
              −{ahorroVsBancoPct.toFixed(1)}%
            </span>
          </p>
        </div>
        <div className="rounded-lg bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
          <TrendingDown className="mr-1 inline h-3 w-3" />
          {t("savings.lessFee")}
        </div>
      </div>

      <div className="space-y-2">
        {rows.map((r) => {
          const pct = maxRecibe > 0 ? (r.data.recibeArs / maxRecibe) * 100 : 0;
          return (
            <div key={r.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className={r.best ? "font-semibold text-primary" : "text-muted-foreground"}>
                  {r.label}
                  {r.best && " ✓"}
                </span>
                <span className="num font-semibold text-foreground">
                  {formatArs(r.data.recibeArs)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className={`h-full rounded-full ${r.tone} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {!compact && (
                <p className="text-[10px] text-muted-foreground">
                  {t("savings.fee")} {r.data.comisionPct.toFixed(2)}% ·{" "}
                  {formatArs(r.data.comisionArs)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!compact && (
        <p className="text-[10px] text-muted-foreground">
          {t("savings.totalSent")}: {formatArs(montoArs)} · {t("savings.source")}: {fuente}
        </p>
      )}
    </div>
  );
}
