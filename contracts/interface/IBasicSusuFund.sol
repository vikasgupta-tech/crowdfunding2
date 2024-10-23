/*  Updated BasicSusuFund Contract */

// SPDX-License-Identifier: MIT
pragma solidity =0.8.21;
import "../CentralRegistry.sol";
import "../SusumiPlusToken.sol";
import "../BasicSusuFund.sol";

interface IBasicSusuFund {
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
        BasicSusuFund oldBasicSusuFundAddress;
        address fundCreator;
        address platformFeesReceiver;
        bytes uniqueId;
        string nftMetadata;
    }
    function initialize(
        address _usdt,
        BasicSusuFundInfo memory _basicSusuFundInfo
    ) external;
}
