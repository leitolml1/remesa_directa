const hre = require("hardhat");

// Feed ID de USDT/USD en FTSOv2: categoria 01 (crypto) + "USDT/USD" en hex + padding a 21 bytes.
// Calculado siguiendo el mismo metodo oficial que usa Flare (ver dev.flare.network/ftso/feeds).
const USDT_USD_FEED_ID = "0x01555344542f555344000000000000000000000000";

async function main() {
  const usdtAddress = process.env.USDT_ADDRESS_COSTON2;
  if (!usdtAddress) {
    throw new Error(
      "Falta USDT_ADDRESS_COSTON2 en .env. Conseguila del faucet: https://faucet.flare.network/coston2"
    );
  }

  console.log("Deployando MultiAssetRemittanceRouter para USDT:", usdtAddress);

  const Router = await hre.ethers.getContractFactory("MultiAssetRemittanceRouter");
  const router = await Router.deploy(usdtAddress, "USDT", USDT_USD_FEED_ID);
  await router.waitForDeployment();

  const address = await router.getAddress();
  const deployTx = router.deploymentTransaction();
  const receipt = deployTx ? await deployTx.wait() : null;

  console.log("Router de USDT deployado en:", address);
  console.log("Bloque de deploy:", receipt ? receipt.blockNumber : "desconocido");
  console.log("Verificar en explorer: https://coston2-explorer.flare.network/address/" + address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});