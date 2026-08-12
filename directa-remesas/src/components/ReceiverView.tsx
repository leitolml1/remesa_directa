import { useState } from "react";
import { useAccount } from "wagmi";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Banknote, TrendingUp } from "lucide-react";
import { useFxrpBalance } from "@/hooks/use-fxrp-balance";
import { useAssetBalance } from "@/hooks/use-asset-balance";
import { useXrpArs } from "@/hooks/use-xrp-ars";
import { useUsdArs } from "@/hooks/use-usd-ars";
import { useI18n } from "@/lib/i18n";
import { ASSETS } from "@/lib/contracts";
import { formatArs, formatFxrp, formatToken } from "@/lib/format";
import { ReceivedHistory } from "./SentHistory";
import { ReceiveAddressCard } from "./ReceiveAddressCard";
import { AssetBadge } from "./AssetSelector";


export function ReceiverView() {
  const { address } = useAccount();
  const balance = useFxrpBalance();
  const usdtBalance = useAssetBalance(ASSETS.usdt);
  const priceQ = useXrpArs();
  const usdQ = useUsdArs();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-6">
        <Card className="overflow-hidden border-border/70 bg-primary text-primary-foreground shadow-sm">
          <CardHeader>
            <CardDescription className="text-primary-foreground/70">
              {t("receiver.balance")}
            </CardDescription>
            <CardTitle className="num text-4xl font-bold tracking-tight">
              {formatFxrp(balance.asNumber)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="num text-2xl font-semibold text-accent">
              {priceQ.data
                ? `≈ ${formatArs(balance.asNumber * priceQ.data.xrpArs)}`
                : t("receiver.loading")}
            </p>

            {/* Saldo de USDT, separado del de FXRP */}
            <div className="mt-4 border-t border-primary-foreground/15 pt-3">
              <p className="text-xs uppercase tracking-wide text-primary-foreground/60">
                {t("receiver.otherBalance")}
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <AssetBadge symbol={ASSETS.usdt.symbol} />
                <span className="num text-xl font-semibold">
                  {formatToken(usdtBalance.asNumber, ASSETS.usdt.symbol)}
                </span>
                <span className="num text-sm text-primary-foreground/70">
                  {usdQ.data
                    ? `≈ ${formatArs(usdtBalance.asNumber * usdQ.data.usdArs)}`
                    : "—"}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <Button
                onClick={() => setOpen(true)}
                className="h-11 gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <Banknote className="h-4 w-4" />
                {t("receiver.withdrawBtn")}
              </Button>
            </div>
          </CardContent>
        </Card>

        <ReceiveAddressCard address={address} />



        <Card className="border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              {t("receiver.liveQuote")}
            </CardTitle>
            <CardDescription>
              {t("receiver.liveQuoteDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <Metric
              label="1 FXRP"
              value={
                priceQ.data ? formatArs(priceQ.data.xrpArs) : "—"
              }
            />
            <Metric
              label="1 USD"
              value={
                priceQ.data ? formatArs(priceQ.data.usdArs) : "—"
              }
              hint={priceQ.data?.dolarTipo}
            />
            <Metric
              label="XRP / USD"
              value={
                priceQ.data
                  ? `US$ ${priceQ.data.xrpUsd.toFixed(4)}`
                  : "—"
              }
            />
          </CardContent>
        </Card>
      </div>

      <ReceivedHistory address={address} arsRate={priceQ.data?.xrpArs} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("receiver.withdrawTitle")}</DialogTitle>
            <DialogDescription>
              {t("receiver.withdrawDesc")}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-dashed border-border bg-secondary/60 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{t("receiver.withdrawHow")}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>{t("receiver.withdrawStep1")}</li>
              <li>{t("receiver.withdrawStep2")}</li>
              <li>{t("receiver.withdrawStep3")}</li>
            </ol>
            <p className="mt-3 text-xs">
              {t("receiver.withdrawSoon")}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("receiver.withdrawOk")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-secondary/40 p-3">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="num mt-1 text-lg font-semibold text-foreground">{value}</p>
      {hint && (
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
