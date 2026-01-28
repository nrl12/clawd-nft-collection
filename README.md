# CLAWD NFT Collection

<p align="center">
  <img src="assets/wHHKBSi3_400x400-9fd69c2d-dc53-4cb3-91a6-fc6d9ecd1032.png" alt="CLAWD Robot" width="200"/>
</p>

**CLAWD** is a collection of 1,000 unique on-chain SVG NFT robots. Each CLAWD is algorithmically generated with unique traits, and the artwork is stored entirely on the blockchain - no external hosting required!

## Features

- **100% On-Chain**: All artwork and metadata is generated and stored on the blockchain
- **Unique Traits**: Each CLAWD has randomized traits including:
  - Body Color (6 variations)
  - Eye Color (6 variations)
  - Background (6 variations)
  - Antenna Style (4 variations)
  - Arm Style (4 variations)
  - Accessories (5 variations)
  - Glow Effect (rare)
- **Gas Optimized**: Efficient SVG generation
- **ERC721 Compliant**: Works with all major marketplaces

## Contract Details

| Property | Value |
|----------|-------|
| Name | CLAWD |
| Symbol | CLAWD |
| Max Supply | 1,000 |
| Mint Price | 0.001 ETH |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd clawd-nft-collection

# Install dependencies
npm install
```

### Configuration

1. Copy the environment file:
```bash
cp .env.example .env
```

2. Add your configuration:
```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
ETHERSCAN_API_KEY=your_api_key
```

## Usage

### Preview SVG Art

Generate a preview of any CLAWD locally:

```bash
# Preview token #1
node scripts/preview.js 1

# Preview token #42
node scripts/preview.js 42
```

This saves an SVG file to the `preview/` folder.

### Compile Contracts

```bash
npm run compile
```

### Run Tests

```bash
npm test
```

### Deploy

**To Sepolia testnet:**
```bash
npm run deploy:sepolia
```

**To Base Sepolia:**
```bash
npm run deploy:base-sepolia
```

**To Base mainnet:**
```bash
npm run deploy:base
```

### Verify Contract

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

## Using Foundry

If you prefer Foundry:

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Build
forge build

# Test
forge test

# Deploy
forge script script/Deploy.s.sol:DeployScript --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast
```

## Contract Functions

### Minting

```solidity
// Mint a single CLAWD (0.001 ETH)
function mint() external payable returns (uint256)

// Mint multiple CLAWDs
function mintBatch(uint256 quantity) external payable returns (uint256[] memory)
```

### Viewing

```solidity
// Get full token metadata (JSON + SVG encoded)
function tokenURI(uint256 tokenId) external view returns (string memory)

// Get raw SVG for a minted token
function getSVG(uint256 tokenId) external view returns (string memory)

// Preview SVG for any token ID (even unminted)
function previewSVG(uint256 tokenId) external pure returns (string memory)

// Get trait values for a token
function getTraits(uint256 tokenId) external pure returns (
    string memory bodyColor,
    string memory eyeColor,
    string memory background,
    string memory antennaStyle,
    string memory armStyle,
    string memory accessory,
    bool hasGlow
)
```

## Architecture

```
clawd-nft-collection/
├── src/
│   ├── CLAWD.sol              # Main NFT contract
│   └── libraries/
│       ├── Base64.sol         # Base64 encoding
│       ├── SVGRenderer.sol    # SVG generation
│       └── Strings.sol        # String utilities
├── script/
│   └── Deploy.s.sol           # Foundry deploy script
├── scripts/
│   ├── deploy.js              # Hardhat deploy script
│   └── preview.js             # Local SVG preview
├── test/
│   └── CLAWD.t.sol           # Contract tests
├── foundry.toml               # Foundry config
├── hardhat.config.js          # Hardhat config
└── package.json
```

## Trait Rarity

All traits are deterministically generated based on the token ID using keccak256 hashing. The probability distribution is uniform across trait categories.

| Trait | Variations | Each ~% |
|-------|------------|---------|
| Body Color | 6 | 16.67% |
| Eye Color | 6 | 16.67% |
| Background | 6 | 16.67% |
| Antenna | 4 | 25% |
| Arm Style | 4 | 25% |
| Accessory | 5 | 20% |
| Has Glow | 2 | 33% (rare) |

## License

MIT

## Credits

Robot design inspired by retro-futuristic aesthetics. Built with Solidity, Hardhat, and Foundry.

---

**Happy minting! 🤖**
