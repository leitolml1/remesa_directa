import { useQuery } from "@tanstack/react-query";
import { api, type Remittance } from "@/lib/api";
import { ASSETS, type AssetKey } from "@/lib/contracts";

export type HistoryDirection = "sent" | "received";

export interface AssetRemittance {
  /** Clave estable para React: el id se repite entre activos. */
  key: string;
  asset: AssetKey;
  symbol: string;
  amount: number;
  sender?: string;
  receiver?: string;
  txHash?: string;
  /** Epoch en ms. 0 si el backend no informo fecha. */
  timestamp: number;
  raw: Remittance;
}

/** El backend devuelve el monto ya formateado ("1.5"), pero si alguna ruta
 *  devuelve el uint crudo se normaliza con los decimals del activo. */
function resolveAmount(r: Remittance, decimals: number): number {
  const raw = (r.amount ?? r.amountFxrp ?? r.amountUsdt) as
    | string
    | number
    | null
    | undefined;
  if (raw == null) return 0;
  const s = String(raw);
  if (/^\d+$/.test(s) && s.length > decimals) {
    return Number(s) / 10 ** decimals;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

/** Acepta createdAt ISO/ms o sentAt en segundos (lo que devuelve el backend). */
function resolveTimestamp(r: Remittance): number {
  const created = r.createdAt;
  if (typeof created === "string") {
    const parsed = Date.parse(created);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (typeof created === "number" && Number.isFinite(created)) {
    return created < 1e12 ? created * 1000 : created;
  }
  const sentAt = r.sentAt;
  if (typeof sentAt === "number" && Number.isFinite(sentAt)) {
    return sentAt < 1e12 ? sentAt * 1000 : sentAt;
  }
  return 0;
}

function normalize(
  list: Remittance[],
  assetKey: AssetKey,
  decimals: number,
): AssetRemittance[] {
  const symbol = ASSETS[assetKey].symbol;
  return list.map((r, i) => {
    const id = r.id ?? r.remittanceId ?? r.txHash ?? i;
    return {
      key: `${assetKey}-${id}`,
      asset: assetKey,
      symbol,
      amount: resolveAmount(r, decimals),
      sender: r.sender,
      receiver: r.receiver,
      txHash: r.txHash,
      timestamp: resolveTimestamp(r),
      raw: r,
    };
  });
}

/**
 * Historial combinado de los dos activos. Pide FXRP y USDT en paralelo y
 * mergea ordenando por fecha (mas nuevo primero).
 *
 * Si un activo falla y el otro responde, devuelve lo que haya en vez de
 * romper la vista completa. Solo marca error si fallan los dos.
 */
export function useRemittanceHistory(
  address: string | undefined,
  direction: HistoryDirection,
  decimalsByAsset: Record<AssetKey, number>,
) {
  const fxrpDecimals = decimalsByAsset.fxrp;
  const usdtDecimals = decimalsByAsset.usdt;

  return useQuery({
    queryKey: [
      "remittances",
      "history",
      direction,
      address,
      fxrpDecimals,
      usdtDecimals,
    ],
    enabled: Boolean(address),
    refetchInterval: 20_000,
    queryFn: async () => {
      const fxrpFetch =
        direction === "sent"
          ? api.sentRemittances(address!)
          : api.receivedRemittances(address!);
      const usdtFetch =
        direction === "sent"
          ? api.sentUsdtRemittances(address!)
          : api.receivedUsdtRemittances(address!);

      const [fxrpRes, usdtRes] = await Promise.allSettled([
        fxrpFetch,
        usdtFetch,
      ]);

      if (fxrpRes.status === "rejected" && usdtRes.status === "rejected") {
        throw fxrpRes.reason instanceof Error
          ? fxrpRes.reason
          : new Error("history unavailable");
      }

      const items: AssetRemittance[] = [];
      if (fxrpRes.status === "fulfilled") {
        items.push(...normalize(fxrpRes.value ?? [], "fxrp", fxrpDecimals));
      }
      if (usdtRes.status === "fulfilled") {
        items.push(...normalize(usdtRes.value ?? [], "usdt", usdtDecimals));
      }

      items.sort((a, b) => b.timestamp - a.timestamp);

      return {
        items,
        partial:
          fxrpRes.status === "rejected" || usdtRes.status === "rejected",
      };
    },
  });
}
