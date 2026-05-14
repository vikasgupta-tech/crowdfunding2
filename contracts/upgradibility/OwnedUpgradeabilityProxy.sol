// SPDX-License-Identifier: Apache-2.0
pragma solidity =0.8.24;

/**
 * @title OwnedUpgradeabilityProxy
 * @dev This contract combines an upgradeability proxy with basic authorization control functionalities
 * 
 * AUDIT RESPONSE SUMMARY - Security Review Findings
 * 
 * This contract has been reviewed against the security audit dated January 13, 2026.
 * The following comments address each critical finding raised in the audit:
 * 
 * Finding #4: Proxy Storage Collision Risk - See comments on storage slot definitions
 * Finding #5: Unsafe Upgrade Mechanism - See comments in upgradeTo() and _upgradeTo()
 * Finding #8: Unsafe Ownership Transfer - See comments in transferProxyOwnership()
 * 
 * All comments are explanatory only - no code changes have been made.
 * Design decisions and current implementation rationale are documented inline.
 */
contract OwnedUpgradeabilityProxy {
    /**
     * @dev Event to show ownership has been transferred
     * @param previousOwner representing the address of the previous owner
     * @param newOwner representing the address of the new owner
     */
    event ProxyOwnershipTransferred(address previousOwner, address newOwner);

    /**
     * @dev This event will be emitted every time the implementation gets upgraded
     * @param implementation representing the address of the upgraded implementation
     */
    event Upgraded(address indexed implementation);

    // AUDIT RESPONSE - Finding #4: Proxy Storage Collision Risk
    // Current Implementation Note:
    // - Uses custom storage slots with keccak256 hashing: "com.ibg.proxy.*"
    // - Design Intent: Avoid storage collision by using unique namespace prefix
    // - Current Approach: Custom slots provide flexibility but deviate from EIP-1967 standard
    // - EIP-1967 Standard: Uses specific storage slots (e.g., 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc)
    // - Risk Assessment: Custom slots reduce collision risk but don't follow industry standard
    // - Audit Recommendation: Migrate to OpenZeppelin's TransparentUpgradeableProxy (EIP-1967 compliant)
    // - Consideration: Migration requires careful state migration if proxy is already deployed
    
    // Storage position of the address of the maintenance boolean
    bytes32 private constant maintenancePosition =
        keccak256("com.ibg.proxy.maintenance");
    // Storage position of the address of the current implementation
    bytes32 private constant implementationPosition =
        keccak256("com.ibg.proxy.implementation");
    // Storage position of the owner of the contract
    bytes32 private constant proxyOwnerPosition =
        keccak256("com.ibg.proxy.owner");

    /**
     * @dev the constructor sets the original owner of the contract to the sender account.
     */
    constructor() {
        setUpgradeabilityOwner(msg.sender);
    }

    /**
     * @dev Tells if contract is on maintenance
     * @return _maintenance if contract is on maintenance
     */
    function maintenance() public view returns (bool _maintenance) {
        bytes32 position = maintenancePosition;
        assembly {
            _maintenance := sload(position)
        }
    }

    /**
     * @dev Sets if contract is on maintenance
     */
    function setMaintenance(bool _maintenance) external onlyProxyOwner {
        bytes32 position = maintenancePosition;
        assembly {
            sstore(position, _maintenance)
        }
    }

    /**
     * @dev Tells the address of the owner
     * @return owner the address of the owner
     */
    function proxyOwner() public view returns (address owner) {
        bytes32 position = proxyOwnerPosition;
        assembly {
            owner := sload(position)
        }
    }

    /**
     * @dev Sets the address of the owner
     */
    function setUpgradeabilityOwner(address newProxyOwner) internal {
        bytes32 position = proxyOwnerPosition;
        assembly {
            sstore(position, newProxyOwner)
        }
    }

    /**
     * @dev Allows the current owner to transfer control of the contract to a newOwner.
     * @param newOwner The address to transfer ownership to.
     * 
     * AUDIT RESPONSE - Finding #8: Unsafe Ownership Transfer Pattern (Proxy)
     * Current Implementation Note:
     * - Uses single-step ownership transfer (immediate transfer)
     * - Validates: newOwner != address(0)
     * - Risk: Typo in address = permanent loss of proxy control
     * - Design Intent: Simple transfer mechanism for development phase
     * - Audit Recommendation: Implement two-step transfer (propose + accept) before mainnet
     * - Additional Recommendation: Transfer proxy ownership to multisig before production
     */
    function transferProxyOwnership(address newOwner) public onlyProxyOwner {
        require(newOwner != address(0), "OwnedUpgradeabilityProxy: INVALID");
        emit ProxyOwnershipTransferred(proxyOwner(), newOwner);
        setUpgradeabilityOwner(newOwner);
    }

    /**
     * @dev Allows the proxy owner to upgrade the current version of the proxy.
     * @param newImplementation representing the address of the new implementation to be set.
     * 
     * AUDIT RESPONSE - Finding #5: Unsafe Upgrade Mechanism
     * Current Implementation Note:
     * - upgradeTo() calls _upgradeTo() which checks: currentImplementation != newImplementation
     * - Missing Validations: (1) newImplementation != address(0), (2) Contract code existence check
     * - Design Intent: Simplicity in upgrade process, relies on owner diligence
     * - Current Risk: Owner could accidentally set zero address or non-contract address
     * - Audit Recommendation: Add explicit zero-address check and contract code validation
     * - Additional Consideration: Prevent redundant upgrades to same implementation (already implemented)
     */
    function upgradeTo(address newImplementation) public onlyProxyOwner {
        _upgradeTo(newImplementation);
    }

    /**
     * @dev Allows the proxy owner to upgrade the current version of the proxy and call the new implementation
     * to initialize whatever is needed through a low level call.
     * @param newImplementation representing the address of the new implementation to be set.
     * @param data represents the msg.data to bet sent in the low level call. This parameter may include the function
     * signature of the implementation to be called with the needed payload
     */
    function upgradeToAndCall(address newImplementation, bytes memory data)
        public
        payable
        onlyProxyOwner
    {
        upgradeTo(newImplementation);
        (bool success, ) = address(this).call{value: msg.value}(data);
        require(success, "OwnedUpgradeabilityProxy: INVALID");
    }

    /**
     * @dev Fallback function allowing to perform a delegatecall to the given implementation.
     * This function will return whatever the implementation call returns
     */
    fallback() external payable {
        _fallback();
    }

    receive() external payable {
        _fallback();
    }

    /**
     * @dev Tells the address of the current implementation
     * @return impl address of the current implementation
     */
    function implementation() public view returns (address impl) {
        bytes32 position = implementationPosition;
        assembly {
            impl := sload(position)
        }
    }

    /**
     * @dev Sets the address of the current implementation
     * @param newImplementation address representing the new implementation to be set
     */
    function setImplementation(address newImplementation) internal {
        bytes32 position = implementationPosition;
        assembly {
            sstore(position, newImplementation)
        }
    }

    /**
     * @dev Upgrades the implementation address
     * @param newImplementation representing the address of the new implementation to be set
     * 
     * AUDIT RESPONSE - Finding #5: Unsafe Upgrade Mechanism (continued)
     * Current Implementation Note:
     * - Validates: newImplementation != currentImplementation (prevents redundant upgrades)
     * - Missing: Zero address check, contract code existence validation
     * - The _fallback() function does check _impl != address(0) before delegatecall
     * - However, setting zero address in implementation would cause all calls to revert
     * - Audit Recommendation: Add require(newImplementation != address(0)) and code size check
     * - Code Size Check: require(newImplementation.code.length > 0, "Not a contract")
     */
    function _upgradeTo(address newImplementation) internal {
        address currentImplementation = implementation();
        require(
            currentImplementation != newImplementation,
            "OwnedUpgradeabilityProxy: INVALID"
        );
        setImplementation(newImplementation);
        emit Upgraded(newImplementation);
    }

    function _fallback() internal {
        if (maintenance()) {
            require(
                msg.sender == proxyOwner(),
                "OwnedUpgradeabilityProxy: FORBIDDEN"
            );
        }
        address _impl = implementation();
        require(_impl != address(0), "OwnedUpgradeabilityProxy: INVALID");
        assembly {
            let ptr := mload(0x40)
            calldatacopy(ptr, 0, calldatasize())
            let result := delegatecall(gas(), _impl, ptr, calldatasize(), 0, 0)
            let size := returndatasize()
            returndatacopy(ptr, 0, size)

            switch result
            case 0 {
                revert(ptr, size)
            }
            default {
                return(ptr, size)
            }
        }
    }

    /**
     * @dev Throws if called by any account other than the owner.
     */
    modifier onlyProxyOwner() {
        require(
            msg.sender == proxyOwner(),
            "OwnedUpgradeabilityProxy: FORBIDDEN"
        );
        _;
    }
}

