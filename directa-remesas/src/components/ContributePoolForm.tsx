import { useMemo, useState } from "react";
import {
  useAccount,
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { parseUnits } from "viem";
import { toast } from "sonner";
import { ArrowRight, Check, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FXRP_ADDRESS,
  FXRP_DECIMALS,
  REMITTANCE_POOL_ADDRESS,
  fxrpAbi,
  remittancePoolAbi,
} from "@/lib/contracts";
import { formatArs, formatFxrp, shortAddress } from "@/lib/format";
import { useFxrpBalance } from "@/hooks/use-fxrp-balance";
import { useXrpArs } from "@/hooks/use-xrp-ars";
import { useI18n } from "@/lib/i18n";

type Step = "idle" | "approving" | "contributing" | "confirmed" | "error";

export function ContributePoolForm({
  poolId,
  receiver,
  onContributed,
}: {
  poolId: string;
  receiver: string;
  onContributed: () => void;
}) {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const balance = useFxrpBalance();
  const priceQ = useXrpArs();
  const { writeContractAsync } = useWriteContract();
  const { t } = useI18n();

  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const amountNum = Number(amount);
  const amountValid =
    amount !== "" && Number.isFinite(amountNum) && amountNum > 0;
  const enough = amountValid && amountNum <= balance.asNumber;

  const amountUnits = useMemo(() => {
    if (!amountValid) return null;
    try {
      return parseUnits(amount as `${number}`, FXRP_DECIMALS);
    } catch {
      return null;
    }
  }, [amount, amountValid]);

  const allowanceQ = useReadContract({
    address: FXRP_ADDRESS,
    abi: fxrpAbi,
    functionName: "allowance",
    args: address ? [address, REMITTANCE_POOL_ADDRESS] : undefined,
    query: { enabled: Boolean(address) },
  });
  const allowance = (allowanceQ.data as bigint | undefined) ?? 0n;
  const allowanceEnough = amountUnits !== null && allowance >= amountUnits;

  const arsEq = useMemo(() => {
    if (!amountValid || !priceQ.data) return null;
    return amountNum * priceQ.data.xrpArs;
  }, [amountValid, amountNum, priceQ.data]);

  const canSubmit =
    isConnected &&
    amountValid &&
    enough &&
    amountUnits !== null &&
    step !== "approving" &&
    step !== "contributing";

  async function handleContribute() {
    if (!address || !publicClient || amountUnits === null) return;
    setErrorMsg(null);
    try {
      if (allowance < amountUnits) {
        setStep("approving");
        const approveHash = await writeContractAsync({
          address: FXRP_ADDRESS,
          abi: fxrpAbi,
          functionName: "approve",
          args: [REMITTANCE_POOL_ADDRESS, amountUnits],
        });
        toast.info(t("contrib.approvalSent"));
        await publicClient.waitForTransactionReceipt({ hash: approveHash });
        await allowanceQ.refetch();
      }
      setStep("contributing");
      const hash = await writeContractAsync({
        address: REMITTANCE_POOL_ADDRESS,
        abi: remittancePoolAbi,
        functionName: "contributeToPool",
        args: [BigInt(poolId), amountUnits],
      });
      toast.info(t("contrib.contributionSent"));
      await publicClient.waitForTransactionReceipt({ hash });
      setStep("confirmed");
      toast.success(t("contrib.confirmed"));
      setAmount("");
      balance.refetch();
      allowanceQ.refetch();
      onContributed();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message.split("\n")[0]
          : t("contrib.errorGeneric");
      setErrorMsg(msg);
      setStep("error");
      toast.error(msg);
    }
  }

  const showStepper =
    step === "approving" || step === "contributing" || step === "confirmed";

  return (
    <div className="space-y-4">
      {/* Rail info card */}
      <div className="overflow-hidden rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center justify-between border-b border-primary/20 bg-primary/5 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
          <span>Direct_transfer · non_custodial</span>
          <span className="text-success">on-chain ✓</span>
        </div>
        <div className="px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-muted-foreground">
          <span className="text-muted-foreground/70">receiver →</span>{" "}
          <span className="text-foreground">{shortAddress(receiver)}</span>
          <p className="mt-1 text-[11px] text-muted-foreground/80">
            {t("contrib.nonCustodial")}
          </p>
        </div>
      </div>

      {/* Balance rail */}
      {isConnected && (
        <div className="flex items-center justify-between rounded-lg border border-border/70 bg-card px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em]">
          <span className="text-muted-foreground">Balance</span>
          <span className="num text-foreground">
            {formatFxrp(balance.asNumber)}
          </span>
        </div>
      )}

      {/* Amount */}
      <div className="space-y-2">
        <Label
          htmlFor={`contrib-${poolId}`}
          className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          Amount / FXRP
        </Label>
        <div className="relative">
          <Input
            id={`contrib-${poolId}`}
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) =>
              setAmount(
                e.target.value.replace(",", ".").replace(/[^0-9.]/g, ""),
              )
            }
            className="num h-12 rounded-lg border-border/70 pr-20 text-xl font-semibold"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            FXRP
          </span>
        </div>
        <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.16em]">
          <span className="text-muted-foreground">
            {arsEq != null ? `≈ ${formatArs(arsEq)}` : "\u00A0"}
          </span>
          {amount && !enough && isConnected && (
            <span className="text-destructive">insufficient_balance</span>
          )}
        </div>
      </div>

      {/* Rail button */}
      <button
        type="button"
        disabled={!canSubmit}
        onClick={handleContribute}
        className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-md border border-primary bg-primary font-mono text-[11.5px] font-bold uppercase tracking-[0.2em] text-primary-foreground shadow-[0_0_0_1px_var(--primary),0_10px_30px_-12px_var(--primary)] transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:border-border disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none"
      >
        {step === "approving" && (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Approving_FXRP
          </>
        )}
        {step === "contributing" && (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Broadcasting_tx
          </>
        )}
        {step === "confirmed" && (
          <>
            <Check className="h-3.5 w-3.5" />
            Contribute_again ▸
          </>
        )}
        {(step === "idle" || step === "error") && (
          <>
            Contribute_to_pool
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </>
        )}
      </button>

      {/* Rail stepper */}
      {showStepper && (
        <RailStepper step={step} allowanceEnough={allowanceEnough} />
      )}

      {step === "idle" && amountValid && (
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
          {allowanceEnough
            ? "signs 1 tx · contributeToPool()"
            : "signs 2 tx · approve() → contributeToPool()"}
        </p>
      )}

      {errorMsg && step === "error" && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 font-mono text-[11px] text-destructive">
          {errorMsg}
        </p>
      )}
      {!isConnected && (
        <p className="text-center font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
          Connect_wallet_to_contribute
        </p>
      )}
    </div>
  );
}

