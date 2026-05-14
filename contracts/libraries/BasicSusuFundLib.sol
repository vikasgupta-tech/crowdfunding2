// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;
import "../CentralRegistry.sol";
import "../SusumiPlusToken.sol";
import "../InvestorPanel.sol";
library BasicSusuFundLib{
    struct BasicSusuFundInfo {
        uint256 fundValue;
        uint256 referencePrice;
        uint256 initialStake;
        uint256 donatorExtraTokenFromWallets;
        uint64 tenor;
        uint64 vestingDays;
        uint64 platformFeePercentage;
        uint32 slots;
        uint fundType;
        SusumiPlusToken susumiPlusToken;
        CentralRegistry centralRegistry;
        InvestorPanel investorPanel;
        address fundCreator;
        address platformFeesReceiver;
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
       bool isDonated;
    }

    struct fundRankAndLevel {
        address fundOwner;
        uint8 rank;
        uint8 level;
    }
       
}