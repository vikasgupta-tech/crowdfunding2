// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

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
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    function transferOwnership(address newOwner) public onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newOwner != address(0), "New owner cannot be the zero address");
        _grantRole(DEFAULT_ADMIN_ROLE, newOwner);
        _revokeRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, newOwner);
        _revokeRole(ADMIN_ROLE, msg.sender);
    }

    function isOwner(address account) public view returns (bool) {
        return hasRole(DEFAULT_ADMIN_ROLE, account);
    }

    function registerFactoryContract(
        uint8 _fundType,
        address _factoryContract
    ) external onlyRole(ADMIN_ROLE) {
        require(
            !factoryContracts[_fundType][_factoryContract],
            "Factory contract is already registered"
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
            "Contract is already whitelisted"
        );

        whitelistedContracts[_fundType][_contract] = true;
         _grantRole(WHITELISTED_CONTRACT_ROLE, _contract); 
        emit ContractWhitelisted(_contract);
    }

    function removeContractFromWhitelist(
        uint8 _fundType,
        address _contract
    ) external onlyRole(ADMIN_ROLE)  {
        require(
            whitelistedContracts[_fundType][_contract],
            "Contract is not whitelisted"
        );
        whitelistedContracts[_fundType][_contract] = false;
        _revokeRole(WHITELISTED_CONTRACT_ROLE, _contract); 
        emit ContractRemovedFromWhitelist(_contract);
    }
}