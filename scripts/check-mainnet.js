const hre = require("hardhat");

async function main() {
  const CONTRACT_ADDRESS = "0x44c02B70110Aff06375c0661cc0cA6421dAeF610";
  
  console.log("Checking CLAWD on Base Mainnet...\n");
  console.log("Contract:", CONTRACT_ADDRESS);
  
  // Check if contract has code
  const code = await hre.ethers.provider.getCode(CONTRACT_ADDRESS);
  console.log("Contract code length:", code.length, "bytes");
  
  if (code === "0x") {
    console.log("❌ No contract found at this address!");
    return;
  }
  
  console.log("✅ Contract exists!\n");
  
  // Try to interact
  const CLAWD = await hre.ethers.getContractFactory("CLAWD");
  const clawd = CLAWD.attach(CONTRACT_ADDRESS);
  
  try {
    const name = await clawd.name();
    const symbol = await clawd.symbol();
    const maxSupply = await clawd.MAX_SUPPLY();
    const mintPrice = await clawd.MINT_PRICE();
    const totalSupply = await clawd.totalSupply();
    const owner = await clawd.owner();
    
    console.log("========================================");
    console.log("CLAWD Contract Info:");
    console.log("========================================");
    console.log("Name:", name);
    console.log("Symbol:", symbol);
    console.log("Max Supply:", maxSupply.toString());
    console.log("Mint Price:", hre.ethers.formatEther(mintPrice), "ETH");
    console.log("Total Minted:", totalSupply.toString());
    console.log("Owner:", owner);
    console.log("========================================");
    
    console.log("\n🎉 CLAWD is live on Base Mainnet!");
    console.log("\nView on Basescan:");
    console.log(`https://basescan.org/address/${CONTRACT_ADDRESS}`);
    console.log("\nMint page (once minted):");
    console.log(`https://opensea.io/assets/base/${CONTRACT_ADDRESS}/1`);
    
  } catch(e) {
    console.log("Error:", e.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
