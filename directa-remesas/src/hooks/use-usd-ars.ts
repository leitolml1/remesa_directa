import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/** Cotizacion USD/ARS. Para USDT es el unico paso real de conversion
 *  (USDT ≈ 1 USD), a diferencia de FXRP que necesita XRP/USD del FTSO. */
export function useUsdArs() {
  return useQuery({
    queryKey: ["price", "usd-ars"],
    queryFn: () => api.usdArs(),
    refetchInterval: 30_000,
    staleTime: 20_000,
  });
}
