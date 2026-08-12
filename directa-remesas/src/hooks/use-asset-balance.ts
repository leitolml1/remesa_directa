import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import { erc20Abi, type AssetConfig } from "@/lib/contracts";

/** Lee decimals() del token. Cada activo tiene los suyos: no se asume que
 *  coincidan entre FXRP y USDT aunque hoy los dos usen 6. */
export function useTokenDecimals(asset: AssetConfig) {
  const query = useReadContract({
    address: asset.tokenAddress,
    abi: erc20Abi,
    functionName: "decimals",
    query: {
      // decimals() es inmutable en la practica: no hace falta refetchear.
      staleTime: Infinity,
      gcTime: Infinity,
    },
  });

  const onChain = query.data as number | undefined;

  return {
    decimals: typeof onChain === "number" ? onChain : asset.fallbackDecimals,
    isResolved: typeof onChain === "number",
    isLoading: query.isLoading,
  };
}

/** Balance del activo indicado para la wallet conectada, con los decimals
 *  reales del token. Misma forma de retorno que useFxrpBalance(). */
export function useAssetBalance(asset: AssetConfig) {
  const { address } = useAccount();
  const { decimals, isResolved } = useTokenDecimals(asset);

  const query = useReadContract({
    address: asset.tokenAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address),
      refetchInterval: 15_000,
    },
  });

  const raw = query.data as bigint | undefined;
  const formatted = raw !== undefined ? formatUnits(raw, decimals) : "0";
  const asNumber = Number(formatted);

  return {
    ...query,
    asset,
    decimals,
    decimalsResolved: isResolved,
    raw,
    formatted,
    asNumber,
  };
}
