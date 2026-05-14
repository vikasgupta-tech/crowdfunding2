// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;
import "../BasicSusuFund.sol";
interface IBasicSusuFundFactory {
    event KeyFundParamsUpdated(
        uint256 minFundValue,
        uint256 maxFundValue,
        uint64 minSlots,
        uint64 maxSlots,
        uint64 tenor,
        uint64 vestingDays,
        uint64 susuValueMultiplier,
        uint64 platformFeePercentage,
        uint8 fundType,
        address FundTypeFactoryAddress,
        bool isNftRequired
    );

    event FundCreated(
        address newFund,
        BasicSusuFund oldFund,
        address creator,
        uint256 fundValue,
        uint64 referencePrice,
        uint64 tenor,
        uint64 vestingDays,
        uint8 fundType,
        string metadata,
        bytes uniqueId
    );

    event CreatorStake(
        address creator,
        address fundTypeFactoryAddress,
        uint256 stakingAmount,
        uint256 slotValueInUsd,
        uint256 lastSlotValueInUsd,
        uint256 slotValueInUsdt,
        uint256 lastSlotValueInUsdt,
        uint64 numSlots,
        uint64 stakingTime,
        bytes uniqueId
    );

    event EnableDisableFund(
        uint8 fundType,
        address FundTypeFactoryAddress,
        bool isEnable
    );

    event DonationReceived(
        address indexed fundAddress,
        address indexed donor,
        uint256 amount,
        uint256 susutokenAllocated,
        uint32 fundMatureVestingDays,
        uint8 fundType,
        bool isMature,
        bytes fundId
    );

    event NFTRoyaltyIdAndMetadata(
        address fundAddress,
        uint8 nftId,
        string metadata,
        bytes fundId
    );
    event RewardTokensRequested(address indexed recipient, uint256 amount);
    event RewardTokensDistributed(address indexed recipient, uint256 amount);
    event InitialStakeClaimed(address indexed recipient, uint256 amount);
    event NFTMetadataTagged(address indexed recipient, string metadata);
    event PlatformFeesDistributed(
        address indexed fundAddress,
        uint256 investorPanelAmount,
        uint256 operationsAmount,
        uint256 reserveAmount,
        uint256 gasTankAmount,
        uint256 nftRoyaltyAmount,
        uint8 fundType,
        bytes fundId
    );
    event GasFeePaid(address indexed user, uint256 amount);
    event PlatformFeePaid(address indexed user, uint256 amount);
    event FundMatured();
    event TerminatedFund(
        address indexed fundAddress,
        address indexed creator,
        uint64 terminationTime,
        bool fundTerminated,
        bytes fundId
    );

    event RelaunchFund(
        address indexed fundAddress,
        address indexed creator,
        uint64 relaunchTime,
        uint64 newTenor,
        bytes fundId
    );
    event CreatorClaimUSDT(
        address indexed fundAddress,
        address indexed creator,
        uint256 claimAmount,
        uint256 fees,
        uint256 claimAmountInUsd,
        uint256 feesInUsd,
        uint64 claimTime,
        bytes fundId
    );
    event CreatorWithdrawSUSUToken(
        address indexed fundAddress,
        address indexed creator,
        uint256 withdrawAmount,
        uint64 withdrawTime,
        bytes fundId
    );
    event DonorWithdrawUSDT(
        address indexed fundAddress,
        address indexed donor,
        uint256 donorWithdrawAmount,
        uint256 donorWithdrawSusuToken,
        uint64 withdrawTime,
        bytes fundId
    );

    event DonorClaimSusuToken(
        address indexed fundAddress,
        address indexed donor,
        uint256 claimAmount,
        uint64 claimTime,
        bytes fundId
    );

    event DonorDetailsUpdatedAtCreationTime(
        address indexed fundAddress,
        address indexed donor,
        uint256 donorUpdatedSusuAmount,
        bytes fundId
    );

    event DonorDetailsUpdatedAtTerminationTime(
        address indexed fundAddress,
        address indexed donor,
        uint256 donorUpdatedSusuToken,
        uint256 totalStakeSusuToken,
        uint256 extraSusuTokenFromWallet,
        bytes fundId
    );

    event BurnRewardToken(bytes fundId, uint256 burnAmount);

    event NftHolderReceivedRoyalty(
        address indexed nftHolder,
        uint256 royaltyAmount,
        bytes fundId
    );

    event OperationWalletReceivedRoyalty(
        address indexed operation,
        uint256 royaltyAmount,
        bytes fundId
    );
}
