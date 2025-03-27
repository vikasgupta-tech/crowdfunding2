// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

interface ISwapping {
    event ClaimToken(
        address from,
        address to,
        uint256 amount,
        uint32 claimCounter,
        bytes transactionId
    );
}
