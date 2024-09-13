/*  Updated BasicSusuFund Contract */

// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;

interface IBasicSusuFund {
    event DonationReceived(
        address indexed donor,
        address indexed fundAddress,
        uint256 amount,
        uint8 fundType
    );
    event RewardTokensRequested(address indexed recipient, uint256 amount);
    event RewardTokensDistributed(address indexed recipient, uint256 amount);
    event InitialStakeClaimed(address indexed recipient, uint256 amount);
    event NFTMetadataTagged(address indexed recipient, string metadata);
    event PlatformFeesDistributed(
        uint256 investorPanelAmount,
        uint256 operationsAmount,
        uint256 reserveAmount,
        uint256 gasTankAmount,
        uint256 nftRoyaltyAmount
    );
    event GasFeePaid(address indexed user, uint256 amount);
    event PlatformFeePaid(address indexed user, uint256 amount);
    event FundMatured();
    event FundTerminated(
        address indexed fundAddress,
        address indexed creator,
        uint64 terminationTime,
        bool fundTerminated
    );

    event FundRelaunch(
        address indexed fundAddress,
        address indexed creator,
        uint64 relaunchTime
    );
    event ClaimCreatorUSDT(
        address indexed creator,
        address indexed fundAddress,
        uint256 claimAmount,
        uint256 fees
    );
    event ClaimCreatorSUSUToken(
        address indexed creator,
        address indexed fundAddress,
        uint256 claimAmount
    );
    event DonorClaimUSDT(
        address indexed donor,
        address indexed fundAddress,
        uint256 donorClaimAmount
    );
}
