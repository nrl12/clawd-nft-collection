const hre = require("hardhat");

async function main() {
  console.log("Deploying CLAWD NFT Collection...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy CLAWD
  const CLAWD = await hre.ethers.getContractFactory("CLAWD");
  const clawd = await CLAWD.deploy();

  await clawd.waitForDeployment();
  const address = await clawd.getAddress();

  console.log("✅ CLAWD deployed to:", address);
  console.log("\n========================================");
  console.log("Contract Details:");
  console.log("========================================");
  console.log("Name:", await clawd.name());
  console.log("Symbol:", await clawd.symbol());
  console.log("Max Supply:", (await clawd.MAX_SUPPLY()).toString());
  console.log("Mint Price:", hre.ethers.formatEther(await clawd.MINT_PRICE()), "ETH");
  console.log("Owner:", await clawd.owner());
  console.log("========================================\n");

  // Preview first token
  console.log("Previewing token #1 traits...");
  const traits = await clawd.getTraits(1);
  console.log("Body Color:", traits[0]);
  console.log("Eye Color:", traits[1]);
  console.log("Background:", traits[2]);
  console.log("Antenna Style:", traits[3]);
  console.log("Arm Style:", traits[4]);
  console.log("Accessory:", traits[5]);
  console.log("Has Glow:", traits[6]);

  console.log("\n🎉 Deployment complete!");
  console.log("\nNext steps:");
  console.log(`1. Verify contract: npx hardhat verify --network ${hre.network.name} ${address}`);
  console.log("2. Mint your first CLAWD!");

  return address;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
