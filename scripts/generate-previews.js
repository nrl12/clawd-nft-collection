const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Generating CLAWD previews...\n");

  // Compile if needed
  await hre.run("compile");

  const CLAWD = await hre.ethers.getContractFactory("CLAWD");
  
  // Deploy locally for preview
  const clawd = await CLAWD.deploy();
  await clawd.waitForDeployment();

  const previewDir = path.join(__dirname, "..", "preview");
  fs.mkdirSync(previewDir, { recursive: true });

  // Generate previews for tokens 1-10
  for (let i = 1; i <= 10; i++) {
    const svg = await clawd.previewSVG(i);
    const traits = await clawd.getTraits(i);

    const filePath = path.join(previewDir, `clawd_v2_${i}.svg`);
    fs.writeFileSync(filePath, svg);

    console.log(`CLAWD #${i}:`);
    console.log(`  Body: ${traits[0]}, Eyes: ${traits[1]}, Expression: ${traits[2]}`);
    console.log(`  Background: ${traits[3]}, Antenna: ${traits[4]}, Arms: ${traits[5]}`);
    console.log(`  Accessory: ${traits[6]}, Glow: ${traits[7]}`);
    console.log(`  Saved: ${filePath}\n`);
  }

  console.log("✅ Generated 10 preview SVGs in /preview folder");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
