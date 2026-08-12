// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ContractRegistry} from "@flarenetwork/flare-periphery-contracts/coston2/ContractRegistry.sol";
import {FtsoV2Interface} from "@flarenetwork/flare-periphery-contracts/coston2/FtsoV2Interface.sol";

/// @title RemittanceRouter
/// @notice Rutea remesas en FXRP entre un emisor y un receptor en Flare,
///         dejando registro on-chain del precio XRP/USD (via FTSOv2) al momento del envio.
/// @dev MVP para el hackathon Flare Summer Signal - Bounty 1 (Interoperable Asset Products).
///      Diseñado para Flare Testnet Coston2. FXRP se consigue directo del faucet de Coston2,
///      no hace falta mintear desde XRPL para la demo.
contract RemittanceRouter is Ownable {
    using SafeERC20 for IERC20;

    /// @notice Token FXRP usado para las remesas (ERC-20 estandar).
    IERC20 public fxrp;

    /// @notice Feed ID de XRP/USD en FTSOv2 (categoria 01 = crypto).
    /// Ver: https://dev.flare.network/ftso/feeds
    bytes21 public constant XRP_USD_FEED_ID =
        0x015852502f55534400000000000000000000000000;

    /// @notice Contador global de remesas, usado como ID incremental.
    uint256 public remittanceCount;

    struct Remittance {
        address sender;
        address receiver;
        uint256 amount; // monto en FXRP (18 decimales)
        uint256 xrpUsdPrice; // precio crudo devuelto por FTSOv2
        int8 priceDecimals; // decimales del precio devuelto
        uint64 priceTimestamp; // timestamp del feed en el momento del envio
        uint64 sentAt; // timestamp del bloque de la remesa
    }

    /// @notice Historial de remesas por ID.
    mapping(uint256 => Remittance) public remittances;

    /// @notice IDs de remesas enviadas por cada address (para consultas desde el front).
    mapping(address => uint256[]) private _sentByAddress;

    /// @notice IDs de remesas recibidas por cada address.
    mapping(address => uint256[]) private _receivedByAddress;

    event RemittanceSent(
        uint256 indexed remittanceId,
        address indexed sender,
        address indexed receiver,
        uint256 amount,
        uint256 xrpUsdPrice,
        int8 priceDecimals,
        uint64 priceTimestamp
    );

    event FxrpAddressUpdated(address indexed oldAddress, address indexed newAddress);

    error ZeroAddress();
    error ZeroAmount();
    error SelfRemittance();

    /// @param _fxrp Direccion del token FXRP en la red donde se despliega (Coston2 o mainnet).
    ///        En Coston2 pedila del faucet: https://faucet.flare.network/coston2
    constructor(address _fxrp) Ownable(msg.sender) {
        if (_fxrp == address(0)) revert ZeroAddress();
        fxrp = IERC20(_fxrp);
    }

    /// @notice Envia una remesa en FXRP a un receptor, dejando registro del precio XRP/USD.
    /// @dev El emisor debe haber hecho approve() de `amount` FXRP a este contrato antes de llamar.
    /// @param receiver Address de Flare del receptor de la remesa.
    /// @param amount Monto de FXRP a enviar (18 decimales).
    function sendRemittance(address receiver, uint256 amount) external returns (uint256 remittanceId) {
        if (receiver == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (receiver == msg.sender) revert SelfRemittance();

        (uint256 price, int8 decimals, uint64 timestamp) = getLatestXrpUsdPrice();

        fxrp.safeTransferFrom(msg.sender, receiver, amount);

        remittanceId = remittanceCount++;
        remittances[remittanceId] = Remittance({
            sender: msg.sender,
            receiver: receiver,
            amount: amount,
            xrpUsdPrice: price,
            priceDecimals: decimals,
            priceTimestamp: timestamp,
            sentAt: uint64(block.timestamp)
        });

        _sentByAddress[msg.sender].push(remittanceId);
        _receivedByAddress[receiver].push(remittanceId);

        emit RemittanceSent(remittanceId, msg.sender, receiver, amount, price, decimals, timestamp);
    }

    /// @notice Lee el precio XRP/USD actual desde FTSOv2 (block-latency feed, ~1.8s).
    /// @dev No es `view` porque FtsoV2Interface.getFeedById es `payable` (fee actualmente
    ///      en 0, pero la interfaz reserva la posibilidad de cobrar en el futuro). Igual
    ///      se puede llamar gratis desde el frontend via eth_call/staticCall.
    /// @return price Precio crudo (multiplicar/dividir por 10**decimals para valor real).
    /// @return decimals Decimales del precio devuelto.
    /// @return timestamp Timestamp del ultimo feed publicado.
    function getLatestXrpUsdPrice()
        public
        returns (uint256 price, int8 decimals, uint64 timestamp)
    {
        FtsoV2Interface ftsoV2 = ContractRegistry.getFtsoV2();
        return ftsoV2.getFeedById(XRP_USD_FEED_ID);
    }

    /// @notice IDs de remesas enviadas por un address.
    function getSentRemittances(address user) external view returns (uint256[] memory) {
        return _sentByAddress[user];
    }

    /// @notice IDs de remesas recibidas por un address.
    function getReceivedRemittances(address user) external view returns (uint256[] memory) {
        return _receivedByAddress[user];
    }

    /// @notice Permite al owner actualizar la direccion de FXRP (ej: migracion mainnet, cambio de OFT).
    function setFxrpAddress(address newFxrp) external onlyOwner {
        if (newFxrp == address(0)) revert ZeroAddress();
        emit FxrpAddressUpdated(address(fxrp), newFxrp);
        fxrp = IERC20(newFxrp);
    }
}
