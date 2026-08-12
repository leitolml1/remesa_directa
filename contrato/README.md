# Remesa Directa

Router de remesas en FXRP sobre Flare Network. Envia FXRP entre wallets con
registro on-chain del precio XRP/USD (FTSOv2) al momento del envio.

Proyecto para **Flare Summer Signal** — Bounty 1 (Interoperable Asset Products).

## Setup

```powershell
npm install
copy .env.example .env
```

Completa `.env` con:
- `PRIVATE_KEY`: clave privada de tu wallet de testnet (exportala desde MetaMask, configurada en Coston2).
- `FXRP_ADDRESS_COSTON2`: direccion del token FXRP en Coston2. Consegui FXRP gratis (y la direccion del contrato) en el [faucet de Coston2](https://faucet.flare.network/coston2) — no hace falta mintear desde XRPL para probar.

## Compilar

```powershell
npm run compile
```

## Deployar en Coston2

```powershell
npm run deploy:coston2
```

Vas a necesitar C2FLR para gas (tambien del faucet).

## Contrato: `RemittanceRouter.sol`

- `sendRemittance(address receiver, uint256 amount)`: transfiere FXRP del emisor
  al receptor via `transferFrom` (requiere `approve()` previo), y guarda el precio
  XRP/USD leido de FTSOv2 en ese instante.
- `getLatestXrpUsdPrice()`: lee el feed de FTSOv2 (bloque-latencia, ~1.8s) sin
  necesidad de enviar una remesa.
- `getSentRemittances(address)` / `getReceivedRemittances(address)`: IDs de
  remesas para armar el historial en el frontend.

## Proximos pasos

- [ ] Backend NestJS escuchando el evento `RemittanceSent` con ethers.js
- [ ] Conversion XRP/USD -> ARS combinando el feed FTSOv2 con una API de cotizacion (ej. dolarapi.com)
- [ ] Frontend: vista Emisor (armar remesa) + vista Receptor (ver balance y cotizacion)
- [ ] Flujo de "retiro" / cash-out (simulado para el MVP del hackathon)
