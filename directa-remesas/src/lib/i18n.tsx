import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "es";

type Dict = Record<string, string>;

const en: Dict = {
  // Announcement / nav
  "announce.long": "On-chain verifiable crypto remittances — no banks, no middlemen",
  "announce.short": "On-chain crypto remittances",
  "nav.home": "Home",
  "nav.how": "How it works",
  "nav.collectives": "Collectives",
  "nav.dashboard": "Dashboard",
  "nav.openApp": "Open app",
  "cta.getStarted": "Get started ▸",
  "cta.getStartedPlain": "Get started",

  // Hero meta
  "hero.rate": "Rate",
  "hero.rateArs": "ARS live",
  "hero.network": "Network",

  // Hero
  "hero.h1.a": "Crypto remittances",
  "hero.h1.for": "for",
  "hero.h1.country": "Argentina",
  "hero.sub": "Like Western Union — but on-chain, in seconds.",
  "hero.body.1": "Send money from abroad in ",
  "hero.body.fxrp": "FXRP on Flare Network",
  "hero.body.2": ". Every remittance settles on-chain, is ",
  "hero.body.verify": "verifiable in the explorer",
  "hero.body.3": " and the recipient sees it instantly — no banks, no abusive fees, no waiting days.",

  // Stats
  "stat.confirm": "On-chain confirmation",
  "stat.fee": "Bank fee",
  "stat.hours": "No bank hours",
  "stat.custody": "Non-custodial",

  // How it works
  "how.eyebrow": "How it works",
  "how.title.a": "From the sender's pocket to the ",
  "how.title.recipient": "recipient",
  "how.title.b": ", in four seconds.",
  "how.sub": "Five steps, one signature. The transaction lives on-chain and you can follow it on Flare's explorer.",
  "how.s1.title": "Sender signs",
  "how.s1.body": "Approve + send FXRP from their wallet.",
  "how.s2.title": "Contract settles",
  "how.s2.body": "An atomic tx transfers to the recipient.",
  "how.s3.title": "Block mined",
  "how.s3.body": "Coston2 confirms in ~2 s.",
  "how.s4.title": "Backend verifies",
  "how.s4.body": "Logs the event and computes live ARS.",
  "how.s5.title": "Recipient gets it",
  "how.s5.body": "Updated balance + notification.",
  "how.stepLabel": "Step",
  "how.replay": "Replay ▸",

  // Log tags
  "log.sender": "SENDER",
  "log.contract": "CONTRACT",
  "log.backend": "BACKEND",
  "log.recipient": "RECIPIENT",
  "log.sendCall": "remittance.send({ to: \"0x7A…3F2\", amount: 500e6 })",
  "log.approve": "approve · signer → 0x0306…8453",
  "log.mempool": "tx 0x7c6c…29f0 → mempool",
  "log.mined": "block 12735966 mined · transfer executed",
  "log.receipt": "receipt verified · ARS = 580,000.00",
  "log.balance": "balance +500 FXRP · total 2.244s ✓",

  // Features
  "feat.eyebrow": "Why on-chain?",
  "feat.title.a": "Banking rails weren't ",
  "feat.title.b": "built for this.",
  "feat.f1.title": "Seconds, not days",
  "feat.f1.body": "The recipient sees funds instantly in their wallet, with on-chain confirmation.",
  "feat.f2.title": "Traceable & verifiable",
  "feat.f2.body": "Every remittance lives on Flare Network. Auditable in the explorer with one click.",
  "feat.f3.title": "Live ARS quote",
  "feat.f3.body": "XRP/ARS price updated in real time. The recipient knows how many pesos their balance is worth.",

  // Collectives
  "col.eyebrow": "Collective remittances",
  "col.title.a": "When many ",
  "col.title.contribute": "contribute",
  "col.title.b": ", one receives.",
  "col.body": "Create a pool for a family member, share the link on WhatsApp and gather contributions from friends and family. Every contribution is recorded on-chain and the recipient collects when the goal is reached.",
  "col.cta": "Create a collective",
  "col.demoTitle": "Mom's Birthday 🎂",
  "col.demoMeta": "Goal 1,000 FXRP · 6 contributions",

  // Footer
  "footer.chain": "Coston2 · Chain ID 114 · Non-custodial",

  // Terminal pill
  "term.copied": "Copied",

  // Hero card
  "heroCard.label": "Savings_calc · Live",
  "heroCard.sub": "What the recipient gets",

  // App shell
  "app.back": "Back",
  "app.tab.sender": "Sender",
  "app.tab.receiver": "Recipient",
  "app.tab.pools": "Collectives",
  "app.heading.sender": "Send money",
  "app.heading.receiver": "Receive money",
  "app.heading.pools": "Collective remittances",
  "app.sub.sender": "Direct remittance to the recipient's wallet on Flare Network.",
  "app.sub.receiver": "See your balance, quote and every remittance that arrived at your wallet.",
  "app.sub.pools": "Gather contributions from multiple people toward a single recipient.",
  "app.connect.title": "Connect your wallet to get started",
  "app.connect.body.a": "We need your wallet on the ",
  "app.connect.body.network": "Flare Testnet Coston2",
  "app.connect.body.b": " network (Chain ID 114) to send and receive FXRP.",
  "app.connect.privacy": "We don't share personal data. You only sign transactions from your wallet.",

  // Wallet button
  "wallet.exit": "Exit",
  "wallet.connecting": "Connecting…",
  "wallet.connect": "Connect wallet",

  // 404 / error
  "err.404.title": "Page not found",
  "err.404.body": "The page you're looking for doesn't exist or has been moved.",
  "err.404.cta": "Back to home",
  "err.title": "We couldn't load this page",
  "err.body": "Something failed on our side. Try refreshing or go back home.",
  "err.retry": "Retry",
  "err.home": "Home",

  // Language toggle
  "lang.label": "Language",

  // Assets
  "asset.label": "Asset",
  "sender.assetLabel": "Asset to send",
  "sender.balances": "Your balances",
  "sender.amountIn": "Amount in {symbol}",
  "receiver.otherBalance": "Also in your wallet",
  "history.partial":
    "Showing partial history: one of the asset feeds is unavailable.",

  // SenderView
  "sender.title": "Send remittance",
  "sender.desc": "The recipient gets FXRP in seconds, no banks.",
  "sender.balance": "Your balance",
  "sender.inPesos": "≈ In pesos",
  "sender.receiverLabel": "Recipient's wallet",
  "sender.amountLabel": "Amount in FXRP",
  "sender.useMax": "Use max",
  "sender.insufficientBalance": "Insufficient balance",
  "sender.invalidAddress": "The address format is not valid.",
  "sender.approvalSent": "Approval sent, waiting for confirmation…",
  "sender.remittanceSent": "Remittance sent, waiting for network confirmation…",
  "sender.confirmed": "Remittance confirmed on Flare!",
  "sender.errorGeneric": "An error occurred while sending the remittance",
  "sender.receiptTitle": "Receipt confirmed",
  "sender.receiptCopied": "Receipt copied",
  "sender.receiptCopyFail": "Couldn't copy the receipt",
  "sender.savingsTitle": "How much you save",
  "sender.savingsDesc": "Compared to traditional banks and digital remittance services.",
  "sender.calculating": "Calculating…",
  "sender.sign1tx": "Signs 1 tx: sendRemittance()",
  "sender.sign2tx": "Signs 2 txs: approve() → sendRemittance()",

  // ReceiverView
  "receiver.balance": "Available balance",
  "receiver.loading": "Loading…",
  "receiver.withdrawBtn": "Request peso withdrawal",
  "receiver.liveQuote": "Live quote",
  "receiver.liveQuoteDesc": "Updated every 30 seconds from the backend",
  "receiver.withdrawTitle": "Withdrawal to Argentine pesos",
  "receiver.withdrawDesc": "Soon you'll be able to convert your FXRP to ARS and receive them directly in your bank account or digital wallet.",
  "receiver.withdrawHow": "How it will work:",
  "receiver.withdrawStep1": "Enter the CBU/CVU or alias of the destination account.",
  "receiver.withdrawStep2": "Confirm the amount of FXRP to convert.",
  "receiver.withdrawStep3": "Receive ARS in minutes, without going through exchange houses.",
  "receiver.withdrawSoon": "Coming soon: direct withdrawal to your bank account.",
  "receiver.withdrawOk": "Got it",

  // PoolsView
  "pools.myPools": "My pools",
  "pools.myPoolsDesc": "Pools you created with this wallet.",
  "pools.noPoolsYet": "You haven't created any pools yet.",
  "pools.connectToSee": "Connect your wallet to see your pools.",
  "pools.activePools": "Active pools",
  "pools.activePoolsDesc": "Latest pools created on Remesa Directa.",
  "pools.noPoolsGlobal": "No pools yet. Create the first one!",
  "pools.noDescription": "Pool without description",
  "pools.closed": "closed",
  "pools.loadError": "Couldn't load pools. Check that the backend is available.",

  // CreatePoolForm
  "create.creatingPool": "Creating pool, waiting for confirmation…",
  "create.poolCreated": "Pool created!",
  "create.poolCreatedTitle": "Pool created",
  "create.shareDesc": "Share this link. Every contribution goes directly to the recipient, nothing is held anywhere.",
  "create.copyLink": "Copy link",
  "create.copied": "Copied",
  "create.shareWa": "Share on WhatsApp",
  "create.viewPool": "View pool",
  "create.createAnother": "Create another pool",
  "create.title": "New collective remittance",
  "create.desc": "Multiple people contribute, one recipient. Each contribution is transferred directly to the recipient.",
  "create.receiverLabel": "Recipient's wallet",
  "create.goalLabel": "Goal in FXRP",
  "create.atCurrentRate": "at current rate",
  "create.reasonLabel": "Reason",
  "create.reasonPlaceholder": "E.g.: Mom's surgery, tuition fees…",
  "create.submitBtn": "Create pool",
  "create.connectToCreate": "Connect your wallet to create a pool",
  "create.invalidAddress": "The address format is not valid.",
  "create.errorGeneric": "Couldn't create the pool",
  "create.errorNoId": "Couldn't get the created pool ID",
  "create.linkCopied": "Link copied",
  "create.linkCopyFail": "Couldn't copy",
  "create.waMsg": "We're pooling for: {desc}\nGoal: {goal} FXRP{ars}\nContribute here: {url}",

  // ContributePoolForm
  "contrib.nonCustodial": "The contract doesn't hold funds. Each contribution transfers FXRP to the recipient.",
  "contrib.approvalSent": "Approval sent…",
  "contrib.contributionSent": "Contribution sent, waiting for confirmation…",
  "contrib.confirmed": "Contribution confirmed!",
  "contrib.errorGeneric": "Couldn't contribute",
  "contrib.connectWallet": "Connect_wallet_to_contribute",

  // SentHistory
  "history.sent": "Sent remittances",
  "history.sentDesc": "History from your wallet",
  "history.received": "Received remittances",
  "history.receivedDesc": "Everything that arrived at your wallet",
  "history.loadError": "Couldn't load history. Check that the backend is available.",
  "history.noMovements": "No movements yet.",
  "history.to": "To",
  "history.from": "From",
  "history.viewTx": "View tx",

  // SavingsWidget
  "savings.enterAmount": "Enter an amount to see how much you save vs banks and remittance services.",
  "savings.calcError": "Couldn't calculate savings right now. Try again in a few seconds.",
  "savings.vsBank": "You save vs bank",
  "savings.lessFee": "less fees",
  "savings.bank": "Traditional bank",
  "savings.mto": "Digital remittance",
  "savings.rd": "Remesa Directa",
  "savings.fee": "Fee",
  "savings.totalSent": "Total sent",
  "savings.source": "Source",

  // ReceiveAddressCard
  "receive.addressCopied": "Address copied",
  "receive.copyFail": "Couldn't copy",
  "receive.title": "Your wallet to receive",
  "receive.desc": "Show this QR to the sender or share your address.",
  "receive.address": "Address",
  "receive.copyBtn": "Copy address",
  "receive.copiedBtn": "Copied",

  // QrScanButton
  "qr.scanBtn": "Scan QR",
  "qr.dialogTitle": "Scan recipient's wallet",
  "qr.dialogDesc": "Point the camera at the wallet's QR code.",
  "qr.cancel": "Cancel",

  // Pool detail page
  "pool.collective": "Collective remittance",
  "pool.closed": "closed",
  "pool.noDescription": "No description",
  "pool.createdAt": "Created",
  "pool.copyLink": "Copy link",
  "pool.copied": "Copied",
  "pool.share": "Share",
  "pool.recentContributions": "Recent contributions",
  "pool.recentContributionsDesc": "Updates automatically every 10 seconds.",
  "pool.noContributions": "No contributions yet. Be the first to join!",
  "pool.joinTitle": "Join the pool",
  "pool.joinDesc": "Each contribution is transferred directly to the recipient on Flare Network.",
  "pool.poolClosed": "This pool is closed and no longer accepts contributions.",
  "pool.linkCopied": "Link copied",
  "pool.linkCopyFail": "Couldn't copy",
  "pool.metaTitle": "Collective remittance #{id} · Remesa Directa",
  "pool.metaDesc": "Join this collective remittance on Remesa Directa. Contribute with FXRP and the recipient gets it directly in their wallet.",
  "pool.ogTitle": "Collective remittance · Remesa Directa",
  "pool.ogDesc": "Contribute FXRP to this collective remittance. Every contribution goes directly to the recipient.",
  "pool.waMsg": "We're pooling for: {desc}\nGoal: {goal}\nContribute here: {url}",

  // Root meta
  "meta.title": "Remesa Directa — Crypto remittances without bank fees",
  "meta.description": "Send remittances from abroad to Argentina in seconds with FXRP on Flare Network. No banks, no abusive fees.",
  "meta.ogTitle": "Remesa Directa — Direct crypto remittances to Argentina",
  "meta.ogDesc": "FXRP on Flare Network: remittances in seconds, no banking middlemen.",
};

