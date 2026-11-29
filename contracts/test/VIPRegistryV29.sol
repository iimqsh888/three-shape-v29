// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
contract VIPRegistryV29 is ERC721 {
    constructor() ERC721("Test Agent", "TEST") {}
    function mint(address to, uint256 id) external { _mint(to, id); }
}
