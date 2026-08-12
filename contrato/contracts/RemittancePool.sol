// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title RemittancePool
/// @notice Remesas colectivas: varios contribuyentes aportan FXRP a un receptor final,
///         con una meta de referencia y tracking de progreso en vivo.
/// @dev El FXRP va DIRECTO al receptor en cada contribucion (transferFrom), el contrato
///      nunca custodia fondos de terceros - solo lleva la cuenta del progreso.
///      MVP para Flare Summer Signal - Bounty 1 (Interoperable Asset Products).
contract RemittancePool is Ownable {
    using SafeERC20 for IERC20;

    IERC20 public fxrp;

    uint256 public poolCount;

    struct Pool {
        address creator;
        address receiver;
        uint256 goal; // meta en FXRP (6 decimales), solo de referencia visual
        uint256 totalContributed;
        string description;
        bool active;
        uint64 createdAt;
    }

    mapping(uint256 => Pool) public pools;

    /// @notice Cuanto aporto cada contribuyente a cada pool (para mostrar "quien puso cuanto").
    mapping(uint256 => mapping(address => uint256)) public contributions;

    /// @notice IDs de pools creados por cada address (para el historial en el frontend).
    mapping(address => uint256[]) private _poolsCreatedBy;

    event PoolCreated(
        uint256 indexed poolId,
        address indexed creator,
        address indexed receiver,
        uint256 goal,
        string description,
        uint64 createdAt
    );

    event ContributionMade(
        uint256 indexed poolId,
        address indexed contributor,
        uint256 amount,
        uint256 totalContributed
    );

    event PoolClosed(uint256 indexed poolId, address indexed closedBy);

    error ZeroAddress();
    error ZeroAmount();
    error PoolNotActive();
    error NotPoolCreator();

    constructor(address _fxrp) Ownable(msg.sender) {
        if (_fxrp == address(0)) revert ZeroAddress();
        fxrp = IERC20(_fxrp);
    }

    /// @notice Crea un pool de remesa colectiva.
    /// @param receiver Quien recibe los fondos de cada contribucion.
    /// @param goal Meta de referencia en FXRP (6 decimales). Puramente informativa, no bloquea contribuciones.
    /// @param description Texto libre, ej: "Operacion de mama".
    function createPool(address receiver, uint256 goal, string memory description)
        external
        returns (uint256 poolId)
    {
        if (receiver == address(0)) revert ZeroAddress();
        if (goal == 0) revert ZeroAmount();

        poolId = poolCount++;
        pools[poolId] = Pool({
            creator: msg.sender,
            receiver: receiver,
            goal: goal,
            totalContributed: 0,
            description: description,
            active: true,
            createdAt: uint64(block.timestamp)
        });

        _poolsCreatedBy[msg.sender].push(poolId);

        emit PoolCreated(poolId, msg.sender, receiver, goal, description, uint64(block.timestamp));
    }

    /// @notice Contribuye a un pool. El FXRP va directo al receptor del pool.
    /// @dev Requiere approve() previo del contribuyente hacia este contrato.
    function contributeToPool(uint256 poolId, uint256 amount) external {
        Pool storage pool = pools[poolId];
        if (!pool.active) revert PoolNotActive();
        if (amount == 0) revert ZeroAmount();

        fxrp.safeTransferFrom(msg.sender, pool.receiver, amount);

        pool.totalContributed += amount;
        contributions[poolId][msg.sender] += amount;

        emit ContributionMade(poolId, msg.sender, amount, pool.totalContributed);
    }

    /// @notice El creador del pool (o el owner del contrato) puede cerrarlo para que no reciba mas aportes.
    function closePool(uint256 poolId) external {
        Pool storage pool = pools[poolId];
        if (msg.sender != pool.creator && msg.sender != owner()) revert NotPoolCreator();

        pool.active = false;
        emit PoolClosed(poolId, msg.sender);
    }

    function getPool(uint256 poolId) external view returns (Pool memory) {
        return pools[poolId];
    }

    function getPoolsCreatedBy(address user) external view returns (uint256[] memory) {
        return _poolsCreatedBy[user];
    }

    /// @notice Permite al owner actualizar la direccion de FXRP (ej: migracion mainnet).
    function setFxrpAddress(address newFxrp) external onlyOwner {
        if (newFxrp == address(0)) revert ZeroAddress();
        fxrp = IERC20(newFxrp);
    }
}
