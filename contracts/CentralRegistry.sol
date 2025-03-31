// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "./SusumiPlusToken.sol";
import "./interface/ICentralRegistry.sol";
import "hardhat/console.sol";

// @title CentralRegistry Contract
// @notice Manages contract ownership, factory contract registration, and contract whitelisting.
// @dev Inherits from AccessControl to handle role-based permissions.
contract CentralRegistry is AccessControl, ICentralRegistry {
    // Define constant roles using keccak256 for hashing role names
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant WHITELISTED_CONTRACT_ROLE =
        keccak256("WHITELISTED_CONTRACT_ROLE");

    // Mapping to keep track of registered factory contracts based on fund type
    mapping(uint8 => mapping(address => bool)) public factoryContracts;
    // Mapping to keep track of whitelisted contracts based on fund type
    mapping(uint8 => mapping(address => bool)) public whitelistedContracts;

    // @notice Constructor assigns the deployer as the initial admin and grants necessary roles.
    constructor() {
        _grantRole(WHITELISTED_CONTRACT_ROLE, msg.sender);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    /**
      @notice Transfers ownership to a new address.
     @dev Only callable by an account with DEFAULT_ADMIN_ROLE.
     @param newOwner The address of the new owner.
     */
    function transferOwnership(
        address newOwner
    ) public onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newOwner != address(0), "New owner cannot be the zero address");
        _grantRole(DEFAULT_ADMIN_ROLE, newOwner);
        _revokeRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, newOwner);
        _revokeRole(ADMIN_ROLE, msg.sender);
    }
    /**
    // @notice Checks if a given address is the contract owner.
    // @param account The address to check.
    // @return bool True if the account has the DEFAULT_ADMIN_ROLE, otherwise false.
     */
    function isOwner(address account) public view returns (bool) {
        return hasRole(DEFAULT_ADMIN_ROLE, account);
    }
    /**
     @notice Registers a new factory contract.
     @dev Only callable by an account with ADMIN_ROLE.
     @param _fundType The type of the fund.
     @param _factoryContract The address of the factory contract.
     */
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
    /**
     @notice Whitelists a contract, allowing it to interact with the system.
     @dev Only callable by an authorized factory contract.
     @param _fundType The type of the fund.
     @param _contract The address of the contract to be whitelisted.
     */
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
    /**
     @notice Removes a contract from the whitelist.
     @dev Only callable by an account with ADMIN_ROLE.
     @param _fundType The type of the fund.
     @param _contract The address of the contract to be removed from the whitelist.
     */
    function removeContractFromWhitelist(
        uint8 _fundType,
        address _contract
    ) external onlyRole(ADMIN_ROLE) {
        require(
            whitelistedContracts[_fundType][_contract],
            "Contract is not whitelisted"
        );
        whitelistedContracts[_fundType][_contract] = false;
        _revokeRole(WHITELISTED_CONTRACT_ROLE, _contract);
        emit ContractRemovedFromWhitelist(_contract);
    }
}
