export const MULTI_ASSET_ROUTER_ABI = [
  'function sendRemittance(address receiver, uint256 amount) returns (uint256 remittanceId)',
  'function getLatestPrice() returns (uint256 price, int8 decimals, uint64 timestamp)',
  'function getSentRemittances(address user) view returns (uint256[])',
  'function getReceivedRemittances(address user) view returns (uint256[])',
  'function assetSymbol() view returns (string)',
  'event RemittanceSent(uint256 indexed remittanceId, address indexed sender, address indexed receiver, uint256 amount, uint256 assetUsdPrice, int8 priceDecimals, uint64 priceTimestamp)',
] as const;