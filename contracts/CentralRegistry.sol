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


contract CentralRegistry is AccessControl ,ICentralRegistry{
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant WHITELISTED_CONTRACT_ROLE = keccak256("WHITELISTED_CONTRACT_ROLE");
    mapping(address => bool) public factoryContracts;
    mapping(address => bool) public whitelistedContracts;

    constructor()  {
        _grantRole(WHITELISTED_CONTRACT_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    function registerFactoryContract(
        address _factoryContract
    ) external onlyRole(ADMIN_ROLE){
        factoryContracts[_factoryContract] = true;
        emit FactoryContractRegistered(_factoryContract);
    }

    function whitelistContract(address _contract) external  {
        console.log("_contract call",msg.sender);
        require(
            factoryContracts[_contract],
            "Caller is not an authorized factory contract"
        );
        whitelistedContracts[_contract] = true;
        _grantRole(WHITELISTED_CONTRACT_ROLE, _contract); // DEVNOTE: Old code that seems unecessary
        emit ContractWhitelisted(_contract);
    }

    function removeContractFromWhitelist(
        address _contract
    ) external  {
        whitelistedContracts[_contract] = false;
        _revokeRole(WHITELISTED_CONTRACT_ROLE, _contract); // DEVNOTE: Old code that seems unecessary
        emit ContractRemovedFromWhitelist(_contract);
    }
}
