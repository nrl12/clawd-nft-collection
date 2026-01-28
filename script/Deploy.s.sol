// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../src/CLAWD.sol";

/// @title Deploy Script for CLAWD NFT
/// @notice Foundry deployment script
contract DeployScript {
    function run() external returns (CLAWD) {
        // In Foundry, you would use vm.startBroadcast() here
        // For now, this serves as a deployment template
        
        CLAWD clawd = new CLAWD();
        
        return clawd;
    }
}

/*
 * ========================================
 * DEPLOYMENT INSTRUCTIONS
 * ========================================
 * 
 * Using Foundry:
 * --------------
 * 1. Install Foundry: curl -L https://foundry.paradigm.xyz | bash
 * 2. Run foundryup
 * 3. Deploy to testnet:
 *    forge script script/Deploy.s.sol:DeployScript --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast
 * 
 * Using Hardhat:
 * --------------
 * See the hardhat.config.js and deploy script in scripts/deploy.js
 * 
 * Verification:
 * -------------
 * forge verify-contract $CONTRACT_ADDRESS src/CLAWD.sol:CLAWD --chain sepolia
 */
