/**
 * Preview CLAWD SVG art locally
 * Run: node scripts/preview.js [tokenId]
 */

const fs = require("fs");
const path = require("path");

// Token ID to preview (default: 1)
const tokenId = process.argv[2] ? parseInt(process.argv[2]) : 1;

// Simulated trait generation (mirrors Solidity logic)
function getTraits(tokenId) {
  // Simple hash simulation for demo purposes
  const hash = (str) => {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  };

  return {
    bodyColor: hash(`${tokenId}body`) % 6,
    eyeColor: hash(`${tokenId}eyes`) % 6,
    antennaStyle: hash(`${tokenId}antenna`) % 4,
    armStyle: hash(`${tokenId}arms`) % 4,
    background: hash(`${tokenId}bg`) % 6,
    accessory: hash(`${tokenId}acc`) % 5,
    hasGlow: hash(`${tokenId}glow`) % 3 === 0,
  };
}

const bodyColors = [
  "#C44536",
  "#D65A31",
  "#B23A48",
  "#E85D04",
  "#9B2335",
  "#DC6B4A",
];
const eyeColors = [
  "#00FFFF",
  "#4FC3F7",
  "#00FF88",
  "#BA68C8",
  "#FFD700",
  "#FF4444",
];
const bgColors = [
  "#1A1B3C",
  "#0D1B2A",
  "#2D1B4E",
  "#1B3A4B",
  "#0F2027",
  "#1C1C1C",
];

const bodyColorNames = [
  "Classic Red",
  "Orange-Red",
  "Deep Red",
  "Bright Orange",
  "Crimson",
  "Coral",
];
const eyeColorNames = [
  "Cyan",
  "Sky Blue",
  "Neon Green",
  "Purple",
  "Gold",
  "Red",
];
const bgNames = [
  "Dark Navy",
  "Deep Space",
  "Purple Night",
  "Ocean Depth",
  "Dark Teal",
  "Charcoal",
];
const antennaNames = ["Dual Orbs", "Single Tower", "Triple Array", "Curved Rings"];
const armNames = [
  "Claw & Propeller",
  "Grabber & Propeller",
  "Claw & Laser",
  "Grabber & Laser",
];
const accessoryNames = ["None", "Crown", "Halo", "Visor", "Energy Sparks"];

