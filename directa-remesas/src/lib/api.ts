export const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ??
  "http://localhost:3000";

export interface Remittance {
  id?: string | number;
  remittanceId?: string | number;
  sender?: string;
  receiver?: string;
  amount?: string | number;
  amountFxrp?: string | number;
  xrpUsdPrice?: string | number;
  /** Router multi-activo (USDT): precio del activo en USD, ~1.00 para USDT. */
  assetUsdPrice?: string | number;
  priceDecimals?: number;
  priceTimestamp?: number;
  /** Unix seconds. Lo devuelve el backend tanto para FXRP como para USDT. */
  sentAt?: number;
  txHash?: string;
  createdAt?: string | number;
  [k: string]: unknown;
}

export interface XrpArsPrice {
  xrpUsd: number;
  usdArs: number;
  xrpArs: number;
  dolarTipo: string;
  fetchedAt: string;
}

export interface UsdArsPrice {
  usdArs: number;
  dolarTipo: string;
  fetchedAt: string;
}

export interface SavingsBreakdown {
  comisionPct: number;
  comisionArs: number;
  recibeArs: number;
}

export interface SavingsResponse {
  montoArs: number;
  bancoTradicional: SavingsBreakdown;
  mtoDigital: SavingsBreakdown;
  remesaDirecta: SavingsBreakdown;
  ahorroVsBancoArs: number;
  ahorroVsBancoPct: number;
  fuente: string;
}

export interface Pool {
  id?: string | number;
  poolId?: string | number;
  creator?: string;
  receiver?: string;
  goal?: string | number;
  totalContributed?: string | number;
  description?: string;
  active?: boolean;
  createdAt?: string | number;
  txHash?: string;
  [k: string]: unknown;
}

export interface PoolContribution {
  id?: string | number;
  poolId?: string | number;
  contributor?: string;
  amount?: string | number;
  totalContributed?: string | number;
  txHash?: string;
  createdAt?: string;
  [k: string]: unknown;
}

export interface PoolDetail {
  pool: Pool;
  contributions: PoolContribution[];
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`API ${path} → ${res.status}`);
  }
  return (await res.json()) as T;
}

export const api = {
  allRemittances: () => get<Remittance[]>("/remittances"),
  sentRemittances: (address: string) =>
    get<Remittance[]>(`/remittances/sent/${address}`),
  receivedRemittances: (address: string) =>
    get<Remittance[]>(`/remittances/received/${address}`),
  // USDT — endpoints paralelos a los de FXRP
  allUsdtRemittances: () => get<Remittance[]>("/remittances-usdt"),
  sentUsdtRemittances: (address: string) =>
    get<Remittance[]>(`/remittances-usdt/sent/${address}`),
  receivedUsdtRemittances: (address: string) =>
    get<Remittance[]>(`/remittances-usdt/received/${address}`),
  xrpArs: () => get<XrpArsPrice>("/price/xrp-ars"),
  usdArs: () => get<UsdArsPrice>("/price/usd-ars"),
  savings: (amountFxrp: number) =>
    get<SavingsResponse>(`/price/savings?amount=${amountFxrp}`),
  allPools: () => get<Pool[]>("/pools"),
  pool: (id: string | number) => get<PoolDetail>(`/pools/${id}`),
  poolsCreatedBy: (address: string) =>
    get<Pool[]>(`/pools/created/${address}`),
};


