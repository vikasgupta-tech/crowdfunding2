// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
interface IBasicSusuFundFactory {
    event KeyFundParamsUpdated(
        uint256 minFundValue,
        uint256 maxFundValue,
        uint64 minSlots,
        uint64 maxSlots,
        uint64 minTenor,
        uint64 maxTenor,
        uint64 susuValueMultiplier,
        uint64 platformFeePercentage,
        uint8 fundType,
        address FundTypeFactoryAddress,
        bool isNftRequired
    );

    event FundCreated(
        address newFund,
        address creator,
        address fundTypeFactoryAddress,
        uint256 fundValue,
        uint64 tenor,
        uint64 vestingDays,
        uint128 referencePrice,
        uint8 fundType,
        uint64 creationTime,
        string metadata,
        bytes uniqueId
    );

    event EnableDisableFund(
        uint8 fundType,
        address FundTypeFactoryAddress,
        bool isEnable
    );
}
