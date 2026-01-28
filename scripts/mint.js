const hre = require("hardhat");

async function main() {
  // Same address works on both Sepolia and Mainnet (deployed from same wallet)
const CONTRACT_ADDRESS = "0x44c02B70110Aff06375c0661cc0cA6421dAeF610";
  
  console.log("Minting CLAWD NFT...\n");

  const [signer] = await hre.ethers.getSigners();
  console.log("Minting with account:", signer.address);

  const balance = await hre.ethers.provider.getBalance(signer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Get contract instance
  const CLAWD = await hre.ethers.getContractFactory("CLAWD");
  const clawd = CLAWD.attach(CONTRACT_ADDRESS);

  // Mint price is 0.001 ETH
  const mintPrice = hre.ethers.parseEther("0.001");
  
  console.log("Minting 1 CLAWD for", hre.ethers.formatEther(mintPrice), "ETH...");
  
  const tx = await clawd.mint({ value: mintPrice });
  console.log("Transaction hash:", tx.hash);
  
  const receipt = await tx.wait();
  console.log("Transaction confirmed in block:", receipt.blockNumber);

  // Get total supply
  const totalSupply = await clawd.totalSupply();
  console.log("\n✅ Mint successful!");
  console.log("Total supply now:", totalSupply.toString());
  
  // Get token ID (should be the total supply since it's sequential)
  const tokenId = totalSupply;
  console.log("Your token ID:", tokenId.toString());

  // Get traits
  console.log("\n========================================");
  console.log("CLAWD #" + tokenId + " Traits:");
  console.log("========================================");
  
  const traits = await clawd.getTraits(tokenId);
  console.log("Body:", traits[0]);
  console.log("Eyes:", traits[1]);
  console.log("Expression:", traits[2]);
  console.log("Background:", traits[3]);
  console.log("Antenna:", traits[4]);
  console.log("Arms:", traits[5]);
  console.log("Accessory:", traits[6]);
  console.log("Glow:", traits[7]);

  console.log("\n🎉 Congratulations! You now own CLAWD #" + tokenId);
  
  // Check network to show correct link
  const network = await hre.ethers.provider.getNetwork();
  if (network.chainId === 8453n) {
    console.log("\nView on OpenSea:");
    console.log(`https://opensea.io/assets/base/${CONTRACT_ADDRESS}/${tokenId}`);
    console.log("\nView on Basescan:");
    console.log(`https://basescan.org/token/${CONTRACT_ADDRESS}?a=${tokenId}`);
  } else {
    console.log("\nView on OpenSea Testnet:");
    console.log(`https://testnets.opensea.io/assets/base-sepolia/${CONTRACT_ADDRESS}/${tokenId}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
