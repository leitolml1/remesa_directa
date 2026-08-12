import { useMemo, useState } from "react";
import {
  useAccount,
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { isAddress, parseUnits } from "viem";
import { toast } from "sonner";
import { ArrowRight, Check, ExternalLink, Loader2, Send, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  ASSETS,
  ASSET_LIST,
  erc20Abi,
  remittanceSendAbi,
  type AssetConfig,
  type AssetKey,
} from "@/lib/contracts";
import { explorerTx, formatArs, formatToken, shortAddress } from "@/lib/format";
import { useAssetBalance } from "@/hooks/use-asset-balance";
import { useAssetRate } from "@/hooks/use-asset-rate";
import { useXrpArs } from "@/hooks/use-xrp-ars";
import { useI18n } from "@/lib/i18n";
import { SentHistory } from "./SentHistory";
import { SavingsWidget } from "./SavingsWidget";
import { QrScanButton } from "./QrScanButton";
import { AssetSelector } from "./AssetSelector";

type Step = "idle" | "approving" | "sending" | "confirmed" | "error";

interface Receipt {
  hash: string;
  amount: number;
  ars: number;
  receiver: string;
  symbol: string;
  at: string;
}

export function SenderView() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { t } = useI18n();

  const [assetKey, setAssetKey] = useState<AssetKey>("fxrp");
  const asset = ASSETS[assetKey];

  const balance = useAssetBalance(asset);
  const rate = useAssetRate(asset);
  // Necesario para traducir un monto en USDT a su equivalente en FXRP
  // cuando se consulta /price/savings (ver savingsAmountFxrp).
  const xrpQ = useXrpArs();

  const [receiver, setReceiver] = useState("");
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [copied, setCopied] = useState(false);

  const { writeContractAsync } = useWriteContract();

  const receiverValid = isAddress(receiver);
  const amountNum = Number(amount);
  const amountValid = amount !== "" && Number.isFinite(amountNum) && amountNum > 0;
  const enoughBalance = amountValid && amountNum <= balance.asNumber;

  const amountUnits = useMemo(() => {
    if (!amountValid) return null;
    try {
      return parseUnits(amount as `${number}`, balance.decimals);
    } catch {
      return null;
    }
  }, [amount, amountValid, balance.decimals]);

  const allowanceQ = useReadContract({
    address: asset.tokenAddress,
    abi: erc20Abi,
    functionName: "allowance",
    args: address ? [address, asset.routerAddress] : undefined,
    query: { enabled: Boolean(address) },
  });
  const allowance = (allowanceQ.data as bigint | undefined) ?? 0n;

  const arsEquivalent = useMemo(() => {
    if (!amountValid || rate.arsRate == null) return null;
    return amountNum * rate.arsRate;
  }, [amountValid, amountNum, rate.arsRate]);

  const usdEquivalent = useMemo(() => {
    if (!amountValid || rate.usdRate == null) return null;
    return amountNum * rate.usdRate;
  }, [amountValid, amountNum, rate.usdRate]);

  /**
   * /price/savings recibe un monto en FXRP y calcula los ARS internamente
   * (montoArs = amount × xrpArs). Para USDT se manda el equivalente en FXRP
   * (amountUsdt / xrpUsd) para que el monto en ARS que evalua el backend sea
   * exactamente amountUsdt × usdArs, sin pasar conceptualmente por XRP.
   */
  const savingsAmountFxrp = useMemo(() => {
    if (!amountValid) return null;
    if (asset.key === "fxrp") return amountNum;
    const xrpUsd = xrpQ.data?.xrpUsd;
    if (!xrpUsd || xrpUsd <= 0) return null;
    return amountNum / xrpUsd;
  }, [amountValid, amountNum, asset.key, xrpQ.data?.xrpUsd]);

  const canSubmit =
    receiverValid &&
    amountValid &&
    enoughBalance &&
    amountUnits !== null &&
    step !== "approving" &&
    step !== "sending";

  function handleAssetChange(next: AssetKey) {
    if (next === assetKey) return;
    setAssetKey(next);
    // El monto y el estado de la tx son especificos del activo.
    setAmount("");
    setStep("idle");
    setTxHash(null);
    setErrorMsg(null);
    setReceipt(null);
  }

  async function handleSend() {
    if (!address || !publicClient || amountUnits === null) return;
    setErrorMsg(null);
    setTxHash(null);
    setReceipt(null);

    try {
      if (allowance < amountUnits) {
        setStep("approving");
        const approveHash = await writeContractAsync({
          address: asset.tokenAddress,
          abi: erc20Abi,
          functionName: "approve",
          args: [asset.routerAddress, amountUnits],
        });
        toast.info(t("sender.approvalSent"));
        await publicClient.waitForTransactionReceipt({ hash: approveHash });
        await allowanceQ.refetch();
      }

      setStep("sending");
      const sendHash = await writeContractAsync({
        address: asset.routerAddress,
        abi: remittanceSendAbi,
        functionName: "sendRemittance",
        args: [receiver as `0x${string}`, amountUnits],
      });
      setTxHash(sendHash);
      toast.info(t("sender.remittanceSent"));
      await publicClient.waitForTransactionReceipt({ hash: sendHash });

      setStep("confirmed");
      setReceipt({
        hash: sendHash,
        amount: amountNum,
        ars: arsEquivalent ?? 0,
        receiver,
        symbol: asset.symbol,
        at: new Date().toISOString(),
      });
      toast.success(t("sender.confirmed"));
      setAmount("");
      balance.refetch();
      allowanceQ.refetch();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message.split("\n")[0]
          : t("sender.errorGeneric");
      setErrorMsg(msg);
      setStep("error");
      toast.error(msg);
    }
  }

  async function shareReceipt() {
    if (!receipt) return;
    const text = `Remesa Directa\n${formatToken(receipt.amount, receipt.symbol)} ≈ ${formatArs(receipt.ars)}\n${t("history.to")}: ${receipt.receiver}\nTx: ${receipt.hash}\n${explorerTx(receipt.hash)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: t("sender.receiptTitle"), text });
        return;
      } catch {
        /* fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(t("sender.receiptCopied"));
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t("sender.receiptCopyFail"));
    }
  }

  const showStepper = step === "approving" || step === "sending" || step === "confirmed";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <Card className="border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">{t("sender.title")}</CardTitle>
          <CardDescription>{t("sender.desc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground">
              {t("sender.assetLabel")}
            </Label>
            <AssetSelector value={assetKey} onChange={handleAssetChange} />
          </div>

          <BalancesPanel
            activeKey={assetKey}
            onSelect={handleAssetChange}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="receiver">{t("sender.receiverLabel")}</Label>
              <QrScanButton onDetected={(v) => setReceiver(v)} />
            </div>
            <Input
              id="receiver"
              placeholder="0x…"
              value={receiver}
              onChange={(e) => setReceiver(e.target.value.trim())}
              className="font-mono text-sm"
              spellCheck={false}
              autoComplete="off"
            />
            {receiver && !receiverValid && (
              <p className="text-xs text-destructive">
                {t("sender.invalidAddress")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">
              {t("sender.amountIn").replace("{symbol}", asset.symbol)}
            </Label>
            <div className="relative">
              <Input
                id="amount"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value.replace(",", ".").replace(/[^0-9.]/g, ""))
                }
                className="num h-14 pr-24 text-2xl font-semibold"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                {asset.symbol}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() =>
                  balance.asNumber > 0 && setAmount(String(balance.asNumber))
                }
                className="text-primary hover:underline"
              >
                {t("sender.useMax")}
              </button>
              {amount && !enoughBalance && (
                <span className="text-destructive">
                  {t("sender.insufficientBalance")}
                </span>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-border/70 bg-card">
            <div className="flex items-center justify-between border-b border-border/70 bg-secondary/40 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              <span>Receiver_gets · equivalent</span>
              <span className="text-success">ARS_live</span>
            </div>
            <div className="px-4 py-3">
              <p className="num text-3xl font-bold text-foreground">
                {arsEquivalent != null
                  ? formatArs(arsEquivalent)
                  : rate.isLoading
                  ? t("sender.calculating")
                  : "—"}
              </p>
              <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                {usdEquivalent != null
                  ? `≈ US$ ${usdEquivalent.toFixed(2)} · `
                  : ""}
                {rate.arsRate != null
                  ? `1 ${asset.symbol} ≈ ${formatArs(rate.arsRate)}${
                      rate.dolarTipo ? ` · ${rate.dolarTipo}` : ""
                    }`
                  : rate.isError
                  ? "rate_unavailable"
                  : `rate_${asset.symbol.toLowerCase()}→ars`}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-md border border-primary bg-primary font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-primary-foreground shadow-[0_0_0_1px_var(--primary),0_10px_30px_-12px_var(--primary)] transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:border-border disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none"
            disabled={!canSubmit}
            onClick={handleSend}
          >
            {step === "approving" && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Approving_{asset.symbol}
              </>
            )}
            {step === "sending" && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Broadcasting_to_Flare
              </>
            )}
            {(step === "idle" || step === "confirmed" || step === "error") && (
              <>
                <Send className="h-3.5 w-3.5" />
                Send_remittance ▸
              </>
            )}
          </button>

          {showStepper && (
            <Stepper
              step={step}
              symbol={asset.symbol}
              allowanceEnough={allowance >= (amountUnits ?? 0n)}
            />
          )}

          <StepStatus
            step={step}
            txHash={txHash}
            allowanceEnough={allowance >= (amountUnits ?? 0n)}
            error={errorMsg}
          />

          {receipt && (
            <ReceiptCard receipt={receipt} onShare={shareReceipt} copied={copied} />
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">{t("sender.savingsTitle")}</CardTitle>
            <CardDescription>{t("sender.savingsDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <SavingsWidget amountFxrp={savingsAmountFxrp} />
          </CardContent>
        </Card>

        <SentHistory address={address} arsRate={xrpQ.data?.xrpArs} />
      </div>
    </div>
  );
}

/** Saldo de cada activo por separado. Tambien funciona como atajo para cambiar
 *  de activo sin volver al selector de arriba. */
function BalancesPanel({
  activeKey,
  onSelect,
}: {
  activeKey: AssetKey;
  onSelect: (key: AssetKey) => void;
}) {
  const { t } = useI18n();

  return (
    <div className="space-y-2">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground">
        {t("sender.balances")}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {ASSET_LIST.map((a) => (
          <AssetBalanceCard
            key={a.key}
            asset={a}
            active={a.key === activeKey}
            onSelect={() => onSelect(a.key)}
          />
        ))}
      </div>
    </div>
  );
}

function AssetBalanceCard({
  asset,
  active,
  onSelect,
}: {
  asset: AssetConfig;
  active: boolean;
  onSelect: () => void;
}) {
  const balance = useAssetBalance(asset);
  const rate = useAssetRate(asset);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`rounded-xl border px-4 py-3 text-left transition ${
        active
          ? "border-primary/60 bg-primary/5"
          : "border-border/70 bg-card hover:border-primary/40"
      }`}
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {asset.symbol}
      </p>
      <p className="num text-xl font-semibold text-foreground">
        {formatToken(balance.asNumber, asset.symbol)}
      </p>
      <p className="num text-xs text-muted-foreground">
        {rate.arsRate != null
          ? `≈ ${formatArs(balance.asNumber * rate.arsRate)}`
          : "—"}
      </p>
    </button>
  );
}

function Stepper({
  step,
  symbol,
  allowanceEnough,
}: {
  step: Step;
  symbol: string;
  allowanceEnough: boolean;
}) {
  const steps = [
    {
      key: "approve",
      label: "Approve",
      sub: `${symbol} allowance`,
      skipIf: allowanceEnough,
    },
    { key: "send", label: "Send", sub: "sendRemittance()" },
    { key: "done", label: "Confirmed", sub: "on-chain ✓" },
  ].filter((s) => !s.skipIf);

  const currentIdx =
    step === "approving" ? 0 : step === "sending" ? steps.length - 2 : steps.length - 1;

  return (
    <div className="overflow-hidden rounded-lg border border-border/60 bg-card">
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span>Payment_rail · live</span>
        <span className="text-primary">
          {step === "confirmed" ? "settled" : step === "sending" ? "broadcasting" : "signing"}
        </span>
      </div>
      <ol className="flex items-stretch">
        {steps.map((s, i) => {
          const active = i === currentIdx && step !== "confirmed";
          const done = i < currentIdx || (i === currentIdx && step === "confirmed");
          const isLast = i === steps.length - 1;
          return (
            <li
              key={s.key}
              className={`relative flex flex-1 items-center gap-3 px-3 py-3 ${
                !isLast ? "border-r border-dashed border-border/60" : ""
              } ${done ? "bg-success/5" : active ? "bg-primary/5" : ""}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-bold ${
                  done
                    ? "border-success/40 bg-success/15 text-success"
                    : active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/70 bg-secondary text-muted-foreground"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p
                  className={`font-mono text-[11px] uppercase tracking-[0.16em] ${
                    done ? "text-success" : active ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </p>
                <p className="truncate font-mono text-[10.5px] text-muted-foreground/80">
                  {s.sub}
                </p>
              </div>
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
                  <span className="block h-full w-1/2 animate-pulse bg-primary" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ReceiptCard({
  receipt,
  onShare,
  copied,
}: {
  receipt: Receipt;
  onShare: () => void;
  copied: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 rounded-2xl border border-success/30 bg-success/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-success">
            {t("sender.receiptTitle")}
          </p>
          <p className="num mt-1 text-2xl font-bold text-foreground">
            {formatToken(receipt.amount, receipt.symbol)}
          </p>
          <p className="num text-sm font-semibold text-muted-foreground">
            ≈ {formatArs(receipt.ars)}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={onShare} className="gap-1.5">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? t("receive.copiedBtn") : t("pool.share")}
        </Button>
      </div>
      <dl className="mt-3 grid gap-1.5 text-xs">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">{t("history.to")}</dt>
          <dd className="font-mono text-foreground">{shortAddress(receipt.receiver)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Tx</dt>
          <dd>
            <a
              href={explorerTx(receipt.hash)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-primary hover:underline"
            >
              {receipt.hash.slice(0, 10)}…
              <ExternalLink className="h-3 w-3" />
            </a>
          </dd>
        </div>
      </dl>
    </div>
  );
}

function StepStatus({
  step,
  txHash,
  allowanceEnough,
  error,
}: {
  step: Step;
  txHash: string | null;
  allowanceEnough: boolean;
  error: string | null;
}) {
  const { t } = useI18n();
  if (step === "idle") {
    return (
      <p className="text-xs text-muted-foreground">
        {allowanceEnough ? t("sender.sign1tx") : t("sender.sign2tx")}
      </p>
    );
  }

  if (step === "error") {
    return (
      <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
        {error ?? t("sender.errorGeneric")}
      </p>
    );
  }

  if (step === "confirmed") return null;

  if (txHash) {
    return (
      <a
        href={explorerTx(txHash)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      >
        Tx: {txHash.slice(0, 10)}… <ArrowRight className="h-3 w-3" />
      </a>
    );
  }

  return null;
}
