// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../src/CLAWD.sol";

/// @title CLAWD Tests
/// @notice Basic test contract for CLAWD NFT
contract CLAWDTest {
    CLAWD public clawd;
    address public deployer;

    function setUp() public {
        deployer = address(this);
        clawd = new CLAWD();
    }

    function testName() public view {
        require(keccak256(bytes(clawd.name())) == keccak256(bytes("CLAWD")), "Name should be CLAWD");
    }

    function testSymbol() public view {
        require(keccak256(bytes(clawd.symbol())) == keccak256(bytes("CLAWD")), "Symbol should be CLAWD");
    }

    function testMaxSupply() public view {
        require(clawd.MAX_SUPPLY() == 1000, "Max supply should be 1000");
    }

    function testMintPrice() public view {
        require(clawd.MINT_PRICE() == 0.001 ether, "Mint price should be 0.001 ether");
    }

    function testPreviewSVG() public view {
        // Should not revert for any token ID
        string memory svg = clawd.previewSVG(1);
        require(bytes(svg).length > 0, "SVG should not be empty");
    }

    function testGetTraits() public view {
        (
            string memory bodyColor,
            string memory eyeColor,
            string memory background,
            string memory antennaStyle,
            string memory armStyle,
            string memory accessory,
            bool hasGlow
        ) = clawd.getTraits(1);
        
        require(bytes(bodyColor).length > 0, "Body color should not be empty");
        require(bytes(eyeColor).length > 0, "Eye color should not be empty");
        require(bytes(background).length > 0, "Background should not be empty");
        require(bytes(antennaStyle).length > 0, "Antenna style should not be empty");
        require(bytes(armStyle).length > 0, "Arm style should not be empty");
        require(bytes(accessory).length > 0, "Accessory should not be empty");
        // hasGlow is just a bool, any value is valid
    }

    function testSupportsInterface() public view {
        // ERC165
        require(clawd.supportsInterface(0x01ffc9a7), "Should support ERC165");
        // ERC721
        require(clawd.supportsInterface(0x80ac58cd), "Should support ERC721");
        // ERC721Metadata
        require(clawd.supportsInterface(0x5b5e139f), "Should support ERC721Metadata");
    }

    // Note: Minting tests require sending ETH, which would need Foundry's vm.deal()
    // or a proper test setup with ETH
}
