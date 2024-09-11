// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
/**
 * @title IERC20
 * @dev Interface for the ERC-20 token standard.
 * Defines the required functions and events for ERC-20 compliant tokens.
 */

/**
 * @title IERC20
 * @dev Interface for the ERC-20 token standard.
 * Defines the required functions and events for ERC-20 compliant tokens.
 */
interface ITOKEN20  is IERC20 {
    

   
    /**
     * @dev Returns the number of decimals used to display the token.
     */
    function decimals() external view returns (uint8);

   
    
}
