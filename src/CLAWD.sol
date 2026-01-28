// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./libraries/Base64.sol";
import "./libraries/SVGRenderer.sol";
import "./libraries/Strings.sol";

/// @title CLAWD NFT Collection
/// @notice On-chain SVG NFT collection featuring robot characters
/// @dev Implements ERC721 with fully on-chain metadata and artwork
contract CLAWD {
    using Strings for uint256;

    // ========== EVENTS ==========
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);

    // ========== ERRORS ==========
    error NotOwnerOrApproved();
    error InvalidRecipient();
    error TokenDoesNotExist();
    error AlreadyMinted();
    error MaxSupplyReached();
    error InsufficientPayment();
    error WithdrawFailed();
    error NotOwner();

    // ========== STATE ==========
    string public constant name = "CLAWD";
    string public constant symbol = "CLAWD";
    
    uint256 public constant MAX_SUPPLY = 1000;
    uint256 public constant MINT_PRICE = 0.001 ether;
    
    address public owner;
    uint256 public totalSupply;

    mapping(uint256 => address) private _ownerOf;
    mapping(address => uint256) private _balanceOf;
    mapping(uint256 => address) private _approvals;
    mapping(address => mapping(address => bool)) private _operatorApprovals;

    // ========== CONSTRUCTOR ==========
    constructor() {
        owner = msg.sender;
    }

    // ========== MODIFIERS ==========
    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    // ========== ERC721 VIEWS ==========
    function balanceOf(address account) external view returns (uint256) {
        return _balanceOf[account];
    }

    function ownerOf(uint256 tokenId) public view returns (address) {
        address tokenOwner = _ownerOf[tokenId];
        if (tokenOwner == address(0)) revert TokenDoesNotExist();
        return tokenOwner;
    }

    function getApproved(uint256 tokenId) public view returns (address) {
        if (_ownerOf[tokenId] == address(0)) revert TokenDoesNotExist();
        return _approvals[tokenId];
    }

    function isApprovedForAll(address account, address operator) public view returns (bool) {
        return _operatorApprovals[account][operator];
    }

    // ========== ERC721 ACTIONS ==========
    function approve(address to, uint256 tokenId) external {
        address tokenOwner = ownerOf(tokenId);
        if (msg.sender != tokenOwner && !isApprovedForAll(tokenOwner, msg.sender)) {
            revert NotOwnerOrApproved();
        }
        _approvals[tokenId] = to;
        emit Approval(tokenOwner, to, tokenId);
    }

    function setApprovalForAll(address operator, bool approved) external {
        _operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    function transferFrom(address from, address to, uint256 tokenId) public {
        if (to == address(0)) revert InvalidRecipient();
        
        address tokenOwner = ownerOf(tokenId);
        if (from != tokenOwner) revert NotOwnerOrApproved();
        
        if (msg.sender != from && 
            msg.sender != getApproved(tokenId) && 
            !isApprovedForAll(from, msg.sender)) {
            revert NotOwnerOrApproved();
        }

        _balanceOf[from]--;
        _balanceOf[to]++;
        _ownerOf[tokenId] = to;
        
        delete _approvals[tokenId];
        
        emit Transfer(from, to, tokenId);
    }

    function safeTransferFrom(address from, address to, uint256 tokenId) external {
        transferFrom(from, to, tokenId);
        _checkOnERC721Received(from, to, tokenId, "");
    }

    function safeTransferFrom(address from, address to, uint256 tokenId, bytes calldata data) external {
        transferFrom(from, to, tokenId);
        _checkOnERC721Received(from, to, tokenId, data);
    }

    // ========== MINTING ==========
    function mint() external payable returns (uint256) {
        if (totalSupply >= MAX_SUPPLY) revert MaxSupplyReached();
        if (msg.value < MINT_PRICE) revert InsufficientPayment();

        uint256 tokenId = totalSupply + 1;
        totalSupply++;

        _ownerOf[tokenId] = msg.sender;
        _balanceOf[msg.sender]++;

        emit Transfer(address(0), msg.sender, tokenId);

        return tokenId;
    }

    function mintBatch(uint256 quantity) external payable returns (uint256[] memory) {
        if (totalSupply + quantity > MAX_SUPPLY) revert MaxSupplyReached();
        if (msg.value < MINT_PRICE * quantity) revert InsufficientPayment();

        uint256[] memory tokenIds = new uint256[](quantity);

        for (uint256 i = 0; i < quantity; i++) {
            uint256 tokenId = totalSupply + 1;
            totalSupply++;

            _ownerOf[tokenId] = msg.sender;
            tokenIds[i] = tokenId;

            emit Transfer(address(0), msg.sender, tokenId);
        }

        _balanceOf[msg.sender] += quantity;

        return tokenIds;
    }

    // ========== METADATA ==========
    function tokenURI(uint256 tokenId) external view returns (string memory) {
        if (_ownerOf[tokenId] == address(0)) revert TokenDoesNotExist();

        SVGRenderer.ClawdTraits memory t = SVGRenderer.getTraits(tokenId);
        
        string memory svg = SVGRenderer.generateSVG(tokenId);
        string memory svgBase64 = Base64.encode(bytes(svg));

        string memory attrs = string(abi.encodePacked(
            '[{"trait_type":"Body","value":"', SVGRenderer.getBodyColorName(t.bodyColor), '"},',
            '{"trait_type":"Eyes","value":"', SVGRenderer.getEyeColorName(t.eyeColor), '"},',
            '{"trait_type":"Expression","value":"', SVGRenderer.getEyeStyleName(t.eyeStyle), '"},',
            '{"trait_type":"Background","value":"', SVGRenderer.getBackgroundName(t.background), '"},',
            '{"trait_type":"Antenna","value":"', SVGRenderer.getAntennaStyleName(t.antennaStyle), '"},',
            '{"trait_type":"Arms","value":"', SVGRenderer.getArmPoseName(t.armPose), '"},',
            '{"trait_type":"Accessory","value":"', SVGRenderer.getAccessoryName(t.accessory), '"},',
            '{"trait_type":"Glow","value":"', t.hasGlow ? "Yes" : "No", '"}]'
        ));

        string memory json = string(abi.encodePacked(
            '{"name":"CLAWD #', tokenId.toString(), '",',
            '"description":"CLAWD - 1000 unique on-chain robot NFTs with traits stored entirely on the blockchain.",',
            '"image":"data:image/svg+xml;base64,', svgBase64, '",',
            '"attributes":', attrs, '}'
        ));

        return string(abi.encodePacked("data:application/json;base64,", Base64.encode(bytes(json))));
    }

    /// @notice Get the raw SVG for a token
    function getSVG(uint256 tokenId) external view returns (string memory) {
        if (_ownerOf[tokenId] == address(0)) revert TokenDoesNotExist();
        return SVGRenderer.generateSVG(tokenId);
    }

    /// @notice Preview SVG for any token ID (even unminted)
    function previewSVG(uint256 tokenId) external pure returns (string memory) {
        return SVGRenderer.generateSVG(tokenId);
    }

    /// @notice Get traits for a token
    function getTraits(uint256 tokenId) external pure returns (
        string memory body,
        string memory eyes,
        string memory expression,
        string memory background,
        string memory antenna,
        string memory arms,
        string memory accessory,
        bool hasGlow
    ) {
        SVGRenderer.ClawdTraits memory t = SVGRenderer.getTraits(tokenId);
        return (
            SVGRenderer.getBodyColorName(t.bodyColor),
            SVGRenderer.getEyeColorName(t.eyeColor),
            SVGRenderer.getEyeStyleName(t.eyeStyle),
            SVGRenderer.getBackgroundName(t.background),
            SVGRenderer.getAntennaStyleName(t.antennaStyle),
            SVGRenderer.getArmPoseName(t.armPose),
            SVGRenderer.getAccessoryName(t.accessory),
            t.hasGlow
        );
    }

    // ========== OWNER FUNCTIONS ==========
    function withdraw() external onlyOwner {
        (bool success, ) = owner.call{value: address(this).balance}("");
        if (!success) revert WithdrawFailed();
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert InvalidRecipient();
        owner = newOwner;
    }

    // ========== ERC165 ==========
    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return
            interfaceId == 0x01ffc9a7 || // ERC165
            interfaceId == 0x80ac58cd || // ERC721
            interfaceId == 0x5b5e139f;   // ERC721Metadata
    }

    // ========== INTERNAL ==========
    function _checkOnERC721Received(address from, address to, uint256 tokenId, bytes memory data) private {
        if (to.code.length > 0) {
            try IERC721Receiver(to).onERC721Received(msg.sender, from, tokenId, data) returns (bytes4 retval) {
                if (retval != IERC721Receiver.onERC721Received.selector) {
                    revert InvalidRecipient();
                }
            } catch {
                revert InvalidRecipient();
            }
        }
    }
}

interface IERC721Receiver {
    function onERC721Received(
        address operator,
        address from,
        uint256 tokenId,
        bytes calldata data
    ) external returns (bytes4);
}
