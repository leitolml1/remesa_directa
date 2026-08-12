// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ContractRegistry} from "@flarenetwork/flare-periphery-contracts/coston2/ContractRegistry.sol";
import {FtsoV2Interface} from "@flarenetwork/flare-periphery-contracts/coston2/FtsoV2Interface.sol";

/// @title MultiAssetRemittanceRouter
/// @notice Version generica de RemittanceRouter: el token (FXRP, USDT0, etc.) y el feed
///         de FTSO correspondiente se configuran al deployar, en vez de estar hardcodeados.
///         Misma logica que RemittanceRouter.sol, pero reusable para cualquier activo
///         que tenga un feed de precio en FTSOv2.
/// @dev Deployar una instancia por cada activo que se quiera soportar (una para FXRP,
///      otra para USDT0, etc.) - son contratos independientes, no comparten estado.
contract MultiAssetRemittanceRouter is Ownable {
    using SafeERC20 for IERC20;

    /// @notice Token que rutea este contrato (ej: USDT0, FXRP).
    IERC20 public asset;

    /// @notice Nombre legible del activo, solo para referencia (ej: "USDT", "FXRP").
    string public assetSymbol;

    /// @notice Feed ID de FTSOv2 para este activo (ej: USDT/USD, XRP/USD).
    bytes21 public priceFeedId;

    uint256 public remittanceCount;

    struct Remittance {
        address sender;
        address receiver;
        uint256 amount;
        uint256 assetUsdPrice;
        int8 priceDecimals;
        uint64 priceTimestamp;
        uint64 sentAt;
    }

    mapping(uint256 => Remittance) public remittances;
    mapping(address => uint256[]) private _sentByAddress;
    mapping(address => uint256[]) private _receivedByAddress;

    event RemittanceSent(
        uint256 indexed remittanceId,
        address indexed sender,
        address indexed receiver,
        uint256 amount,
        uint256 assetUsdPrice,
        int8 priceDecimals,
        uint64 priceTimestamp
    );

    error ZeroAddress();
    error ZeroAmount();
    error SelfRemittance();

    /// @param _asset Direccion del token ERC-20 a rutear (ej: USDT0 en Coston2).
    /// @param _assetSymbol Nombre legible del activo, solo informativo.
    /// @param _priceFeedId Feed ID de FTSOv2 para este activo. Ver https://dev.flare.network/ftso/feeds
    constructor(address _asset, string memory _assetSymbol, bytes21 _priceFeedId) Ownable(msg.sender) {
        if (_asset == address(0)) revert ZeroAddress();
        asset = IERC20(_asset);
        assetSymbol = _assetSymbol;
        priceFeedId = _priceFeedId;
    }

    /// @notice Envia una remesa en el token configurado, dejando registro del precio USD al momento del envio.
    function sendRemittance(address receiver, uint256 amount) external returns (uint256 remittanceId) {
        if (receiver == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (receiver == msg.sender) revert SelfRemittance();

        (uint256 price, int8 decimals, uint64 timestamp) = getLatestPrice();

        asset.safeTransferFrom(msg.sender, receiver, amount);

        remittanceId = remittanceCount++;
        remittances[remittanceId] = Remittance({
            sender: msg.sender,
            receiver: receiver,
            amount: amount,
            assetUsdPrice: price,
            priceDecimals: decimals,
            priceTimestamp: timestamp,
            sentAt: uint64(block.timestamp)
        });

        _sentByAddress[msg.sender].push(remittanceId);
        _receivedByAddress[receiver].push(remittanceId);

        emit RemittanceSent(remittanceId, msg.sender, receiver, amount, price, decimals, timestamp);
    }

    /// @notice Lee el precio USD actual del activo configurado, desde FTSOv2.
    function getLatestPrice() public returns (uint256 price, int8 decimals, uint64 timestamp) {
        FtsoV2Interface ftsoV2 = ContractRegistry.getFtsoV2();
        return ftsoV2.getFeedById(priceFeedId);
    }

    function getSentRemittances(address user) external view returns (uint256[] memory) {
        return _sentByAddress[user];
    }

    function getReceivedRemittances(address user) external view returns (uint256[] memory) {
        return _receivedByAddress[user];
    }

    /// @notice Permite al owner actualizar la direccion del token (ej: migracion, nuevo wrapper).
    function setAssetAddress(address newAsset) external onlyOwner {
        if (newAsset == address(0)) revert ZeroAddress();
        asset = IERC20(newAsset);
    }
}
