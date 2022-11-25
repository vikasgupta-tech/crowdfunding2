// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "hardhat/console.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract SampleToken is ERC20("SampleToken", "ST") {
    constructor(uint256 totalSupply) {
        _mint(msg.sender, totalSupply);
    }
}
