const hre = require("hardhat");

async function main() {
  const CONTRACT_ADDRESS = "0x44c02B70110Aff06375c0661cc0cA6421dAeF610";
  
  const provider = new hre.ethers.JsonRpcProvider("https://mainnet.base.org");
  const CLAWD = await hre.ethers.getContractFactory("CLAWD");
  const clawd = CLAWD.attach(CONTRACT_ADDRESS).connect(provider);
  
  const tokenURI = await clawd.tokenURI(1);
  
  // Decode base64
  const base64Data = tokenURI.replace("data:application/json;base64,", "");
  const jsonString = Buffer.from(base64Data, "base64").toString("utf8");
  const metadata = JSON.parse(jsonString);
  
  console.log("=== Token #1 Metadata ===\n");
  console.log("Name:", metadata.name);
  console.log("Description:", metadata.description);
  console.log("\nAttributes:");
  console.log(JSON.stringify(metadata.attributes, null, 2));
}

main().catch(console.error);
