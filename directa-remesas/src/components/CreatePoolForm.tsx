import { useMemo, useState } from "react";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { isAddress, parseUnits, decodeEventLog } from "viem";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Copy, Loader2, PlusCircle, Share2, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FXRP_DECIMALS,
  REMITTANCE_POOL_ADDRESS,
  remittancePoolAbi,
} from "@/lib/contracts";
import { formatArs } from "@/lib/format";
import { useXrpArs } from "@/hooks/use-xrp-ars";
import { useI18n } from "@/lib/i18n";
import { QrScanButton } from "./QrScanButton";

export function CreatePoolForm({
  onCreated,
}: {
  onCreated?: (poolId: string) => void;
}) {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const priceQ = useXrpArs();
  const { writeContractAsync } = useWriteContract();
  const { t } = useI18n();

  const [receiver, setReceiver] = useState("");
  const [goal, setGoal] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const receiverValid = isAddress(receiver);
  const goalNum = Number(goal);
  const goalValid = goal !== "" && Number.isFinite(goalNum) && goalNum > 0;
  const descValid = description.trim().length >= 3;

  const goalAr = useMemo(() => {
    if (!goalValid || !priceQ.data) return null;
    return goalNum * priceQ.data.xrpArs;
  }, [goalValid, goalNum, priceQ.data]);

  const canSubmit =
    Boolean(address) && receiverValid && goalValid && descValid && !busy;

  const shareUrl = createdId
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/pool/${createdId}`
    : "";

  async function handleCreate() {
    if (!address || !publicClient) return;
    setBusy(true);
    try {
      const goalUnits = parseUnits(goal as `${number}`, FXRP_DECIMALS);
      const hash = await writeContractAsync({
        address: REMITTANCE_POOL_ADDRESS,
        abi: remittancePoolAbi,
        functionName: "createPool",
        args: [receiver as `0x${string}`, goalUnits, description.trim()],
      });
      toast.info(t("create.creatingPool"));
      const receipt = await publicClient.waitForTransactionReceipt({ hash });

      // Extract poolId from PoolCreated event
      let poolId: string | null = null;
      for (const log of receipt.logs) {
        if (
          log.address.toLowerCase() !== REMITTANCE_POOL_ADDRESS.toLowerCase()
        )
          continue;
        try {
          const decoded = decodeEventLog({
            abi: remittancePoolAbi,
            data: log.data,
            topics: log.topics,
          });
          if (decoded.eventName === "PoolCreated") {
            poolId = String((decoded.args as { poolId: bigint }).poolId);
            break;
          }
        } catch {
          /* ignore non-matching logs */
        }
      }
      if (!poolId) throw new Error(t("create.errorNoId"));
      setCreatedId(poolId);
      onCreated?.(poolId);
      toast.success(t("create.poolCreated"));
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message.split("\n")[0]
          : t("create.errorGeneric");
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(t("create.linkCopied"));
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t("create.linkCopyFail"));
    }
  }

  const waText = createdId
    ? encodeURIComponent(
        t("create.waMsg")
          .replace("{desc}", description.trim())
          .replace("{goal}", goal)
          .replace("{ars}", goalAr ? ` (≈ ${formatArs(goalAr)})` : "")
          .replace("{url}", shareUrl),
      )
    : "";

  if (createdId) {
    return (
      <Card className="border-success/40 bg-success/5 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-success" />
            {t("create.poolCreatedTitle")}
          </CardTitle>
          <CardDescription>
            {t("create.shareDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-border/70 bg-card p-3">
            <p className="truncate font-mono text-xs text-foreground">
              {shareUrl}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={copyLink} variant="outline" className="gap-2">
              <Copy className="h-4 w-4" />
              {copied ? t("create.copied") : t("create.copyLink")}
            </Button>
            <a
              href={`https://wa.me/?text=${waText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#25D366] px-4 text-sm font-semibold text-white hover:bg-[#20b858]"
            >
              <Share2 className="h-4 w-4" />
              {t("create.shareWa")}
            </a>
            <Link
              to="/pool/$id"
              params={{ id: createdId }}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {t("create.viewPool")}
            </Link>
          </div>
          <Button
            variant="ghost"
            className="text-xs"
            onClick={() => {
              setCreatedId(null);
              setReceiver("");
              setGoal("");
              setDescription("");
            }}
          >
            {t("create.createAnother")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/70 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <PlusCircle className="h-5 w-5 text-primary" />
          {t("create.title")}
        </CardTitle>
        <CardDescription>
          {t("create.desc")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="pool-receiver">{t("create.receiverLabel")}</Label>
            <QrScanButton onDetected={(v) => setReceiver(v)} />
          </div>
          <Input
            id="pool-receiver"
            placeholder="0x…"
            value={receiver}
            onChange={(e) => setReceiver(e.target.value.trim())}
            className="font-mono text-sm"
            spellCheck={false}
            autoComplete="off"
          />
          {receiver && !receiverValid && (
            <p className="text-xs text-destructive">
              {t("create.invalidAddress")}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pool-goal">{t("create.goalLabel")}</Label>
          <div className="relative">
            <Input
              id="pool-goal"
              inputMode="decimal"
              placeholder="0.00"
              value={goal}
              onChange={(e) =>
                setGoal(
                  e.target.value.replace(",", ".").replace(/[^0-9.]/g, ""),
                )
              }
              className="num h-14 pr-20 text-2xl font-semibold"
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
              FXRP
            </span>
          </div>
          {goalAr != null && (
            <p className="num text-xs text-muted-foreground">
              ≈ {formatArs(goalAr)} {t("create.atCurrentRate")}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pool-desc">{t("create.reasonLabel")}</Label>
          <Textarea
            id="pool-desc"
            rows={3}
            placeholder={t("create.reasonPlaceholder")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
          />
          <p className="text-right text-xs text-muted-foreground">
            {description.length}/200
          </p>
        </div>

        <Button
          className="h-12 w-full gap-2 bg-primary text-base font-semibold text-primary-foreground hover:bg-primary/90"
          disabled={!canSubmit}
          onClick={handleCreate}
        >
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("create.creatingPool")}
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" />
              {t("create.submitBtn")}
            </>
          )}
        </Button>
        {!address && (
          <p className="text-xs text-muted-foreground">
            {t("create.connectToCreate")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
