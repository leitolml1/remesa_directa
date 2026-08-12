import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import { FXRP_ADDRESS, FXRP_DECIMALS, fxrpAbi } from "@/lib/contracts";

export function useFxrpBalance() {
  const { address } = useAccount();
  const query = useReadContract({
    address: FXRP_ADDRESS,
    abi: fxrpAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address),
      refetchInterval: 15_000,
    },
  });

  const raw = query.data as bigint | undefined;
  const formatted = raw !== undefined ? formatUnits(raw, FXRP_DECIMALS) : "0";
  const asNumber = Number(formatted);

  return {
    ...query,
    raw,
    formatted,
    asNumber,
  };
}
