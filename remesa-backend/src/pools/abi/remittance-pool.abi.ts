export const REMITTANCE_POOL_ABI = [
  'function createPool(address receiver, uint256 goal, string memory description) returns (uint256 poolId)',
  'function contributeToPool(uint256 poolId, uint256 amount)',
  'function closePool(uint256 poolId)',
  'function getPool(uint256 poolId) view returns (tuple(address creator, address receiver, uint256 goal, uint256 totalContributed, string description, bool active, uint64 createdAt))',
  'function getPoolsCreatedBy(address user) view returns (uint256[])',
  'function poolCount() view returns (uint256)',
  'event PoolCreated(uint256 indexed poolId, address indexed creator, address indexed receiver, uint256 goal, string description, uint64 createdAt)',
  'event ContributionMade(uint256 indexed poolId, address indexed contributor, uint256 amount, uint256 totalContributed)',
  'event PoolClosed(uint256 indexed poolId, address indexed closedBy)',
] as const;