function generateSVG(tokenId) {
  const traits = getTraits(tokenId);
  const bodyColor = bodyColors[traits.bodyColor];
  const eyeColor = eyeColors[traits.eyeColor];
  const bgColor = bgColors[traits.background];

  // Generate antenna based on style
  let antenna = "";
  switch (traits.antennaStyle) {
    case 0:
      antenna = `
        <line x1="180" y1="100" x2="165" y2="60" stroke="#888" stroke-width="3"/>
        <line x1="220" y1="100" x2="235" y2="60" stroke="#888" stroke-width="3"/>
        <circle cx="165" cy="55" r="8" fill="${eyeColor}" filter="url(#glow)"/>
        <circle cx="235" cy="55" r="8" fill="#4FC3F7" filter="url(#glow)"/>
      `;
      break;
    case 1:
      antenna = `
        <line x1="200" y1="100" x2="200" y2="45" stroke="#888" stroke-width="4"/>
        <circle cx="200" cy="40" r="10" fill="${eyeColor}" filter="url(#glow)"/>
        <circle cx="200" cy="40" r="5" fill="white" opacity="0.6"/>
      `;
      break;
    case 2:
      antenna = `
        <line x1="175" y1="100" x2="160" y2="55" stroke="#888" stroke-width="2"/>
        <line x1="200" y1="100" x2="200" y2="50" stroke="#888" stroke-width="2"/>
        <line x1="225" y1="100" x2="240" y2="55" stroke="#888" stroke-width="2"/>
        <circle cx="160" cy="50" r="6" fill="${eyeColor}" filter="url(#glow)"/>
        <circle cx="200" cy="45" r="6" fill="${eyeColor}" filter="url(#glow)"/>
        <circle cx="240" cy="50" r="6" fill="${eyeColor}" filter="url(#glow)"/>
      `;
      break;
    default:
      antenna = `
        <path d="M 180 100 Q 150 80 160 50" stroke="#888" stroke-width="3" fill="none"/>
        <path d="M 220 100 Q 250 80 240 50" stroke="#888" stroke-width="3" fill="none"/>
        <circle cx="160" cy="50" r="7" fill="${eyeColor}" filter="url(#glow)"/>
        <circle cx="240" cy="50" r="7" fill="${eyeColor}" filter="url(#glow)"/>
        <circle cx="165" cy="75" r="3" fill="#888"/>
        <circle cx="235" cy="75" r="3" fill="#888"/>
      `;
  }

  // Generate arms based on style
  let leftArm =
    traits.armStyle === 0 || traits.armStyle === 2
      ? `
      <rect x="70" y="195" width="60" height="25" rx="5" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
      <circle cx="95" cy="207" r="6" fill="#4A4A5A"/>
      <polygon points="50,190 70,200 70,215 50,225 40,215 45,207 40,200" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
      <line x1="45" y1="200" x2="55" y2="207" stroke="#2D2D2D" stroke-width="2"/>
      <line x1="45" y1="215" x2="55" y2="207" stroke="#2D2D2D" stroke-width="2"/>
    `
      : `
      <rect x="70" y="195" width="60" height="25" rx="5" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
      <circle cx="95" cy="207" r="6" fill="#4A4A5A"/>
      <rect x="45" y="195" width="25" height="10" fill="#4A4A5A"/>
      <rect x="45" y="210" width="25" height="10" fill="#4A4A5A"/>
    `;

  let rightArm =
    traits.armStyle === 1 || traits.armStyle === 3
      ? `
      <rect x="270" y="195" width="60" height="25" rx="5" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
      <circle cx="305" cy="207" r="6" fill="#4A4A5A"/>
      <ellipse cx="355" cy="200" rx="25" ry="6" fill="#8B3E2F" transform="rotate(-30 355 200)"/>
      <ellipse cx="355" cy="215" rx="25" ry="6" fill="#8B3E2F" transform="rotate(30 355 215)"/>
      <circle cx="355" cy="207" r="5" fill="#4A4A5A"/>
    `
      : `
      <rect x="270" y="195" width="60" height="25" rx="5" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
      <circle cx="305" cy="207" r="6" fill="#4A4A5A"/>
      <rect x="330" y="200" width="35" height="15" rx="3" fill="#4A4A5A"/>
      <circle cx="370" cy="207" r="4" fill="#FF4444"/>
    `;

  // Generate accessory
  let accessory = "";
  switch (traits.accessory) {
    case 1:
      accessory = `
        <polygon points="165,95 175,75 185,90 200,70 215,90 225,75 235,95" fill="#FFD700" stroke="#B8860B" stroke-width="2"/>
        <circle cx="175" cy="80" r="3" fill="#FF0000"/>
        <circle cx="200" cy="72" r="4" fill="#00FF00"/>
        <circle cx="225" cy="80" r="3" fill="#0000FF"/>
      `;
      break;
    case 2:
      accessory = `<ellipse cx="200" cy="85" rx="45" ry="10" fill="none" stroke="#FFD700" stroke-width="4" opacity="0.8"/>`;
      break;
    case 3:
      accessory = `<rect x="165" y="118" width="70" height="20" rx="5" fill="#000" fill-opacity="0.6" stroke="#444" stroke-width="2"/>`;
      break;
    case 4:
      accessory = `
        <polygon points="155,145 145,160 155,155 150,175 165,155 155,160" fill="#00FFFF" opacity="0.8"/>
        <polygon points="245,145 255,160 245,155 250,175 235,155 245,160" fill="#00FFFF" opacity="0.8"/>
      `;
      break;
  }

  const glowFilter = traits.hasGlow
    ? `<filter id="glow"><feGaussianBlur stdDeviation="3" result="coloredBlur"/>
       <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs>
      <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="white"/>
        <stop offset="50%" stop-color="${eyeColor}"/>
        <stop offset="100%" stop-color="${eyeColor}" stop-opacity="0.5"/>
      </radialGradient>
      <linearGradient id="bodyShade" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="white" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="black" stop-opacity="0.3"/>
      </linearGradient>
      ${glowFilter}
    </defs>
    
    <!-- Background -->
    <rect width="400" height="400" fill="${bgColor}"/>
    
    <!-- Body -->
    <ellipse cx="200" cy="230" rx="70" ry="85" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
    <ellipse cx="200" cy="200" rx="50" ry="12" fill="none" stroke="#D4856A" stroke-width="3" opacity="0.7"/>
    <ellipse cx="200" cy="230" rx="55" ry="15" fill="none" stroke="#D4856A" stroke-width="3" opacity="0.7"/>
    <ellipse cx="200" cy="260" rx="45" ry="10" fill="none" stroke="#D4856A" stroke-width="3" opacity="0.7"/>
    <circle cx="200" cy="230" r="30" fill="none" stroke="#8B3E2F" stroke-width="4"/>
    <circle cx="200" cy="230" r="20" fill="none" stroke="#8B3E2F" stroke-width="3"/>
    <circle cx="200" cy="230" r="12" fill="#4A4A5A"/>
    <rect x="197" y="215" width="6" height="30" fill="#4A4A5A"/>
    <rect x="185" y="227" width="30" height="6" fill="#4A4A5A"/>
    <polygon points="200,275 207,285 200,295 193,285" fill="#00CED1" opacity="0.8"/>
    
    <!-- Head -->
    <rect x="160" y="100" width="80" height="55" rx="10" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
    <circle cx="180" cy="127" r="12" fill="url(#eyeGlow)" ${traits.hasGlow ? 'filter="url(#glow)"' : ""}/>
    <circle cx="220" cy="127" r="12" fill="url(#eyeGlow)" ${traits.hasGlow ? 'filter="url(#glow)"' : ""}/>
    <circle cx="180" cy="127" r="6" fill="${eyeColor}"/>
    <circle cx="220" cy="127" r="6" fill="${eyeColor}"/>
    <circle cx="183" cy="124" r="2" fill="white" opacity="0.8"/>
    <circle cx="223" cy="124" r="2" fill="white" opacity="0.8"/>
    
    <!-- Antennae -->
    ${antenna}
    
    <!-- Arms -->
    ${leftArm}
    ${rightArm}
    <line x1="130" y1="255" x2="150" y2="280" stroke="#AAA" stroke-width="2"/>
    <line x1="140" y1="260" x2="160" y2="290" stroke="#AAA" stroke-width="2"/>
    <line x1="150" y1="265" x2="165" y2="295" stroke="#AAA" stroke-width="2"/>
    <line x1="270" y1="255" x2="250" y2="280" stroke="#AAA" stroke-width="2"/>
    <line x1="260" y1="260" x2="240" y2="290" stroke="#AAA" stroke-width="2"/>
    <line x1="250" y1="265" x2="235" y2="295" stroke="#AAA" stroke-width="2"/>
    
    <!-- Legs -->
    <rect x="175" y="310" width="20" height="25" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
    <rect x="205" y="310" width="20" height="25" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
    <polygon points="160,365 185,335 210,365" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
    <polygon points="190,365 215,335 240,365" fill="${bodyColor}" stroke="#2D2D2D" stroke-width="2"/>
    
    <!-- Accessory -->
    ${accessory}
  </svg>`;
}

// Generate and save
const svg = generateSVG(tokenId);
const traits = getTraits(tokenId);

console.log("\n🤖 CLAWD #" + tokenId + " Preview\n");
console.log("========================================");
console.log("Traits:");
console.log("========================================");
console.log("Body Color:", bodyColorNames[traits.bodyColor]);
console.log("Eye Color:", eyeColorNames[traits.eyeColor]);
console.log("Background:", bgNames[traits.background]);
console.log("Antenna Style:", antennaNames[traits.antennaStyle]);
console.log("Arm Style:", armNames[traits.armStyle]);
console.log("Accessory:", accessoryNames[traits.accessory]);
console.log("Has Glow:", traits.hasGlow ? "Yes" : "No");
console.log("========================================\n");

// Save to file
const outputPath = path.join(__dirname, "..", "preview", `clawd_${tokenId}.svg`);
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, svg);

console.log("✅ SVG saved to:", outputPath);
console.log("\nOpen the file in a browser to view your CLAWD!");
