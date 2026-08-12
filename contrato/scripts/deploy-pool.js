const hre = require("hardhat");

async function main() {
  const fxrpAddress = process.env.FXRP_ADDRESS_COSTON2;
  if (!fxrpAddress) {
    throw new Error(
      "Falta FXRP_ADDRESS_COSTON2 en .env. Conseguila del faucet: https://faucet.flare.network/coston2"
    );
  }

  console.log("Deployando RemittancePool con FXRP:", fxrpAddress);

  const RemittancePool = await hre.ethers.getContractFactory("RemittancePool");
  const pool = await RemittancePool.deploy(fxrpAddress);
  await pool.waitForDeployment();

  const address = await pool.getAddress();
  const deployTx = pool.deploymentTransaction();
  const receipt = deployTx ? await deployTx.wait() : null;

  console.log("RemittancePool deployado en:", address);
  console.log("Bloque de deploy:", receipt ? receipt.blockNumber : "desconocido");
  console.log("Verificar en explorer: https://coston2-explorer.flare.network/address/" + address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});