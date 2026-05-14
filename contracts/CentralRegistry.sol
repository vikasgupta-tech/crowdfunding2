// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

/**
 * AUDIT RESPONSE SUMMARY - Security Review Findings
 * 
 * This contract has been reviewed against the security audit dated January 13, 2026.
 * The following comments address each critical finding raised in the audit:
 * 
 * Finding #6: Development Artifacts - See import statement comments
 * Finding #7: Access-Control Role Confusion - See comments on role/mapping design
 * Finding #8: Unsafe Ownership Transfer - See comments in transferOwnership()
 * 
 * All comments are explanatory only - no code changes have been made.
 * Design decisions and current implementation rationale are documented inline.
 */

import "@openzeppelin/contracts/access/AccessControl.sol";
import "./SusumiPlusToken.sol";
import "./interface/ICentralRegistry.sol";
// AUDIT RESPONSE - Finding #6: Development Artifacts in Production Code
// Note: hardhat/console.sol is imported but may not be actively used in all functions
// This import will be removed before mainnet deployment to ensure clean compilation outside Hardhat
// If console.log statements are needed for debugging, they should be conditionally compiled
import "hardhat/console.sol";

// @title CentralRegistry Contract
// @notice Manages contract ownership, factory contract registration, and contract whitelisting.
// @dev Inherits from AccessControl to handle role-based permissions.
contract CentralRegistry is AccessControl, ICentralRegistry {
    // Define constant roles using keccak256 for hashing role names
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant WHITELISTED_CONTRACT_ROLE =
        keccak256("WHITELISTED_CONTRACT_ROLE");

    // AUDIT RESPONSE - Finding #7: Access-Control Role Confusion
    // Design Note: This contract uses a hybrid access control model:
    // 1. MAPPING-BASED: factoryContracts and whitelistedContracts mappings are the primary access control
    //    - Used by SusumiPlusToken.mint() and other contracts for authorization checks
    // 2. ROLE-BASED: OpenZeppelin AccessControl roles (ADMIN_ROLE, WHITELISTED_CONTRACT_ROLE)
    //    - Used for admin functions and potential future role-based checks
    // Current State: Roles are granted when contracts are whitelisted, but mint() uses mapping checks
    // Design Intent: Mappings provide fund-type-specific authorization, roles provide general permissions
    // Future Consideration: Standardize on one mechanism or document explicit use cases for each
    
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
     
     AUDIT RESPONSE - Finding #8: Unsafe Ownership Transfer Pattern
     Current Implementation Note:
     - Uses single-step ownership transfer (immediate role grant/revoke)
     - Design Intent: Simple and immediate transfer for development/testing phase
     - Risk: Typo in address = permanent loss of control
     - Current Approach: Relies on careful deployment and testing
     - Audit Recommendation: Implement two-step transfer (propose + accept) before mainnet
     - Additional Recommendation: Move admin control to multisig wallet before production deployment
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
