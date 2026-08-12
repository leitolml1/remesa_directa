# Remesa Directa — Backend

Backend NestJS que escucha el contrato `RemittanceRouter` en Coston2 y expone
una API REST para el frontend.

## Setup

```powershell
npm install
copy .env.example .env
```

Completa `.env` con:
- `COSTON2_RPC_URL`: ya viene con el default correcto, no hace falta tocarlo.
- `REMITTANCE_ROUTER_ADDRESS`: la direccion que te tiro `npm run deploy:coston2` en el proyecto del contrato.
- `DOLAR_TIPO`: que cotizacion de dolarapi.com usar (`oficial` por default).

## Correr en desarrollo

```powershell
npm run start:dev
```

Al arrancar, el backend:
1. Hace **backfill** de todas las remesas ya emitidas por el contrato (desde el bloque 0), asi no perdes historial si el backend se reinicia.
2. Se **suscribe en vivo** al evento `RemittanceSent` para ir cacheando nuevas remesas en memoria a medida que ocurren.

## Endpoints

| Metodo | Ruta | Que devuelve |
|---|---|---|
| GET | `/remittances` | Todas las remesas conocidas, mas nuevas primero |
| GET | `/remittances/sent/:address` | Remesas enviadas por una wallet |
| GET | `/remittances/received/:address` | Remesas recibidas por una wallet |
| GET | `/price/xrp-ars` | Cotizacion combinada: XRP/USD (FTSO en vivo) x USD/ARS (dolarapi.com) |
| GET | `/price/usd-ars` | Solo la cotizacion del dolar (dolarapi.com) |

## Notas de diseño

- **Sin base de datos por ahora**: las remesas se guardan en memoria (`Map`) y se
  reconstruyen leyendo eventos pasados del contrato al arrancar. La blockchain
  ya es la fuente de verdad, asi que esto alcanza para el MVP del hackathon.
  Si mas adelante hace falta persistencia real (analytics, uptime del backend
  mas independiente de la RPC), se puede sumar TypeORM + Postgres sin tocar
  el resto de la arquitectura — solo hay que cambiar `BlockchainService.cacheEvent`
  para que ademas escriba en la DB.
- **CORS abierto** (`origin: true`) para desarrollo. Restringir al dominio del
  frontend antes de mostrarlo en producción.
- Para exponer el backend a internet durante la demo (igual que hiciste en
  Casper Autopilot), anda con ngrok: `ngrok http 3000`.