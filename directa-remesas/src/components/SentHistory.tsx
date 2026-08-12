import { ArrowUpRight, ExternalLink, Inbox } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  explorerAddress,
  explorerTx,
  formatArs,
  formatToken,
  shortAddress,
} from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { ASSETS } from "@/lib/contracts";
import { useTokenDecimals } from "@/hooks/use-asset-balance";
import { useXrpArs } from "@/hooks/use-xrp-ars";
import { useUsdArs } from "@/hooks/use-usd-ars";
import {
  useRemittanceHistory,
  type AssetRemittance,
  type HistoryDirection,
} from "@/hooks/use-remittance-history";
import { AssetBadge } from "./AssetSelector";

/** Historial combinado FXRP + USDT, enviadas. */
export function SentHistory({
  address,
  arsRate,
}: {
  address?: string;
  arsRate?: number;
}) {
  const { t } = useI18n();

  return (
    <Card className="border-border/70 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <ArrowUpRight className="h-5 w-5 text-primary" />
          {t("history.sent")}
        </CardTitle>
        <CardDescription>{t("history.sentDesc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <HistoryList
          address={address}
          direction="sent"
          fallbackFxrpRate={arsRate}
        />
      </CardContent>
    </Card>
  );
}

/** Historial combinado FXRP + USDT, recibidas. */
export function ReceivedHistory({
  address,
  arsRate,
}: {
  address?: string;
  arsRate?: number;
}) {
  const { t } = useI18n();

  return (
    <Card className="border-border/70 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Inbox className="h-5 w-5 text-primary" />
          {t("history.received")}
        </CardTitle>
        <CardDescription>{t("history.receivedDesc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <HistoryList
          address={address}
          direction="received"
          fallbackFxrpRate={arsRate}
        />
      </CardContent>
    </Card>
  );
}

function HistoryList({
  address,
  direction,
  fallbackFxrpRate,
}: {
  address?: string;
  direction: HistoryDirection;
  fallbackFxrpRate?: number;
}) {
  const { t, lang } = useI18n();
  const fxrpDecimals = useTokenDecimals(ASSETS.fxrp).decimals;
  const usdtDecimals = useTokenDecimals(ASSETS.usdt).decimals;

  const xrpQ = useXrpArs();
  const usdQ = useUsdArs();

  const q = useRemittanceHistory(address, direction, {
    fxrp: fxrpDecimals,
    usdt: usdtDecimals,
  });

  // Cada activo se convierte a ARS con su propia cotizacion.
  const rateFor = (item: AssetRemittance): number | undefined =>
    item.asset === "usdt"
      ? usdQ.data?.usdArs
      : xrpQ.data?.xrpArs ?? fallbackFxrpRate;

  if (q.isLoading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-xl bg-secondary/60"
          />
        ))}
      </div>
    );
  }
  if (q.isError) {
    return (
      <p className="text-sm text-muted-foreground">{t("history.loadError")}</p>
    );
  }

  const items = q.data?.items ?? [];

  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{t("history.noMovements")}</p>
    );
  }

  return (
    <>
      {q.data?.partial && (
        <p className="mb-3 rounded-md border border-border/70 bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
          {t("history.partial")}
        </p>
      )}
      <ul className="divide-y divide-border/60">
        {items.map((item) => {
          const counterparty =
            direction === "sent" ? item.receiver : item.sender;
          const rate = rateFor(item);
          return (
            <li
              key={item.key}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs uppercase tracking-wide text-muted-foreground">
                  {direction === "sent" ? t("history.to") : t("history.from")}
                </p>
                {counterparty ? (
                  <a
                    href={explorerAddress(counterparty)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-sm text-foreground hover:text-primary"
                  >
                    {shortAddress(counterparty)}
                  </a>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
                {item.timestamp > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {new Date(item.timestamp).toLocaleString(
                      lang === "es" ? "es-AR" : "en-US",
                    )}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="num flex items-center justify-end gap-1.5 text-sm font-semibold text-foreground">
                  <AssetBadge symbol={item.symbol} />
                  {formatToken(item.amount, item.symbol)}
                </p>
                <p className="num text-xs text-muted-foreground">
                  {rate ? `≈ ${formatArs(item.amount * rate)}` : "—"}
                </p>
                {item.txHash && (
                  <a
                    href={explorerTx(String(item.txHash))}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    {t("history.viewTx")} <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
