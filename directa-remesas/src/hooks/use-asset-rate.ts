import { useXrpArs } from "./use-xrp-ars";
import { useUsdArs } from "./use-usd-ars";
import type { AssetConfig } from "@/lib/contracts";

export interface AssetRate {
  /** Cuantos ARS vale 1 unidad del activo. */
  arsRate: number | undefined;
  /** Cuantos USD vale 1 unidad del activo (USDT ≈ 1). */
  usdRate: number | undefined;
  /** Cotizacion USD/ARS usada (comun a los dos activos). */
  usdArs: number | undefined;
  /** Tipo de dolar que reporta el backend (oficial, blue, …). */
  dolarTipo: string | undefined;
  isLoading: boolean;
  isError: boolean;
}

/**
 * Cotizacion del activo elegido.
 *  - FXRP: XRP/USD (FTSO) × USD/ARS  →  /price/xrp-ars
 *  - USDT: USD/ARS directo           →  /price/usd-ars
 *
 * Las dos queries se ejecutan siempre (react-query las cachea y son
 * compartidas con el resto de la app); solo se elige cual alimenta el rate.
 */
export function useAssetRate(asset: AssetConfig): AssetRate {
  const xrpQ = useXrpArs();
  const usdQ = useUsdArs();

  if (asset.rate === "usd-ars") {
    return {
      arsRate: usdQ.data?.usdArs,
      usdRate: usdQ.data ? 1 : undefined,
      usdArs: usdQ.data?.usdArs,
      dolarTipo: usdQ.data?.dolarTipo,
      isLoading: usdQ.isLoading,
      isError: usdQ.isError,
    };
  }

  return {
    arsRate: xrpQ.data?.xrpArs,
    usdRate: xrpQ.data?.xrpUsd,
    usdArs: xrpQ.data?.usdArs,
    dolarTipo: xrpQ.data?.dolarTipo,
    isLoading: xrpQ.isLoading,
    isError: xrpQ.isError,
  };
}
