export const REMITTANCE_ROUTER_ADDRESS =
  "0x0c29f9C6c5A046DDF0056682214c03aC9f9A3547" as const;

export const REMITTANCE_POOL_ADDRESS =
  "0x94095bA343729FBc3D9F746B69590dFD405Ac136" as const;

export const FXRP_ADDRESS =
  "0x0b6A3645c240605887a5532109323A3E12273dc7" as const;

export const FXRP_DECIMALS = 6;

export const remittanceRouterAbi = [
  {
    type: "function",
    name: "sendRemittance",
    stateMutability: "nonpayable",
    inputs: [
      { name: "receiver", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "remittanceId", type: "uint256" }],
  },
  {
    type: "function",
    name: "getLatestXrpUsdPrice",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [
      { name: "price", type: "uint256" },
      { name: "decimals", type: "int8" },
      { name: "timestamp", type: "uint64" },
    ],
  },
  {
    type: "function",
    name: "getSentRemittances",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256[]" }],
  },
  {
    type: "function",
    name: "getReceivedRemittances",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256[]" }],
  },
  {
    type: "event",
    name: "RemittanceSent",
    inputs: [
      { name: "remittanceId", type: "uint256", indexed: true },
      { name: "sender", type: "address", indexed: true },
      { name: "receiver", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "xrpUsdPrice", type: "uint256", indexed: false },
      { name: "priceDecimals", type: "int8", indexed: false },
      { name: "priceTimestamp", type: "uint64", indexed: false },
    ],
  },
] as const;

export const remittancePoolAbi = [
  {
    type: "function",
    name: "createPool",
    stateMutability: "nonpayable",
    inputs: [
      { name: "receiver", type: "address" },
      { name: "goal", type: "uint256" },
      { name: "description", type: "string" },
    ],
    outputs: [{ name: "poolId", type: "uint256" }],
  },
  {
    type: "function",
    name: "contributeToPool",
    stateMutability: "nonpayable",
    inputs: [
      { name: "poolId", type: "uint256" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "closePool",
    stateMutability: "nonpayable",
    inputs: [{ name: "poolId", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "getPool",
    stateMutability: "view",
    inputs: [{ name: "poolId", type: "uint256" }],
    outputs: [
      {
        type: "tuple",
        components: [
          { name: "creator", type: "address" },
          { name: "receiver", type: "address" },
          { name: "goal", type: "uint256" },
          { name: "totalContributed", type: "uint256" },
          { name: "description", type: "string" },
          { name: "active", type: "bool" },
          { name: "createdAt", type: "uint64" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "getPoolsCreatedBy",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256[]" }],
  },
  {
    type: "event",
    name: "PoolCreated",
    inputs: [
      { name: "poolId", type: "uint256", indexed: true },
      { name: "creator", type: "address", indexed: true },
      { name: "receiver", type: "address", indexed: true },
      { name: "goal", type: "uint256", indexed: false },
      { name: "description", type: "string", indexed: false },
      { name: "createdAt", type: "uint64", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ContributionMade",
    inputs: [
      { name: "poolId", type: "uint256", indexed: true },
      { name: "contributor", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "totalContributed", type: "uint256", indexed: false },
    ],
  },
] as const;


export const fxrpAbi = [
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint8" }],
  },
] as const;

/* ------------------------------------------------------------------ *
 * USDT (USDT0) — segundo activo soportado.
 * Mismo patron que FXRP: un router dedicado + token ERC-20.
 * El router es un MultiAssetRemittanceRouter configurado para USDT0.
 * ------------------------------------------------------------------ */

export const USDT_REMITTANCE_ROUTER_ADDRESS =
  "0xD0FC9B503C40eb424c4ba22E694Bc0DE0F2233d0" as const;

export const USDT_ADDRESS =
  "0xC1A5B41512496B80903D1f32d6dEa3a73212E71F" as const;

/** Fallback: el valor real se lee con decimals() del token en runtime. */
export const USDT_DECIMALS = 6;

/** ABI del MultiAssetRemittanceRouter. Identico al de FXRP salvo el nombre
 *  de la funcion de precio (getLatestPrice vs getLatestXrpUsdPrice) y assetSymbol(). */
export const multiAssetRemittanceRouterAbi = [
  {
    type: "function",
    name: "sendRemittance",
    stateMutability: "nonpayable",
    inputs: [
      { name: "receiver", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "remittanceId", type: "uint256" }],
  },
  {
    type: "function",
    name: "getLatestPrice",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [
      { name: "price", type: "uint256" },
      { name: "decimals", type: "int8" },
      { name: "timestamp", type: "uint64" },
    ],
  },
  {
    type: "function",
    name: "getSentRemittances",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256[]" }],
  },
  {
    type: "function",
    name: "getReceivedRemittances",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256[]" }],
  },
  {
    type: "function",
    name: "assetSymbol",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "string" }],
  },
  {
    type: "event",
    name: "RemittanceSent",
    inputs: [
      { name: "remittanceId", type: "uint256", indexed: true },
      { name: "sender", type: "address", indexed: true },
      { name: "receiver", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "assetUsdPrice", type: "uint256", indexed: false },
      { name: "priceDecimals", type: "int8", indexed: false },
      { name: "priceTimestamp", type: "uint64", indexed: false },
    ],
  },
] as const;

/** ERC-20 estandar. Es exactamente la misma superficie que ya usamos para FXRP,
 *  asi que se reutiliza el mismo ABI en vez de duplicarlo. */
export const erc20Abi = fxrpAbi;

/** Subconjunto compartido para escribir sendRemittance. Ambos routers exponen
 *  la misma firma, asi que el encoding es identico en los dos casos. */
export const remittanceSendAbi = [
  {
    type: "function",
    name: "sendRemittance",
    stateMutability: "nonpayable",
    inputs: [
      { name: "receiver", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "remittanceId", type: "uint256" }],
  },
] as const;

/* ------------------------------------------------------------------ *
 * Registro de activos
 * ------------------------------------------------------------------ */

export type AssetKey = "fxrp" | "usdt";

export interface AssetConfig {
  key: AssetKey;
  /** Simbolo que se muestra en la UI y se usa al formatear montos. */
  symbol: string;
  tokenAddress: `0x${string}`;
  routerAddress: `0x${string}`;
  /** Solo fallback: decimals() se lee del token en runtime. */
  fallbackDecimals: number;
  /** Que endpoint de /price alimenta la conversion a ARS. */
  rate: "xrp-ars" | "usd-ars";
}

export const ASSETS: Record<AssetKey, AssetConfig> = {
  fxrp: {
    key: "fxrp",
    symbol: "FXRP",
    tokenAddress: FXRP_ADDRESS,
    routerAddress: REMITTANCE_ROUTER_ADDRESS,
    fallbackDecimals: FXRP_DECIMALS,
    rate: "xrp-ars",
  },
  usdt: {
    key: "usdt",
    symbol: "USDT",
    tokenAddress: USDT_ADDRESS,
    routerAddress: USDT_REMITTANCE_ROUTER_ADDRESS,
    fallbackDecimals: USDT_DECIMALS,
    rate: "usd-ars",
  },
};

export const ASSET_LIST: AssetConfig[] = [ASSETS.fxrp, ASSETS.usdt];
