// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {ThreeShapeNFTV29, ThreeShapeTokenV29} from "../ThreeShapeV29.sol";
import {ThreeShapeDiamondVIPV29} from "../ThreeShapeDiamondVIPV29.sol";
import {VIPRegistryV29} from "./VIPRegistryV29.sol";

/// @notice Isolated test-only materials. Never deploy this harness on mainnet.
contract DiamondVIPTestnetV29 {
    VIPRegistryV29 public immutable registry;
    ThreeShapeNFTV29 public immutable fruit;
    ThreeShapeTokenV29 public immutable token;
    ThreeShapeDiamondVIPV29 public immutable vip;
    constructor(string memory imageURI) {
        require(block.chainid == 97, "testnet only");
        registry = new VIPRegistryV29();
        fruit = new ThreeShapeNFTV29(address(this));
        token = new ThreeShapeTokenV29(address(this), address(this));
        vip = new ThreeShapeDiamondVIPV29(address(registry), address(fruit), address(token), imageURI);
        registry.mint(msg.sender, 1);
        fruit.mintTo(msg.sender, 1);
        fruit.mintTo(msg.sender, 2);
        fruit.mintTo(msg.sender, 8);
        token.mintPlayer(msg.sender, 100_000_000 ether);
    }
}
