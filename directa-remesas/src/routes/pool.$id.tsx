import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Copy, ExternalLink, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import {
  normalizeContribution,
  normalizePool,
  type NormalizedPool,
} from "@/lib/pool-utils";
import {
  explorerAddress,
  explorerTx,
  formatArs,
  formatFxrp,
  shortAddress,
} from "@/lib/format";
import { PoolProgress } from "@/components/PoolProgress";
import { ContributePoolForm } from "@/components/ContributePoolForm";
import { WalletButton } from "@/components/WalletButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useXrpArs } from "@/hooks/use-xrp-ars";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/pool/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Collective remittance #${params.id} · Remesa Directa` },
      {
        name: "description",
        content:
          "Join this collective remittance on Remesa Directa. Contribute with FXRP and the recipient gets it directly in their wallet.",
      },
      {
        property: "og:title",
        content: `Collective remittance · Remesa Directa`,
      },
      {
        property: "og:description",
        content:
          "Contribute FXRP to this collective remittance. Every contribution goes directly to the recipient.",
      },
    ],
  }),
  component: PoolPage,
});

function PoolPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const priceQ = useXrpArs();
  const arsRate = priceQ.data?.xrpArs;
  const [copied, setCopied] = useState(false);
  const { t, lang } = useI18n();

  const q = useQuery({
    queryKey: ["pool", id],
    queryFn: () => api.pool(id),
    refetchInterval: 10_000,
  });

  if (q.isError && !q.data) {
    throw notFound();
  }

  const pool: NormalizedPool | null = q.data ? normalizePool(q.data.pool) : null;
  const contributions = (q.data?.contributions ?? []).map((c, i) =>
    normalizeContribution(c, i),
  );

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : `/pool/${id}`;
  const waText = pool
    ? encodeURIComponent(
        t("pool.waMsg")
          .replace("{desc}", pool.description)
          .replace("{goal}", formatFxrp(pool.goal))
          .replace("{url}", shareUrl),
      )
    : "";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(t("pool.linkCopied"));
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t("pool.linkCopyFail"));
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70 bg-card/60 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="font-bold text-foreground">Remesa Directa</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <WalletButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-8 sm:py-12">
        {q.isLoading && !pool ? (
          <PoolSkeleton />
        ) : pool ? (
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="space-y-6">
              <Card className="border-border/70 shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                    <Users className="h-4 w-4" />
                    {t("pool.collective")} #{pool.id}
                    {!pool.active && (
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] normal-case text-muted-foreground">
                        {t("pool.closed")}
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                    {pool.description || t("pool.noDescription")}
                  </CardTitle>
                  <CardDescription>
                    {t("history.to")}{" "}
                    <a
                      href={explorerAddress(pool.receiver)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-foreground hover:text-primary"
                    >
                      {shortAddress(pool.receiver)}
                    </a>
                    {pool.createdAt && (
                      <>
                        {" · "}
                        <span>
                          {t("pool.createdAt")}{" "}
                          {new Date(pool.createdAt).toLocaleDateString(lang === "es" ? "es-AR" : "en-US")}
                        </span>
                      </>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <PoolProgress
                    contributed={pool.totalContributed}
                    goal={pool.goal}
                    arsRate={arsRate}
                    size="lg"
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      onClick={copyLink}
                      className="gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      {copied ? t("pool.copied") : t("pool.copyLink")}
                    </Button>
                    <a
                      href={`https://wa.me/?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-md bg-[#25D366] px-4 text-sm font-semibold text-white hover:bg-[#20b858]"
                    >
                      <Share2 className="h-4 w-4" />
                      {t("pool.share")}
                    </a>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">
                    {t("pool.recentContributions")}
                  </CardTitle>
                  <CardDescription>
                    {t("pool.recentContributionsDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {contributions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {t("pool.noContributions")}
                    </p>
                  ) : (
                    <ul className="divide-y divide-border/60">
                      {contributions.map((c) => (
                        <li
                          key={c.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <a
                              href={explorerAddress(c.contributor)}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono text-sm text-foreground hover:text-primary"
                            >
                              {shortAddress(c.contributor)}
                            </a>
                            {c.createdAt && (
                              <p className="text-xs text-muted-foreground">
                                {new Date(c.createdAt).toLocaleString(lang === "es" ? "es-AR" : "en-US")}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="num text-sm font-semibold text-foreground">
                              {formatFxrp(c.amount)}
                            </p>
                            {arsRate && (
                              <p className="num text-xs text-muted-foreground">
                                ≈ {formatArs(c.amount * arsRate)}
                              </p>
                            )}
                            {c.txHash && (
                              <a
                                href={explorerTx(c.txHash)}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                              >
                                {t("history.viewTx")} <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            <div>
              <Card className="border-border/70 shadow-sm lg:sticky lg:top-6">
                <CardHeader>
                  <CardTitle className="text-lg">{t("pool.joinTitle")}</CardTitle>
                  <CardDescription>
                    {t("pool.joinDesc")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {pool.active ? (
                    <ContributePoolForm
                      poolId={pool.id}
                      receiver={pool.receiver}
                      onContributed={() =>
                        queryClient.invalidateQueries({
                          queryKey: ["pool", id],
                        })
                      }
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {t("pool.poolClosed")}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}

function PoolSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-4">
        <div className="h-48 animate-pulse rounded-2xl bg-secondary/60" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary/60" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-secondary/60" />
    </div>
  );
}
