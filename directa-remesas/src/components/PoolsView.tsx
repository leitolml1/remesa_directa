import { useQuery } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Users } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/lib/api";
import { normalizePool, type NormalizedPool } from "@/lib/pool-utils";
import { shortAddress } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { PoolProgress } from "./PoolProgress";
import { CreatePoolForm } from "./CreatePoolForm";
import { useXrpArs } from "@/hooks/use-xrp-ars";

export function PoolsView() {
  const { address } = useAccount();
  const { t } = useI18n();
  const priceQ = useXrpArs();
  const arsRate = priceQ.data?.xrpArs;

  const myQ = useQuery({
    queryKey: ["pools", "mine", address],
    queryFn: () => api.poolsCreatedBy(address!),
    enabled: Boolean(address),
    refetchInterval: 20_000,
  });

  const allQ = useQuery({
    queryKey: ["pools", "all"],
    queryFn: () => api.allPools(),
    refetchInterval: 20_000,
  });

  const myPools = (myQ.data ?? []).map(normalizePool);
  const allPools = (allQ.data ?? []).map(normalizePool);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <CreatePoolForm />
      </div>

      <div className="space-y-6">
        <Card className="border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary" />
              {t("pools.myPools")}
            </CardTitle>
            <CardDescription>
              {t("pools.myPoolsDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PoolList
              pools={myPools}
              isLoading={myQ.isLoading && Boolean(address)}
              isError={myQ.isError}
              arsRate={arsRate}
              empty={
                address
                  ? t("pools.noPoolsYet")
                  : t("pools.connectToSee")
              }
            />
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">{t("pools.activePools")}</CardTitle>
            <CardDescription>
              {t("pools.activePoolsDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PoolList
              pools={allPools.slice(0, 6)}
              isLoading={allQ.isLoading}
              isError={allQ.isError}
              arsRate={arsRate}
              empty={t("pools.noPoolsGlobal")}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PoolList({
  pools,
  isLoading,
  isError,
  arsRate,
  empty,
}: {
  pools: NormalizedPool[];
  isLoading: boolean;
  isError: boolean;
  arsRate?: number;
  empty: string;
}) {
  const { t } = useI18n();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-secondary/60" />
        ))}
      </div>
    );
  }
  if (isError) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("pools.loadError")}
      </p>
    );
  }
  if (pools.length === 0) {
    return <p className="text-sm text-muted-foreground">{empty}</p>;
  }
  return (
    <ul className="space-y-3">
      {pools.map((p) => (
        <li key={p.id}>
          <Link
            to="/pool/$id"
            params={{ id: p.id }}
            className="group block rounded-xl border border-border/70 bg-card p-4 transition hover:border-primary/50 hover:shadow-sm"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {p.description || t("pools.noDescription")}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {t("history.to")} <span className="font-mono">{shortAddress(p.receiver)}</span>
                  {!p.active && (
                    <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[10px] uppercase">
                      {t("pools.closed")}
                    </span>
                  )}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
            <PoolProgress
              contributed={p.totalContributed}
              goal={p.goal}
              arsRate={arsRate}
              size="sm"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
