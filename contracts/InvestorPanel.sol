// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;
import "@chainlink/contracts/src/v0.8/automation/AutomationCompatible.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./interface/IInvestorPanel.sol";
import "./libraries/TransferHelper.sol";
import {UtilityHelper} from "./libraries/UtilityHelper.sol";
import "./SusumiPlusToken.sol"; // Ensure this is the correct path to the SusumiPlusToken contract
import "./BasicSusuFundFactory.sol";
import "./CentralRegistry.sol";

import "./BasicSusuFund.sol";

contract InvestorPanel is
    ReentrancyGuard,
    AccessControl,
    IInvestorPanel,
    AutomationCompatible
{
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    SusumiPlusToken public susumiPlusToken;
    BasicSusuFundFactory public basicSusuFundFactory;
    CentralRegistry public centralRegistry;
    IERC20 public usdtToken;
    mapping(bytes => bool) public isRewardClaim;
    // Struct to store staking information
    struct userStake {
        uint256 totalStaked;
        uint128[] unStakingCycle;
        mapping(uint128 => uint256) unStakingCycleAmount;
        bool isActive;
    }

    // Struct to store cycle information
    struct stakingCycle {
        uint256 totalStaked;
        uint256 cycleTotalRewards;
        uint64 startDate;
        uint64 endDate;
        bool isDistributed;
        mapping(address => bool) hasClaimedReward;
        mapping(address => uint256) userTotalStaked;
    }

    uint128 public currentCycle;

    uint64 public FIRST_CYCLE_DELAY = 5 minutes;
    uint64 public CYCLE_DURATION = 10 minutes;
    bool public isFirstCycle = true;

    // Mapping of user address to their stakes
    mapping(address => userStake) public userStakeMapping;

    // Mapping of cycle number to cycle information
    mapping(uint128 => stakingCycle) public stakingCyclesMapping;

    constructor(address _usdtToken, address _centralRegistry) {
        _grantRole(ADMIN_ROLE, msg.sender);
        usdtToken = IERC20(_usdtToken);
        centralRegistry = CentralRegistry(_centralRegistry);
        _createFirstCycle();
    }

    function _createFirstCycle() internal {
        currentCycle = 1;
        stakingCycle storage newCycle = stakingCyclesMapping[currentCycle];
        newCycle.startDate = uint64(block.timestamp + FIRST_CYCLE_DELAY);
        newCycle.endDate = uint64(block.timestamp + CYCLE_DURATION);
        newCycle.totalStaked = 0;
        newCycle.isDistributed = false;
        emit Cycle(
            newCycle.totalStaked,
            currentCycle,
            newCycle.startDate,
            newCycle.endDate
        );
    }

    function _createNextCycle() public {
        currentCycle++;
        stakingCycle storage newCycle = stakingCyclesMapping[currentCycle];
        stakingCycle storage previousCycle = stakingCyclesMapping[
            currentCycle - 1
        ];
        require(
            block.timestamp >= previousCycle.endDate,
            "Cycle has not ended."
        );
        newCycle.startDate = previousCycle.endDate;
        newCycle.endDate = uint64(
            uint256(previousCycle.endDate) + CYCLE_DURATION
        );
        newCycle.totalStaked += previousCycle.totalStaked;
        previousCycle.isDistributed = true;

        if (previousCycle.totalStaked == 0) {
            TransferHelper.safeApprove(
                address(basicSusuFundFactory.susumiPlusToken()),
                basicSusuFundFactory.operationsWallet(),
                previousCycle.cycleTotalRewards
            );
        }
        emit Cycle(
            newCycle.totalStaked,
            currentCycle,
            newCycle.startDate,
            newCycle.endDate
        );
    }

    // Chainlink Keeper checkUpkeep function
    function checkUpkeep(
        bytes calldata /* checkData */
    )
        external
        view
        override
        returns (bool upkeepNeeded, bytes memory /* performData */)
    {
        stakingCycle storage currentCycleInfo = stakingCyclesMapping[
            currentCycle
        ];
        upkeepNeeded = block.timestamp >= currentCycleInfo.endDate;
        return (upkeepNeeded, "");
    }

    // Chainlink Keeper performUpkeep function
    function performUpkeep(bytes calldata /* performData */) external override {
        stakingCycle storage currentCycleInfo = stakingCyclesMapping[
            currentCycle
        ];

        if (block.timestamp >= currentCycleInfo.endDate) {
            if (isFirstCycle) {
                isFirstCycle = false;
            }
            _createNextCycle();
        }
    }

    function stake(uint256 _amount, uint128 _noOfCycle) external nonReentrant {
        address _user = msg.sender;
        uint128 _unStakingCycle;
        uint128 _rewardEligibilityCycle;
        require(_amount > 0, "Amount must be greater than 0");
        require(
            basicSusuFundFactory.susumiPlusToken().balanceOf(_user) >= _amount,
            "User doesn't has enough balances."
        );
        require(
            basicSusuFundFactory.susumiPlusToken().allowance(
                _user,
                address(this)
            ) >= _amount,
            "Allowance provided is low."
        );
        require(_noOfCycle > 0, "Number of cycles must be greater than zero");

        //If current cycle is first cycle and user staked before first cycles
        if (block.timestamp < stakingCyclesMapping[1].startDate) {
            _unStakingCycle = _noOfCycle + 1;
            stakingCyclesMapping[1].totalStaked += _amount;
            _rewardEligibilityCycle = currentCycle;
        } else {
            _unStakingCycle = (currentCycle + _noOfCycle + 1);
            stakingCyclesMapping[currentCycle + 1].totalStaked += _amount;
            _rewardEligibilityCycle = currentCycle + 1;
        }

        userStake storage uStake = userStakeMapping[_user];
        uStake.totalStaked += _amount;
        uStake.unStakingCycle.push(_unStakingCycle);
        uStake.unStakingCycleAmount[_unStakingCycle] = _amount;
        uStake.isActive = true;

        TransferHelper.safeTransferFrom(
            address(basicSusuFundFactory.susumiPlusToken()),
            _user,
            address(this),
            _amount
        );

        emit Staked(_user, _amount, _unStakingCycle, _rewardEligibilityCycle);
    }

    function unStake(uint256 _amount) external nonReentrant {
        address _user = msg.sender;
        uint256 _eligibleUnStakeAmount;
        uint256 _nonEligibleUnStakeAmount;
        userStake storage uStake = userStakeMapping[_user];
        require(uStake.isActive, "You are't active user");
        require(
            _amount <= uStake.totalStaked,
            "Unstake amount exceeds total staked amount"
        );
        for (uint64 i = 1; i <= uStake.unStakingCycle.length; i++) {
            if (currentCycle < uStake.unStakingCycle[i]) {
                _nonEligibleUnStakeAmount += uStake.unStakingCycleAmount[
                    uStake.unStakingCycle[i]
                ];
            }
        }
        _eligibleUnStakeAmount = uStake.totalStaked - _nonEligibleUnStakeAmount;
        require(
            _amount <= _eligibleUnStakeAmount,
            "Insufficient eligible amount for unstaking"
        );
        uStake.totalStaked -= _amount;

        emit Unstaked(msg.sender, _amount, uStake.totalStaked);
    }

    // function distributeRewards(
    //     uint256 _cycle,
    //     uint256 _rewardAmount
    // ) external onlyRole(ADMIN_ROLE) {
    //     stakingCycle storage cycle = stakingCycles[_cycle];

    //     require(!cycle.isDistributed, "Rewards already distributed");
    //     require(block.timestamp >= cycle.endDate, "Cycle not ended");
    //     require(_rewardAmount > 0, "Reward must be greater than 0");

    //     // Transfer USDT rewards to contract
    //     require(
    //         usdtToken.transferFrom(msg.sender, address(this), _rewardAmount),
    //         "Reward transfer failed"
    //     );

    //     cycle.totalRewards = _rewardAmount;
    //     cycle.isDistributed = true;

    //     emit RewardDistributed(_cycle, _rewardAmount);
    // }

    function claimReward(
        uint256 _reward,
        bytes memory _transactionId,
        bytes memory _signature
    ) external nonReentrant {
        address _user = msg.sender;
        userStake storage uStake = userStakeMapping[_user];
        require(uStake.isActive, "You are't active user");
        require(!isRewardClaim[_transactionId], "Rewards already claim");
        bytes32 message = UtilityHelper.prefixed(
            keccak256(
                abi.encodePacked(_user, _reward, block.chainid, _transactionId)
            )
        );

        require(
            UtilityHelper.recoverSigner(message, _signature) ==
                basicSusuFundFactory.signer(),
            "INVALID SIGNER !"
        );
        isRewardClaim[_transactionId] = true;
        // Transfer USDT rewards to user
        TransferHelper.safeTransfer(
            address(basicSusuFundFactory.susumiPlusToken()),
            msg.sender,
            _reward
        );

        emit RewardClaimed(msg.sender, (currentCycle - 1), _reward);
    }

    function earningRewardsInCycles(
        uint256 _rewardAmount,
        uint8 _fundType,
        bytes memory fundId,
        BasicSusuFund _basicSusuFund
    ) external nonReentrant {
        require(
            centralRegistry.whitelistedContracts(
                _fundType,
                address(_basicSusuFund)
            ),
            "Contract is not whitelisted"
        );

        stakingCyclesMapping[currentCycle].cycleTotalRewards += _rewardAmount;

        TransferHelper.safeTransferFrom(
            address(basicSusuFundFactory.susumiPlusToken()),
            msg.sender,
            address(this),
            _rewardAmount
        );
        emit EarningRewards(_rewardAmount, currentCycle, _fundType, fundId);
    }

    // function getEligibleStakeAmount(
    //     address _user,
    //     uint256 _cycleStart,
    //     uint256 _cycleEnd
    // ) public view returns (uint256) {
    //     uint256 totalEligible = 0;

    //     for (uint256 i = 0; i < userStakes[_user].length; i++) {
    //         Stake memory stake = userStakes[_user][i];

    //         if (
    //             stake.isActive &&
    //             stake.stakingDate <= _cycleEnd - DISTRIBUTION_CUTOFF &&
    //             stake.unstakingDate >= _cycleEnd
    //         ) {
    //             totalEligible = totalEligible.add(stake.amount);
    //         }
    //     }

    //     return totalEligible;
    // }

    // function getUserStakes(
    //     address _user
    // ) external view returns (Stake[] memory) {
    //     return userStakes[_user];
    // }

    function getCurrentCycleInfo()
        external
        view
        returns (
            uint256 startDate,
            uint256 endDate,
            uint256 totalStaked,
            uint256 totalRewards,
            bool isDistributed
        )
    {
        stakingCycle storage cycle = stakingCyclesMapping[currentCycle];
        return (
            cycle.startDate,
            cycle.endDate,
            cycle.totalStaked,
            cycle.cycleTotalRewards,
            cycle.isDistributed
        );
    }

    // Emergency function to allow admin to withdraw all tokens in case of critical issues
    function emergencyWithdraw() external onlyRole(ADMIN_ROLE) nonReentrant {
        uint256 totalSusuPlusBalance = basicSusuFundFactory
            .susumiPlusToken()
            .balanceOf(address(this));
        uint256 totalUsdtBalance = usdtToken.balanceOf(address(this));

        TransferHelper.safeTransfer(
            address(susumiPlusToken),
            msg.sender,
            totalSusuPlusBalance
        );
        TransferHelper.safeTransfer(
            address(usdtToken),
            msg.sender,
            totalUsdtBalance
        );
    }

    function setFacotryContract(
        BasicSusuFundFactory _basicSusuFundFactory
    ) external onlyRole(ADMIN_ROLE) {
        basicSusuFundFactory = BasicSusuFundFactory(_basicSusuFundFactory);
    }

    function setFirstCycleDelay(
        uint64 _FIRST_CYCLE_DELAY
    ) external onlyRole(ADMIN_ROLE) {
        FIRST_CYCLE_DELAY = _FIRST_CYCLE_DELAY;
    }
    function setCycleDuration(
        uint64 _CYCLE_DURATION
    ) external onlyRole(ADMIN_ROLE) {
        CYCLE_DURATION = _CYCLE_DURATION;
    }
}
