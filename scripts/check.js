const hre = require("hardhat");

async function main() {
  const CONTRACT_ADDRESS = "0x44c02B70110Aff06375c0661cc0cA6421dAeF610";
  
  console.log("Checking contract at:", CONTRACT_ADDRESS);
  
  // Check if contract has code
  const code = await hre.ethers.provider.getCode(CONTRACT_ADDRESS);
  console.log("Contract code length:", code.length, "bytes");
  
  if (code === "0x") {
    console.log("❌ No contract code found at this address!");
    return;
  }
  
  console.log("✅ Contract code exists\n");
  
  // Try to interact
  const CLAWD = await hre.ethers.getContractFactory("CLAWD");
  const clawd = CLAWD.attach(CONTRACT_ADDRESS);
  
  try {
    const name = await clawd.name();
    console.log("Name:", name);
  } catch(e) {
    console.log("Error reading name:", e.message.slice(0, 100));
  }
  
  try {
    const totalSupply = await clawd.totalSupply();
    console.log("Total Supply:", totalSupply.toString());
  } catch(e) {
    console.log("Error reading totalSupply:", e.message.slice(0, 100));
  }
  
  try {
    const owner = await clawd.owner();
    console.log("Owner:", owner);
  } catch(e) {
    console.log("Error reading owner:", e.message.slice(0, 100));
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
