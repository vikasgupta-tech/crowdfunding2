/*  Updated BasicSusuFund Contract */

// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
import "../CentralRegistry.sol";
import "../SusumiPlusToken.sol";

interface IBasicSusuFund {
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
    function initialize(
        address _usdt,
        BasicSusuFundInfo memory _basicSusuFundInfo
    ) external;
    
}
