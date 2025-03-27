// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

interface IInvestorPanel {
    event Staked(
        address indexed user,
        uint256 amount,
        uint256 userTotalStake,
        uint256 totalLockToken,
        uint128 unstakingCycle,
        uint128 rewardEligibilityCycle
    );

    event Cycle(
        uint256 currentStaked,
        uint256 totalRewardsDistributed,
        uint128 currentCycle,
        uint64 startDate,
        uint64 endDate
    );
    event Unstaked(
        address indexed user,
        uint256 userTotalStake,
        uint256 unStakeAmount,
        uint256 totalLockToken
    );
    event RewardDistributed(uint256 indexed cycle, uint256 totalReward);
    event RewardClaimed(address indexed user, uint256 cycle, uint256 amount);
    event EarningRewards(
        uint256 rewardAmount,
        uint128 cycle,
        uint8 fundType,
        bytes fundId
    );
}
