export function formatArs(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "$—";
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatFxrp(value: number | string): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "0 FXRP";
  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 4,
  }).format(n)} FXRP`;
}

export function shortAddress(addr?: string): string {
  if (!addr) return "";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function explorerTx(hash: string) {
  return `https://coston2-explorer.flare.network/tx/${hash}`;
}

export function explorerAddress(addr: string) {
  return `https://coston2-explorer.flare.network/address/${addr}`;
}

/** Formatea un monto con el simbolo del activo que corresponda (FXRP, USDT, …).
 *  formatFxrp() se mantiene intacto para el flujo de FXRP que ya existia. */
export function formatToken(
  value: number | string,
  symbol: string,
  maximumFractionDigits = 4,
): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return `0 ${symbol}`;
  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits,
  }).format(n)} ${symbol}`;
}
