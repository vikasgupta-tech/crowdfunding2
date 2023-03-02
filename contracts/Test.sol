//SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Test {
    uint256 a;

    error TestError();

    function getError() public {
        a = 5;
        revert TestError();
    }
}
