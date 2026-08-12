import { FXRP_DECIMALS } from "./contracts";
import type { Pool, PoolContribution } from "./api";

/**
 * Convert a possibly-raw FXRP amount to a decimal number.
 * Backend may return either a decimal string ("3.25") or a raw uint ("3250000").
 */
export function toFxrpNumber(raw: string | number | undefined | null): number {
  if (raw == null) return 0;
  const s = String(raw);
  if (/^\d+$/.test(s) && s.length > 6) {
    return Number(s) / 10 ** FXRP_DECIMALS;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

export interface NormalizedPool {
  id: string;
  creator: string;
  receiver: string;
  goal: number;
  totalContributed: number;
  progressPct: number;
  description: string;
  active: boolean;
  createdAt?: string;
}

export function normalizePool(p: Pool): NormalizedPool {
  const goal = toFxrpNumber(p.goal);
  const total = toFxrpNumber(p.totalContributed);
  const pct = goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
  const createdAt =
    typeof p.createdAt === "number"
      ? new Date(p.createdAt * 1000).toISOString()
      : (p.createdAt as string | undefined);
  return {
    id: String(p.id ?? p.poolId ?? ""),
    creator: (p.creator ?? "") as string,
    receiver: (p.receiver ?? "") as string,
    goal,
    totalContributed: total,
    progressPct: pct,
    description: p.description ?? "",
    active: p.active ?? true,
    createdAt,
  };
}

export interface NormalizedContribution {
  id: string;
  contributor: string;
  amount: number;
  txHash?: string;
  createdAt?: string;
}

export function normalizeContribution(
  c: PoolContribution,
  i: number,
): NormalizedContribution {
  return {
    id: String(c.id ?? c.txHash ?? i),
    contributor: (c.contributor ?? "") as string,
    amount: toFxrpNumber(c.amount),
    txHash: c.txHash,
    createdAt: c.createdAt,
  };
}