const es: Dict = {
  "announce.long": "Remesas cripto verificables on-chain, sin bancos ni intermediarios",
  "announce.short": "Remesas cripto on-chain",
  "nav.home": "Home",
  "nav.how": "Cómo funciona",
  "nav.collectives": "Colectivas",
  "nav.dashboard": "Dashboard",
  "nav.openApp": "Abrir app",
  "cta.getStarted": "Empezar ▸",
  "cta.getStartedPlain": "Empezar",

  "hero.rate": "Rate",
  "hero.rateArs": "ARS live",
  "hero.network": "Network",

  "hero.h1.a": "Remesas cripto",
  "hero.h1.for": "para",
  "hero.h1.country": "Argentina",
  "hero.sub": "Como Western Union — pero on-chain, en segundos.",
  "hero.body.1": "Mandá dinero desde el exterior en ",
  "hero.body.fxrp": "FXRP sobre Flare Network",
  "hero.body.2": ". Cada remesa se liquida on-chain, es ",
  "hero.body.verify": "verificable en el explorer",
  "hero.body.3": " y el receptor la ve al instante — sin bancos, sin comisiones abusivas, sin esperar días.",

  "stat.confirm": "Confirmación on-chain",
  "stat.fee": "Comisión bancaria",
  "stat.hours": "Sin horario bancario",
  "stat.custody": "Non-custodial",

  "how.eyebrow": "Cómo funciona",
  "how.title.a": "Del bolsillo del emisor al ",
  "how.title.recipient": "receptor",
  "how.title.b": ", en cuatro segundos.",
  "how.sub": "Cinco pasos, una sola firma. La transacción vive on-chain y podés seguirla en el explorer de Flare.",
  "how.s1.title": "Emisor firma",
  "how.s1.body": "Approve + send de FXRP desde su wallet.",
  "how.s2.title": "Contrato liquida",
  "how.s2.body": "Un tx atómico transfiere al receptor.",
  "how.s3.title": "Block minado",
  "how.s3.body": "Coston2 confirma en ~2 s.",
  "how.s4.title": "Backend verifica",
  "how.s4.body": "Registra evento y calcula ARS live.",
  "how.s5.title": "Receptor recibe",
  "how.s5.body": "Balance actualizado + notificación.",
  "how.stepLabel": "Step",
  "how.replay": "Replay ▸",

  "log.sender": "EMISOR",
  "log.contract": "CONTRATO",
  "log.backend": "BACKEND",
  "log.recipient": "RECEPTOR",
  "log.sendCall": "remesa.send({ to: \"0x7A…3F2\", amount: 500e6 })",
  "log.approve": "approve · signer → 0x0306…8453",
  "log.mempool": "tx 0x7c6c…29f0 → mempool",
  "log.mined": "block 12735966 mined · transfer executed",
  "log.receipt": "receipt verified · ARS = 580,000.00",
  "log.balance": "balance +500 FXRP · total 2.244s ✓",

  "feat.eyebrow": "¿Por qué on-chain?",
  "feat.title.a": "Los rieles bancarios no fueron ",
  "feat.title.b": "hechos para esto.",
  "feat.f1.title": "Segundos, no días",
  "feat.f1.body": "El receptor ve los fondos al instante en su wallet, con confirmación on-chain.",
  "feat.f2.title": "Trazable y verificable",
  "feat.f2.body": "Toda remesa vive en Flare Network. Auditable en el explorer con un click.",
  "feat.f3.title": "Cotización ARS en vivo",
  "feat.f3.body": "Precio XRP/ARS actualizado. El receptor sabe cuántos pesos representa su saldo.",

  "col.eyebrow": "Remesas colectivas",
  "col.title.a": "Cuando varios ",
  "col.title.contribute": "aportan",
  "col.title.b": ", uno recibe.",
  "col.body": "Creá un pool para un familiar, compartí el link por WhatsApp y sumá aportes de amigos y familia. Cada aporte se registra on-chain y el receptor cobra cuando se llega a la meta.",
  "col.cta": "Crear una colectiva",
  "col.demoTitle": "Cumpleaños de Mamá 🎂",
  "col.demoMeta": "Meta 1,000 FXRP · 6 aportes",

  "footer.chain": "Coston2 · Chain ID 114 · Non-custodial",

  "term.copied": "Copiado",
  "heroCard.label": "Calc_ahorro · Live",
  "heroCard.sub": "Cuánto llega al receptor",

  "app.back": "Volver",
  "app.tab.sender": "Emisor",
  "app.tab.receiver": "Receptor",
  "app.tab.pools": "Colectivas",
  "app.heading.sender": "Enviar dinero",
  "app.heading.receiver": "Recibir dinero",
  "app.heading.pools": "Remesas colectivas",
  "app.sub.sender": "Remesa directa a la wallet del receptor en Flare Network.",
  "app.sub.receiver": "Ves tu saldo, cotización y cada remesa que llegó a tu wallet.",
  "app.sub.pools": "Sumá aportes de varias personas hacia un mismo receptor.",
  "app.connect.title": "Conectá tu wallet para empezar",
  "app.connect.body.a": "Necesitamos tu wallet en la red ",
  "app.connect.body.network": "Flare Testnet Coston2",
  "app.connect.body.b": " (Chain ID 114) para enviar y recibir FXRP.",
  "app.connect.privacy": "No compartimos datos personales. Solo firmás transacciones desde tu wallet.",

  "wallet.exit": "Salir",
  "wallet.connecting": "Conectando…",
  "wallet.connect": "Conectar wallet",

  "err.404.title": "Página no encontrada",
  "err.404.body": "La página que buscás no existe o fue movida.",
  "err.404.cta": "Volver al inicio",
  "err.title": "No pudimos cargar esta página",
  "err.body": "Algo falló de nuestro lado. Probá refrescar o volver al inicio.",
  "err.retry": "Reintentar",
  "err.home": "Inicio",

  "lang.label": "Idioma",

  // Assets
  "asset.label": "Activo",
  "sender.assetLabel": "Activo a enviar",
  "sender.balances": "Tus saldos",
  "sender.amountIn": "Monto en {symbol}",
  "receiver.otherBalance": "También en tu wallet",
  "history.partial":
    "Mostrando historial parcial: uno de los activos no está disponible.",

  // SenderView
  "sender.title": "Enviar remesa",
  "sender.desc": "El receptor recibe FXRP en segundos, sin bancos.",
  "sender.balance": "Tu saldo",
  "sender.inPesos": "≈ En pesos",
  "sender.receiverLabel": "Wallet del receptor",
  "sender.amountLabel": "Monto en FXRP",
  "sender.useMax": "Usar máximo",
  "sender.insufficientBalance": "Saldo insuficiente",
  "sender.invalidAddress": "La dirección no tiene un formato válido.",
  "sender.approvalSent": "Aprobación enviada, esperando confirmación…",
  "sender.remittanceSent": "Remesa enviada, esperando confirmación en la red…",
  "sender.confirmed": "¡Remesa confirmada en Flare!",
  "sender.errorGeneric": "Ocurrió un error al enviar la remesa",
  "sender.receiptTitle": "Comprobante confirmado",
  "sender.receiptCopied": "Comprobante copiado",
  "sender.receiptCopyFail": "No pudimos copiar el comprobante",
  "sender.savingsTitle": "Cuánto ahorrás",
  "sender.savingsDesc": "Comparado con el banco tradicional y remesadoras digitales.",
  "sender.calculating": "Calculando…",
  "sender.sign1tx": "Firma 1 tx: sendRemittance()",
  "sender.sign2tx": "Firma 2 tx: approve() → sendRemittance()",

  // ReceiverView
  "receiver.balance": "Saldo disponible",
  "receiver.loading": "Cargando…",
  "receiver.withdrawBtn": "Solicitar retiro a pesos",
  "receiver.liveQuote": "Cotización en vivo",
  "receiver.liveQuoteDesc": "Actualizada cada 30 segundos desde el backend",
  "receiver.withdrawTitle": "Retiro a pesos argentinos",
  "receiver.withdrawDesc": "Muy pronto vas a poder convertir tus FXRP a ARS y recibirlos directamente en tu cuenta bancaria o billetera virtual.",
  "receiver.withdrawHow": "Cómo va a funcionar:",
  "receiver.withdrawStep1": "Indicás CBU/CVU o alias de la cuenta destino.",
  "receiver.withdrawStep2": "Confirmás el monto de FXRP a convertir.",
  "receiver.withdrawStep3": "Recibís los ARS en minutos, sin pasar por casas de cambio.",
  "receiver.withdrawSoon": "Próximamente: retiro directo a tu cuenta bancaria.",
  "receiver.withdrawOk": "Entendido",

  // PoolsView
  "pools.myPools": "Mis pools",
  "pools.myPoolsDesc": "Los pools que creaste con esta wallet.",
  "pools.noPoolsYet": "Todavía no creaste ningún pool.",
  "pools.connectToSee": "Conectá tu wallet para ver tus pools.",
  "pools.activePools": "Pools activos",
  "pools.activePoolsDesc": "Últimos pools creados en Remesa Directa.",
  "pools.noPoolsGlobal": "No hay pools todavía. ¡Creá el primero!",
  "pools.noDescription": "Pool sin descripción",
  "pools.closed": "cerrado",
  "pools.loadError": "No pudimos cargar los pools. Verificá que el backend esté disponible.",

  // CreatePoolForm
  "create.creatingPool": "Creando pool, esperando confirmación…",
  "create.poolCreated": "¡Pool creado!",
  "create.poolCreatedTitle": "Pool creado",
  "create.shareDesc": "Compartí este link. Cada aporte llega directo al receptor, no queda retenido en ningún lado.",
  "create.copyLink": "Copiar link",
  "create.copied": "Copiado",
  "create.shareWa": "Compartir por WhatsApp",
  "create.viewPool": "Ver el pool",
  "create.createAnother": "Crear otro pool",
  "create.title": "Nueva remesa colectiva",
  "create.desc": "Varios aportan, un solo receptor. Cada contribución se transfiere directo al receptor.",
  "create.receiverLabel": "Wallet del receptor",
  "create.goalLabel": "Meta en FXRP",
  "create.atCurrentRate": "al cambio actual",
  "create.reasonLabel": "Motivo",
  "create.reasonPlaceholder": "Ej: Operación de mamá, cuota de estudios…",
  "create.submitBtn": "Crear pool",
  "create.connectToCreate": "Conectá tu wallet para crear el pool",
  "create.invalidAddress": "La dirección no tiene un formato válido.",
  "create.errorGeneric": "No se pudo crear el pool",
  "create.errorNoId": "No se pudo obtener el ID del pool creado",
  "create.linkCopied": "Link copiado",
  "create.linkCopyFail": "No pudimos copiar",
  "create.waMsg": "Estamos juntando para: {desc}\nMeta: {goal} FXRP{ars}\nAportá acá: {url}",

  // ContributePoolForm
  "contrib.nonCustodial": "El contrato no custodia fondos. Cada aporte transfiere FXRP al receptor.",
  "contrib.approvalSent": "Aprobación enviada…",
  "contrib.contributionSent": "Aporte enviado, esperando confirmación…",
  "contrib.confirmed": "¡Aporte confirmado!",
  "contrib.errorGeneric": "No se pudo aportar",
  "contrib.connectWallet": "Conectá_wallet_para_aportar",

  // SentHistory
  "history.sent": "Remesas enviadas",
  "history.sentDesc": "Historial desde tu wallet",
  "history.received": "Remesas recibidas",
  "history.receivedDesc": "Todo lo que llegó a tu wallet",
  "history.loadError": "No pudimos cargar el historial. Verificá que el backend esté disponible.",
  "history.noMovements": "Todavía no hay movimientos.",
  "history.to": "Para",
  "history.from": "De",
  "history.viewTx": "Ver tx",

  // SavingsWidget
  "savings.enterAmount": "Ingresá un monto para ver cuánto te ahorrás vs bancos y remesadoras.",
  "savings.calcError": "No pudimos calcular el ahorro ahora. Reintentá en unos segundos.",
  "savings.vsBank": "Ahorrás vs banco",
  "savings.lessFee": "menos comisión",
  "savings.bank": "Banco tradicional",
  "savings.mto": "Remesadora digital",
  "savings.rd": "Remesa Directa",
  "savings.fee": "Comisión",
  "savings.totalSent": "Total enviado",
  "savings.source": "Fuente",

  // ReceiveAddressCard
  "receive.addressCopied": "Dirección copiada",
  "receive.copyFail": "No pudimos copiar",
  "receive.title": "Tu wallet para recibir",
  "receive.desc": "Mostrale este QR al emisor o compartí tu dirección.",
  "receive.address": "Dirección",
  "receive.copyBtn": "Copiar dirección",
  "receive.copiedBtn": "Copiado",

  // QrScanButton
  "qr.scanBtn": "Escanear QR",
  "qr.dialogTitle": "Escanear wallet del receptor",
  "qr.dialogDesc": "Apuntá la cámara al código QR de la wallet.",
  "qr.cancel": "Cancelar",

  // Pool detail page
  "pool.collective": "Remesa colectiva",
  "pool.closed": "cerrada",
  "pool.noDescription": "Sin descripción",
  "pool.createdAt": "Creado",
  "pool.copyLink": "Copiar link",
  "pool.copied": "Copiado",
  "pool.share": "Compartir",
  "pool.recentContributions": "Aportes recientes",
  "pool.recentContributionsDesc": "Se actualiza automáticamente cada 10 segundos.",
  "pool.noContributions": "Todavía no hay aportes. ¡Sé el primero en sumarte!",
  "pool.joinTitle": "Sumate al pool",
  "pool.joinDesc": "Cada aporte se transfiere directo al receptor en Flare Network.",
  "pool.poolClosed": "Este pool está cerrado y ya no acepta aportes.",
  "pool.linkCopied": "Link copiado",
  "pool.linkCopyFail": "No pudimos copiar",
  "pool.metaTitle": "Remesa colectiva #{id} · Remesa Directa",
  "pool.metaDesc": "Sumate a esta remesa colectiva en Remesa Directa. Aportá con FXRP y el receptor lo recibe directo en su wallet.",
  "pool.ogTitle": "Remesa colectiva · Remesa Directa",
  "pool.ogDesc": "Aportá con FXRP a esta remesa colectiva. Cada aporte llega directo al receptor.",
  "pool.waMsg": "Estamos juntando para: {desc}\nMeta: {goal}\nAportá acá: {url}",

  // Root meta
  "meta.title": "Remesa Directa — Remesas cripto sin comisiones bancarias",
  "meta.description": "Enviá remesas desde el exterior a Argentina en segundos con FXRP en Flare Network. Sin bancos, sin comisiones abusivas.",
  "meta.ogTitle": "Remesa Directa — Remesas cripto directas a Argentina",
  "meta.ogDesc": "FXRP sobre Flare Network: remesas en segundos, sin intermediarios bancarios.",
};

const dicts: Record<Lang, Dict> = { en, es };

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof typeof en | string) => string;
};

const I18nContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "rd.lang";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY) as Lang | null;
      if (stored === "en" || stored === "es") setLangState(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
      document.documentElement.lang = l;
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = lang;
    } catch {
      /* ignore */
    }
  }, [lang]);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (key) => dicts[lang][key as string] ?? dicts.en[key as string] ?? String(key),
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    // Safe fallback (SSR / outside provider): English, no-op setter.
    return {
      lang: "en" as Lang,
      setLang: () => {},
      t: (key: string) => dicts.en[key] ?? key,
    };
  }
  return ctx;
}
