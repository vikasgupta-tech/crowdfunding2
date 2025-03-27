// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;
import "../BasicSusuFund.sol";
library BasicSusuFundFactoryLib {
    
    struct CreateFundDetails {
        uint256 fundValue;
        uint32 numSlots;
        uint8 nftId;
        string nftMetadata;
        bytes uniqueId;
        BasicSusuFund basicSusuFundAddress;
    }
    struct KeyFundParams {
        uint256 minFundValue; // Default minimum fund value
        uint256 maxFundValue; // Default maximum fund value
        uint64 minSlots; // Default minimum slots
        uint64 maxSlots; // Default maximum slots
        uint64 tenor; // Default minimum tenor
        uint64 vestingDays; // Default maximum tenor
        uint64 susuValueMultiplier; // Default SUSU-value multiplier
        uint64 platformFeePercentage; // Default Platform-fee percentage, e.g = 8.30 (NOTE 2 decimal places)
        bool isNftRequired;
        bool isEnable;
    }
}
