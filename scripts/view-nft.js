const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const CONTRACT_ADDRESS = "0x44c02B70110Aff06375c0661cc0cA6421dAeF610";
  const TOKEN_ID = 1;
  
  console.log("Fetching CLAWD #" + TOKEN_ID + "...\n");
  
  const CLAWD = await hre.ethers.getContractFactory("CLAWD");
  const clawd = CLAWD.attach(CONTRACT_ADDRESS);
  
  // Get owner
  const owner = await clawd.ownerOf(TOKEN_ID);
  console.log("Owner:", owner);
  
  // Get traits
  console.log("\n========================================");
  console.log("CLAWD #" + TOKEN_ID + " Traits:");
  console.log("========================================");
  
  const traits = await clawd.getTraits(TOKEN_ID);
  console.log("Body Color:", traits[0]);
  console.log("Eye Color:", traits[1]);
  console.log("Background:", traits[2]);
  console.log("Antenna Style:", traits[3]);
  console.log("Arm Style:", traits[4]);
  console.log("Accessory:", traits[5]);
  console.log("Has Glow:", traits[6]);
  
  // Get SVG
  console.log("\nFetching on-chain SVG...");
  const svg = await clawd.getSVG(TOKEN_ID);
  
  // Save SVG to file
  const outputPath = path.join(__dirname, "..", "preview", `clawd_onchain_${TOKEN_ID}.svg`);
  fs.writeFileSync(outputPath, svg);
  console.log("✅ SVG saved to:", outputPath);
  
  // Get full tokenURI
  console.log("\nFetching full tokenURI (metadata)...");
  const tokenURI = await clawd.tokenURI(TOKEN_ID);
  console.log("TokenURI length:", tokenURI.length, "chars");
  
  // Decode and show metadata
  const base64Data = tokenURI.replace("data:application/json;base64,", "");
  const jsonString = Buffer.from(base64Data, "base64").toString("utf8");
  const metadata = JSON.parse(jsonString);
  
  console.log("\n========================================");
  console.log("NFT Metadata:");
  console.log("========================================");
  console.log("Name:", metadata.name);
  console.log("Description:", metadata.description.slice(0, 80) + "...");
  console.log("Attributes:", metadata.attributes.length, "traits");
  
  console.log("\n🎉 Your CLAWD #" + TOKEN_ID + " is ready!");
  console.log("\n========================================");
  console.log("View your NFT:");
  console.log("========================================");
  console.log("OpenSea Testnet:", `https://testnets.opensea.io/assets/base-sepolia/${CONTRACT_ADDRESS}/${TOKEN_ID}`);
  console.log("Basescan:", `https://sepolia.basescan.org/token/${CONTRACT_ADDRESS}?a=${TOKEN_ID}`);
  console.log("Local SVG:", outputPath);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
