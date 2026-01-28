// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Strings.sol";

/// @title SVGRenderer - Optimized for deployment
/// @notice Generates on-chain SVG art for CLAWD NFTs
library SVGRenderer {
    using Strings for uint256;

    struct ClawdTraits {
        uint8 bodyColor;      // 0-7
        uint8 eyeColor;       // 0-7
        uint8 eyeStyle;       // 0-4
        uint8 antennaStyle;   // 0-4
        uint8 armPose;        // 0-5
        uint8 background;     // 0-7
        uint8 accessory;      // 0-6
        bool hasGlow;
    }

    function getBodyColor(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "#C44536";
        if (i == 1) return "#D65A31";
        if (i == 2) return "#B23A48";
        if (i == 3) return "#E85D04";
        if (i == 4) return "#9B2335";
        if (i == 5) return "#DC6B4A";
        if (i == 6) return "#8B0000";
        return "#FF6347";
    }

    function getEyeColor(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "#00FFFF";
        if (i == 1) return "#4FC3F7";
        if (i == 2) return "#00FF88";
        if (i == 3) return "#BA68C8";
        if (i == 4) return "#FFD700";
        if (i == 5) return "#FF4444";
        if (i == 6) return "#FF69B4";
        return "#7FFF00";
    }

    function getBgColor(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "#1A1B3C";
        if (i == 1) return "#0D1B2A";
        if (i == 2) return "#2D1B4E";
        if (i == 3) return "#1B3A4B";
        if (i == 4) return "#0F2027";
        if (i == 5) return "#1C1C1C";
        if (i == 6) return "#2C003E";
        return "#0A1628";
    }

    function getTraits(uint256 tokenId) internal pure returns (ClawdTraits memory) {
        return ClawdTraits({
            bodyColor: uint8(uint256(keccak256(abi.encodePacked(tokenId, "b"))) % 8),
            eyeColor: uint8(uint256(keccak256(abi.encodePacked(tokenId, "e"))) % 8),
            eyeStyle: uint8(uint256(keccak256(abi.encodePacked(tokenId, "es"))) % 5),
            antennaStyle: uint8(uint256(keccak256(abi.encodePacked(tokenId, "a"))) % 5),
            armPose: uint8(uint256(keccak256(abi.encodePacked(tokenId, "ap"))) % 6),
            background: uint8(uint256(keccak256(abi.encodePacked(tokenId, "bg"))) % 8),
            accessory: uint8(uint256(keccak256(abi.encodePacked(tokenId, "ac"))) % 7),
            hasGlow: uint256(keccak256(abi.encodePacked(tokenId, "g"))) % 4 == 0
        });
    }

    function generateSVG(uint256 tokenId) internal pure returns (string memory) {
        ClawdTraits memory t = getTraits(tokenId);
        string memory bc = getBodyColor(t.bodyColor);
        string memory ec = getEyeColor(t.eyeColor);
        string memory bg = getBgColor(t.background);
        
        return string(abi.encodePacked(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">',
            _defs(ec, t.hasGlow),
            _background(bg, t.background),
            _body(bc),
            _head(bc, ec, t.eyeStyle, t.hasGlow),
            _antenna(ec, t.antennaStyle, t.hasGlow),
            _arms(bc, t.armPose),
            _legs(bc),
            _accessory(t.accessory, ec),
            '</svg>'
        ));
    }

    function _defs(string memory ec, bool glow) internal pure returns (string memory) {
        return string(abi.encodePacked(
            '<defs><radialGradient id="eg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="white"/><stop offset="50%" stop-color="', ec, '"/><stop offset="100%" stop-color="', ec, '" stop-opacity="0.5"/></radialGradient>',
            glow ? '<filter id="gl"><feGaussianBlur stdDeviation="3"/></filter>' : '',
            '</defs>'
        ));
    }

    function _background(string memory bg, uint8 style) internal pure returns (string memory) {
        string memory base = string(abi.encodePacked('<rect width="400" height="400" fill="', bg, '"/>'));
        
        if (style < 3) {
            return string(abi.encodePacked(base,
                '<circle cx="50" cy="60" r="1.5" fill="white" opacity="0.7"/>',
                '<circle cx="350" cy="40" r="1" fill="white" opacity="0.5"/>',
                '<circle cx="320" cy="100" r="1.5" fill="white" opacity="0.6"/>',
                '<circle cx="30" cy="300" r="1" fill="white" opacity="0.5"/>'
            ));
        } else if (style < 5) {
            return string(abi.encodePacked(base,
                '<line x1="0" y1="100" x2="400" y2="100" stroke="#fff" stroke-opacity="0.05"/>',
                '<line x1="0" y1="200" x2="400" y2="200" stroke="#fff" stroke-opacity="0.05"/>',
                '<line x1="100" y1="0" x2="100" y2="400" stroke="#fff" stroke-opacity="0.05"/>',
                '<line x1="200" y1="0" x2="200" y2="400" stroke="#fff" stroke-opacity="0.05"/>'
            ));
        }
        return base;
    }

    function _body(string memory bc) internal pure returns (string memory) {
        return string(abi.encodePacked(
            '<ellipse cx="200" cy="230" rx="70" ry="85" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
            '<ellipse cx="200" cy="200" rx="50" ry="12" fill="none" stroke="#D4856A" stroke-width="3" opacity="0.6"/>',
            '<ellipse cx="200" cy="260" rx="45" ry="10" fill="none" stroke="#D4856A" stroke-width="3" opacity="0.6"/>',
            '<circle cx="200" cy="230" r="28" fill="none" stroke="#8B3E2F" stroke-width="4"/>',
            '<circle cx="200" cy="230" r="18" fill="none" stroke="#8B3E2F" stroke-width="3"/>',
            '<circle cx="200" cy="230" r="10" fill="#4A4A5A"/>',
            '<polygon points="200,270 206,280 200,290 194,280" fill="#00CED1" opacity="0.8"/>'
        ));
    }

    function _head(string memory bc, string memory ec, uint8 style, bool glow) internal pure returns (string memory) {
        string memory gf = glow ? ' filter="url(#gl)"' : '';
        string memory headBase = string(abi.encodePacked(
            '<rect x="160" y="100" width="80" height="55" rx="10" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>'
        ));
        
        if (style == 1) { // Angry
            return string(abi.encodePacked(headBase,
                '<circle cx="180" cy="127" r="12" fill="url(#eg)"', gf, '/><circle cx="220" cy="127" r="12" fill="url(#eg)"', gf, '/>',
                '<circle cx="180" cy="129" r="6" fill="', ec, '"/><circle cx="220" cy="129" r="6" fill="', ec, '"/>',
                '<line x1="168" y1="118" x2="188" y2="122" stroke="#2D2D2D" stroke-width="3"/>',
                '<line x1="232" y1="118" x2="212" y2="122" stroke="#2D2D2D" stroke-width="3"/>'
            ));
        } else if (style == 2) { // Happy
            return string(abi.encodePacked(headBase,
                '<circle cx="180" cy="127" r="12" fill="url(#eg)"', gf, '/><circle cx="220" cy="127" r="12" fill="url(#eg)"', gf, '/>',
                '<path d="M172 127 Q180 120 188 127" stroke="', ec, '" stroke-width="4" fill="none"/>',
                '<path d="M212 127 Q220 120 228 127" stroke="', ec, '" stroke-width="4" fill="none"/>'
            ));
        } else if (style == 3) { // Wide
            return string(abi.encodePacked(headBase,
                '<circle cx="180" cy="127" r="14" fill="url(#eg)"', gf, '/><circle cx="220" cy="127" r="14" fill="url(#eg)"', gf, '/>',
                '<circle cx="180" cy="127" r="8" fill="', ec, '"/><circle cx="220" cy="127" r="8" fill="', ec, '"/>',
                '<circle cx="183" cy="123" r="3" fill="white" opacity="0.8"/><circle cx="223" cy="123" r="3" fill="white" opacity="0.8"/>'
            ));
        } else if (style == 4) { // Sleepy
            return string(abi.encodePacked(headBase,
                '<ellipse cx="180" cy="127" rx="12" ry="6" fill="url(#eg)"', gf, '/><ellipse cx="220" cy="127" rx="12" ry="6" fill="url(#eg)"', gf, '/>',
                '<ellipse cx="180" cy="127" rx="5" ry="3" fill="', ec, '"/><ellipse cx="220" cy="127" rx="5" ry="3" fill="', ec, '"/>'
            ));
        }
        // Normal
        return string(abi.encodePacked(headBase,
            '<circle cx="180" cy="127" r="12" fill="url(#eg)"', gf, '/><circle cx="220" cy="127" r="12" fill="url(#eg)"', gf, '/>',
            '<circle cx="180" cy="127" r="6" fill="', ec, '"/><circle cx="220" cy="127" r="6" fill="', ec, '"/>',
            '<circle cx="183" cy="124" r="2" fill="white" opacity="0.8"/><circle cx="223" cy="124" r="2" fill="white" opacity="0.8"/>'
        ));
    }

    function _antenna(string memory ec, uint8 style, bool glow) internal pure returns (string memory) {
        string memory gf = glow ? ' filter="url(#gl)"' : '';
        
        if (style == 1) { // Single
            return string(abi.encodePacked(
                '<line x1="200" y1="100" x2="200" y2="45" stroke="#888" stroke-width="4"/>',
                '<circle cx="200" cy="40" r="10" fill="', ec, '"', gf, '/>'
            ));
        } else if (style == 2) { // Triple
            return string(abi.encodePacked(
                '<line x1="175" y1="100" x2="160" y2="55" stroke="#888" stroke-width="2"/>',
                '<line x1="200" y1="100" x2="200" y2="50" stroke="#888" stroke-width="2"/>',
                '<line x1="225" y1="100" x2="240" y2="55" stroke="#888" stroke-width="2"/>',
                '<circle cx="160" cy="50" r="6" fill="', ec, '"', gf, '/>',
                '<circle cx="200" cy="45" r="6" fill="', ec, '"', gf, '/>',
                '<circle cx="240" cy="50" r="6" fill="', ec, '"', gf, '/>'
            ));
        } else if (style == 3) { // Curved
            return string(abi.encodePacked(
                '<path d="M180 100 Q150 80 160 50" stroke="#888" stroke-width="3" fill="none"/>',
                '<path d="M220 100 Q250 80 240 50" stroke="#888" stroke-width="3" fill="none"/>',
                '<circle cx="160" cy="50" r="7" fill="', ec, '"', gf, '/>',
                '<circle cx="240" cy="50" r="7" fill="', ec, '"', gf, '/>'
            ));
        } else if (style == 4) { // V-shape
            return string(abi.encodePacked(
                '<line x1="185" y1="100" x2="170" y2="50" stroke="#888" stroke-width="3"/>',
                '<line x1="215" y1="100" x2="230" y2="50" stroke="#888" stroke-width="3"/>',
                '<line x1="170" y1="50" x2="200" y2="35" stroke="#888" stroke-width="2"/>',
                '<line x1="230" y1="50" x2="200" y2="35" stroke="#888" stroke-width="2"/>',
                '<circle cx="200" cy="30" r="8" fill="', ec, '"', gf, '/>'
            ));
        }
        // Dual orbs
        return string(abi.encodePacked(
            '<line x1="180" y1="100" x2="165" y2="60" stroke="#888" stroke-width="3"/>',
            '<line x1="220" y1="100" x2="235" y2="60" stroke="#888" stroke-width="3"/>',
            '<circle cx="165" cy="55" r="8" fill="', ec, '"', gf, '/>',
            '<circle cx="235" cy="55" r="8" fill="#4FC3F7"', gf, '/>'
        ));
    }

    function _arms(string memory bc, uint8 pose) internal pure returns (string memory) {
        if (pose == 1) { // Raised
            return string(abi.encodePacked(
                '<rect x="100" y="130" width="25" height="60" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2" transform="rotate(-30 112 160)"/>',
                '<circle cx="90" cy="120" r="8" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="275" y="130" width="25" height="60" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2" transform="rotate(30 287 160)"/>',
                '<circle cx="310" cy="120" r="8" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>'
            ));
        } else if (pose == 2) { // Waving
            return string(abi.encodePacked(
                '<rect x="70" y="160" width="55" height="22" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2" transform="rotate(-45 97 171)"/>',
                '<circle cx="45" cy="135" r="10" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="275" y="160" width="55" height="22" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2" transform="rotate(45 302 171)"/>',
                '<circle cx="355" cy="135" r="10" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>'
            ));
        } else if (pose == 3) { // Extended
            return string(abi.encodePacked(
                '<rect x="50" y="195" width="80" height="25" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="25" y="195" width="25" height="10" fill="#4A4A5A"/><rect x="25" y="210" width="25" height="10" fill="#4A4A5A"/>',
                '<rect x="270" y="195" width="80" height="25" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="350" y="195" width="25" height="10" fill="#4A4A5A"/><rect x="350" y="210" width="25" height="10" fill="#4A4A5A"/>'
            ));
        } else if (pose == 4) { // Laser
            return string(abi.encodePacked(
                '<rect x="70" y="195" width="60" height="25" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<polygon points="50,190 70,200 70,215 50,225 40,215 45,207 40,200" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="270" y="195" width="60" height="25" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="330" y="200" width="40" height="15" rx="3" fill="#4A4A5A"/><circle cx="375" cy="207" r="5" fill="#FF0000"/>'
            ));
        } else if (pose == 5) { // Relaxed
            return string(abi.encodePacked(
                '<rect x="90" y="185" width="40" height="22" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="60" y="200" width="35" height="20" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="270" y="185" width="40" height="22" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
                '<rect x="305" y="200" width="35" height="20" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>'
            ));
        }
        // Normal with claw & propeller
        return string(abi.encodePacked(
            '<rect x="70" y="195" width="60" height="25" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
            '<polygon points="50,190 70,200 70,215 50,225 40,215 45,207 40,200" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
            '<rect x="270" y="195" width="60" height="25" rx="5" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
            '<ellipse cx="355" cy="200" rx="25" ry="6" fill="#8B3E2F" transform="rotate(-30 355 200)"/>',
            '<ellipse cx="355" cy="215" rx="25" ry="6" fill="#8B3E2F" transform="rotate(30 355 215)"/>',
            '<circle cx="355" cy="207" r="5" fill="#4A4A5A"/>'
        ));
    }

    function _legs(string memory bc) internal pure returns (string memory) {
        return string(abi.encodePacked(
            '<rect x="175" y="310" width="20" height="25" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
            '<rect x="205" y="310" width="20" height="25" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
            '<polygon points="160,365 185,335 210,365" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>',
            '<polygon points="190,365 215,335 240,365" fill="', bc, '" stroke="#2D2D2D" stroke-width="2"/>'
        ));
    }

    function _accessory(uint8 acc, string memory ec) internal pure returns (string memory) {
        if (acc == 1) return '<polygon points="165,95 175,75 185,90 200,70 215,90 225,75 235,95" fill="#FFD700" stroke="#B8860B" stroke-width="2"/>';
        if (acc == 2) return '<ellipse cx="200" cy="85" rx="45" ry="10" fill="none" stroke="#FFD700" stroke-width="4" opacity="0.8"/>';
        if (acc == 3) return '<rect x="165" y="118" width="70" height="20" rx="5" fill="#000" fill-opacity="0.6" stroke="#444" stroke-width="2"/>';
        if (acc == 4) return string(abi.encodePacked('<polygon points="155,145 145,160 155,155 150,175 165,155 155,160" fill="', ec, '" opacity="0.8"/><polygon points="245,145 255,160 245,155 250,175 235,155 245,160" fill="', ec, '" opacity="0.8"/>'));
        if (acc == 5) return '<path d="M155 120 Q155 85 200 85 Q245 85 245 120" fill="none" stroke="#333" stroke-width="6"/><ellipse cx="155" cy="125" rx="10" ry="15" fill="#333"/><ellipse cx="245" cy="125" rx="10" ry="15" fill="#333"/>';
        if (acc == 6) return '<polygon points="180,155 200,165 220,155 220,175 200,165 180,175" fill="#FF0000" stroke="#8B0000" stroke-width="1"/><circle cx="200" cy="165" r="5" fill="#FFD700"/>';
        return "";
    }

    // Trait name getters
    function getBodyColorName(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "Classic Red";
        if (i == 1) return "Orange-Red";
        if (i == 2) return "Deep Red";
        if (i == 3) return "Bright Orange";
        if (i == 4) return "Crimson";
        if (i == 5) return "Coral";
        if (i == 6) return "Dark Red";
        return "Tomato";
    }

    function getEyeColorName(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "Cyan";
        if (i == 1) return "Sky Blue";
        if (i == 2) return "Neon Green";
        if (i == 3) return "Purple";
        if (i == 4) return "Gold";
        if (i == 5) return "Red";
        if (i == 6) return "Hot Pink";
        return "Chartreuse";
    }

    function getEyeStyleName(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "Normal";
        if (i == 1) return "Angry";
        if (i == 2) return "Happy";
        if (i == 3) return "Wide";
        return "Sleepy";
    }

    function getBackgroundName(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "Starry Navy";
        if (i == 1) return "Deep Space";
        if (i == 2) return "Purple Night";
        if (i == 3) return "Ocean Grid";
        if (i == 4) return "Teal Grid";
        if (i == 5) return "Charcoal";
        if (i == 6) return "Deep Purple";
        return "Midnight";
    }

    function getAntennaStyleName(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "Dual Orbs";
        if (i == 1) return "Single Tower";
        if (i == 2) return "Triple Array";
        if (i == 3) return "Curved";
        return "V-Shape";
    }

    function getArmPoseName(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "Claw & Propeller";
        if (i == 1) return "Raised";
        if (i == 2) return "Waving";
        if (i == 3) return "Extended";
        if (i == 4) return "Laser";
        return "Relaxed";
    }

    function getAccessoryName(uint8 i) internal pure returns (string memory) {
        if (i == 0) return "None";
        if (i == 1) return "Crown";
        if (i == 2) return "Halo";
        if (i == 3) return "Visor";
        if (i == 4) return "Energy Sparks";
        if (i == 5) return "Headphones";
        return "Bow Tie";
    }
}
