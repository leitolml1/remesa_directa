const hre = require("hardhat");

async function main() {
  const fxrpAddress = process.env.FXRP_ADDRESS_COSTON2;
  if (!fxrpAddress) {
    throw new Error(
      "Falta FXRP_ADDRESS_COSTON2 en .env. Conseguila del faucet: https://faucet.flare.network/coston2"
    );
  }

  console.log("Deployando RemittanceRouter con FXRP:", fxrpAddress);

  const RemittanceRouter = await hre.ethers.getContractFactory("RemittanceRouter");
  const router = await RemittanceRouter.deploy(fxrpAddress);
  await router.waitForDeployment();

  const address = await router.getAddress();
  console.log("RemittanceRouter deployado en:", address);
  console.log("Verificar en explorer: https://coston2-explorer.flare.network/address/" + address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
