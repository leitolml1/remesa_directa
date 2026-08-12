import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useXrpArs() {
  return useQuery({
    queryKey: ["price", "xrp-ars"],
    queryFn: () => api.xrpArs(),
    refetchInterval: 30_000,
    staleTime: 20_000,
  });
}
