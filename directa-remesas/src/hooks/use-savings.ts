import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useSavings(amountFxrp: number | null) {
  return useQuery({
    queryKey: ["savings", amountFxrp],
    queryFn: () => api.savings(amountFxrp as number),
    enabled: amountFxrp != null && amountFxrp > 0,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}
