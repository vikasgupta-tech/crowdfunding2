// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;

interface ICentralRegistry {
    event FactoryContractRegistered(address indexed factoryContract);
    event ContractWhitelisted(address indexed contractAddress);
    event ContractRemovedFromWhitelist(address indexed contractAddress);
}