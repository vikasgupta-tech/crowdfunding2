// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
import "../CentralRegistry.sol";
import "../SusumiPlusToken.sol";
library BasicSusuFundLib{
    struct BasicSusuFundInfo {
        uint256 fundValue;
        uint256 referencePrice;
        uint256 initialStake;
        uint64 tenor;
        uint64 vestingDays;
        uint64 platformFeePercentage;
        uint32 slots;
        uint fundType;
        SusumiPlusToken susumiPlusToken;
        CentralRegistry centralRegistry;
        address fundCreator;
        address platformFeesReceiver;
        address signer;
        bytes uniqueId;
        string nftMetadata;
    }

    struct VestingSchedule {
        uint256 totalAmount;
        uint256 releasedAmount;
        uint256 start;
        uint256 duration;
        bool isStaked;
    }
    struct donor{
       uint256 donationAmount;
       uint256 susuTokenAllocated;
       uint256 bonusToken;
       uint256 vestingPercentage;
       bool isDonated;
    }
}