// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

interface IVIPAgentRegistryV29 {
    function ownerOf(uint256 id) external view returns (address);
}
interface IVIPFruitV29 {
    function ownerOf(uint256 id) external view returns (address);
    function kind(uint256 id) external view returns (uint8);
    function transferFrom(address from, address to, uint256 id) external;
}

/// @notice Independent V2.9 extension. Materials go to DEAD, not ERC burn.
contract ThreeShapeDiamondVIPV29 is ERC721, ReentrancyGuard {
    using SafeERC20 for IERC20;
    address public constant DEAD = 0x000000000000000000000000000000000000dEaD;
    uint256 public constant UPGRADE_COST = 100_000_000 ether;
    address public constant BSC_AGENT_ID = 0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F;
    address public constant BSC_FRUIT = 0xcC819bFcD4F649A425705c6a0219Cd78920fC952;
    address public constant BSC_TOKEN = 0xb347a0D45c84f485dA649cda973b88b1267AF4B2;
    IVIPAgentRegistryV29 public immutable registry;
    IVIPFruitV29 public immutable fruit;
    IERC20 public immutable paymentToken;
    string public badgeImageURI;
    uint256 public totalUpgraded;
    mapping(uint256 => bool) public isDiamond;

    event DiamondUpgraded(address indexed wallet, uint256 indexed agentId, uint256[3] fruitIds);
    error Soulbound();

    constructor(address registry_, address fruit_, address token_, string memory imageURI_)
        ERC721("Three Shape Diamond VIP", "3VIP")
    {
        require(registry_.code.length > 0 && fruit_.code.length > 0 && token_.code.length > 0, "invalid dependency");
        if (block.chainid == 56) {
            require(registry_ == BSC_AGENT_ID && fruit_ == BSC_FRUIT && token_ == BSC_TOKEN, "wrong BSC dependency");
        }
        require(bytes(imageURI_).length > 0, "missing badge image");
        registry = IVIPAgentRegistryV29(registry_);
        fruit = IVIPFruitV29(fruit_);
        paymentToken = IERC20(token_);
        badgeImageURI = imageURI_;
    }

    /// @notice The VIP token ID is exactly the bound Agent ID, including ID zero.
    function upgrade(uint256 agentId, uint256[3] calldata fruitIds) external nonReentrant {
        require(registry.ownerOf(agentId) == msg.sender, "not Agent owner");
        require(!isDiamond[agentId], "already diamond");
        require(fruitIds[0] != fruitIds[1] && fruitIds[0] != fruitIds[2] && fruitIds[1] != fruitIds[2], "duplicate fruit");
        for (uint256 i; i < 3; ++i) {
            uint8 k = fruit.kind(fruitIds[i]);
            require(k >= 1 && k <= 8, "not ordinary fruit");
            require(fruit.ownerOf(fruitIds[i]) == msg.sender, "not fruit owner");
        }
        isDiamond[agentId] = true;
        ++totalUpgraded;
        paymentToken.safeTransferFrom(msg.sender, DEAD, UPGRADE_COST);
        for (uint256 i; i < 3; ++i) {
            fruit.transferFrom(msg.sender, DEAD, fruitIds[i]);
            require(fruit.ownerOf(fruitIds[i]) == DEAD, "fruit transfer failed");
        }
        _safeMint(msg.sender, agentId);
        emit DiamondUpgraded(msg.sender, agentId, fruitIds);
    }

    function approve(address, uint256) public pure override { revert Soulbound(); }
    function setApprovalForAll(address, bool) public pure override { revert Soulbound(); }
    function _update(address to, uint256 id, address auth) internal override returns (address) {
        if (_ownerOf(id) != address(0) || to == address(0)) revert Soulbound();
        return super._update(to, id, auth);
    }

    function tokenURI(uint256 agentId) public view override returns (string memory) {
        _requireOwned(agentId);
        // Escape the deployment-fixed image URI for JSON, including control bytes.
        bytes memory raw = bytes(badgeImageURI);
        bytes memory escaped;
        bytes16 hexChars = "0123456789abcdef";
        for (uint256 i; i < raw.length; ++i) {
            uint8 c = uint8(raw[i]);
            if (c == 34 || c == 92) escaped = abi.encodePacked(escaped, bytes1(uint8(92)), raw[i]);
            else if (c < 32) escaped = abi.encodePacked(escaped, "\\u00", hexChars[c >> 4], hexChars[c & 15]);
            else escaped = abi.encodePacked(escaped, raw[i]);
        }
        return string.concat("data:application/json;base64,", Base64.encode(abi.encodePacked(
            '{"name":"Three Shape Diamond VIP #', Strings.toString(agentId),
            '","description":"Non-transferable VIP bound to Agent ID. Project eligibility is defined per campaign.","image":"',
            escaped, '","attributes":[{"trait_type":"Level","value":"Diamond"},{"trait_type":"Agent ID","value":"',
            Strings.toString(agentId), '"}]}'
        )));
    }
}
