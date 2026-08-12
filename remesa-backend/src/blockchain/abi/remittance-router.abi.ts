export const REMITTANCE_ROUTER_ABI = [
  'function sendRemittance(address receiver, uint256 amount) returns (uint256 remittanceId)',
  'function getLatestXrpUsdPrice() returns (uint256 price, int8 decimals, uint64 timestamp)',
  'function getSentRemittances(address user) view returns (uint256[])',
  'function getReceivedRemittances(address user) view returns (uint256[])',
  'function remittances(uint256 id) view returns (address sender, address receiver, uint256 amount, uint256 xrpUsdPrice, int8 priceDecimals, uint64 priceTimestamp, uint64 sentAt)',
  'function remittanceCount() view returns (uint256)',
  'event RemittanceSent(uint256 indexed remittanceId, address indexed sender, address indexed receiver, uint256 amount, uint256 xrpUsdPrice, int8 priceDecimals, uint64 priceTimestamp)',
] as const;