function RailStepper({
  step,
  allowanceEnough,
}: {
  step: Step;
  allowanceEnough: boolean;
}) {
  const steps = [
    { key: "approve", label: "Approve", sub: "FXRP allowance", skipIf: allowanceEnough },
    { key: "contribute", label: "Contribute", sub: "contributeToPool()" },
    { key: "done", label: "Confirmed", sub: "settled ✓" },
  ].filter((s) => !s.skipIf);

  const currentIdx =
    step === "approving"
      ? 0
      : step === "contributing"
      ? steps.length - 2
      : steps.length - 1;

  return (
    <div className="overflow-hidden rounded-lg border border-border/60 bg-card">
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span>Pool_rail · live</span>
        <span className="text-primary">
          {step === "confirmed"
            ? "settled"
            : step === "contributing"
            ? "broadcasting"
            : "signing"}
        </span>
      </div>
      <ol className="flex items-stretch">
        {steps.map((s, i) => {
          const active = i === currentIdx && step !== "confirmed";
          const done =
            i < currentIdx || (i === currentIdx && step === "confirmed");
          const isLast = i === steps.length - 1;
          return (
            <li
              key={s.key}
              className={`relative flex flex-1 items-center gap-2.5 px-3 py-3 ${
                !isLast ? "border-r border-dashed border-border/60" : ""
              } ${done ? "bg-success/5" : active ? "bg-primary/5" : ""}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-[10.5px] font-bold ${
                  done
                    ? "border-success/40 bg-success/15 text-success"
                    : active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border/70 bg-secondary text-muted-foreground"
                }`}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </span>
              <div className="min-w-0">
                <p
                  className={`font-mono text-[10.5px] uppercase tracking-[0.16em] ${
                    done
                      ? "text-success"
                      : active
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </p>
                <p className="truncate font-mono text-[10px] text-muted-foreground/80">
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
