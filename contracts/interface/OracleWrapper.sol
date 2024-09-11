// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;

interface OracleWrapper {
    function latestAnswer() external view returns (uint256);
}
