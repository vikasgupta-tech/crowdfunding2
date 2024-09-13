/*
Central Registry Contract Version 1.3. 
Amended
*/

// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "./SusumiPlusToken.sol";
import "./interface/ICentralRegistry.sol";
import "hardhat/console.sol";

contract CentralRegistry is AccessControl, ICentralRegistry {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant WHITELISTED_CONTRACT_ROLE =
        keccak256("WHITELISTED_CONTRACT_ROLE");
    mapping(uint8 => mapping(address => bool)) public factoryContracts;
    mapping(uint8 => mapping(address => bool)) public whitelistedContracts;

    constructor() {
        _grantRole(WHITELISTED_CONTRACT_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    function registerFactoryContract(
        uint8 _fundType,
        address _factoryContract
    ) external onlyRole(ADMIN_ROLE) {
        require(
            !factoryContracts[_fundType][_factoryContract],
            "Factory contract is already register"
        );
        factoryContracts[_fundType][_factoryContract] = true;
        emit FactoryContractRegistered(_factoryContract);
    }

    function whitelistContract(uint8 _fundType, address _contract) external {
        require(
            factoryContracts[_fundType][msg.sender],
            "Caller is not an authorized factory contract"
        );

        require(
            !whitelistedContracts[_fundType][_contract],
            "Contract is already whitelist"
        );

        whitelistedContracts[_fundType][_contract] = true;
        _grantRole(WHITELISTED_CONTRACT_ROLE, _contract); // DEVNOTE: Old code that seems unecessary
        emit ContractWhitelisted(_contract);
    }

    function removeContractFromWhitelist(
        uint8 _fundType,
        address _contract
    ) external onlyRole(ADMIN_ROLE)  {
        require(
            whitelistedContracts[_fundType][_contract],
            "Contract is already remove from whitelist"
        );
        whitelistedContracts[_fundType][_contract] = false;
        _revokeRole(WHITELISTED_CONTRACT_ROLE, _contract); // DEVNOTE: Old code that seems unecessary
        emit ContractRemovedFromWhitelist(_contract);
    }
}
