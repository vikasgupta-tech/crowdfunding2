// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;
import "@chainlink/contracts/src/v0.8/automation/AutomationCompatible.sol";
import "./interface/IERC20.sol";
import "@openzeppelin/contracts-upgradeable/utils/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "./interface/IInvestorPanel.sol";
import "./libraries/TransferHelper.sol";
import {UtilityHelper} from "./libraries/UtilityHelper.sol";

import "./BasicSusuFundFactory.sol";
import "./CentralRegistry.sol";

import "./BasicSusuFund.sol";

contract InvestorPanel is
    Initializable,
    AccessControlUpgradeable,
    ReentrancyGuardUpgradeable,
    IInvestorPanel,
    AutomationCompatible
{
    BasicSusuFundFactory public basicSusuFundFactory;
    CentralRegistry public centralRegistry;
    ITOKEN20 public usdtToken;
    mapping(bytes => bool) public isRewardClaim;
    mapping(address => uint256) public userPendingReward;
    mapping(address => uint8) public userStakeLimit;

    // Struct to store staking information
    struct UserStake {
        uint256 totalStaked;
        uint256 previousRewards;
        uint256 totalEarning;
        uint128 rewardEligibleCycle;
        uint128 lastStakeOrClaimCycle;
        uint128[] unStakingCycle;
        mapping(uint128 => uint256) rewardEligibleCycleAmount;
        mapping(uint128 => uint256) unStakingCycleAmount;
    }

    // Struct to store cycle information
    struct StakingCycle {
        uint256 totalStaked;
        uint256 cycleTotalRewards;
        uint64 startDate;
        uint64 endDate;
    }
    uint256 public totalLockToken;
    uint256 public totalRewardsDistributed;
    uint128 public currentCycle;

    uint64 public FIRST_CYCLE_DELAY;
    uint64 public CYCLE_DURATION;
    uint64 public firstCycleStartTime;
    uint8 public stakeLimit;

    uint256 rewardPerCycle; //s
    bytes32 public ADMIN_ROLE;

    // Mapping of user address to their stakes
    mapping(address => UserStake) public userStakeMapping;

    // Mapping of cycle number to cycle information
    mapping(uint128 => StakingCycle) public stakingCyclesMapping;

    mapping(uint128 => uint256) public cycleToCyclePerShareMapping;

    constructor() {
        _disableInitializers();
    }

    function initialize(
        address _usdtToken,
        address _centralRegistry,
        address _owner
    ) external initializer {
        ADMIN_ROLE = keccak256("ADMIN_ROLE");
        _grantRole(ADMIN_ROLE, _owner);
        _grantRole(DEFAULT_ADMIN_ROLE, _owner);
        usdtToken = ITOKEN20(_usdtToken);
        centralRegistry = CentralRegistry(_centralRegistry);
        FIRST_CYCLE_DELAY = 10 minutes;
        CYCLE_DURATION = 15 minutes;
        firstCycleStartTime = uint64(block.timestamp + FIRST_CYCLE_DELAY);
        stakeLimit = 5;
    }

    function _createFirstCycle() internal {
        currentCycle++;
        StakingCycle storage newCycle = stakingCyclesMapping[currentCycle];
        newCycle.startDate = uint64(block.timestamp);
        newCycle.endDate = uint64(newCycle.startDate + CYCLE_DURATION);

        emit Cycle(
            newCycle.totalStaked,
            totalRewardsDistributed,
            currentCycle,
            newCycle.startDate,
            newCycle.endDate
        );
    }

    function _createNextCycle() internal {
        currentCycle++;

        StakingCycle storage _newCycle = stakingCyclesMapping[currentCycle];
        StakingCycle storage _previousCycle = stakingCyclesMapping[
            currentCycle - 1
        ];

        require(
            block.timestamp >= _previousCycle.endDate,
            "Cycle has not ended."
        );

        _newCycle.startDate = _previousCycle.endDate;
        _newCycle.endDate = uint64(
            uint256(_previousCycle.endDate) + CYCLE_DURATION
        );

        _newCycle.totalStaked += _previousCycle.totalStaked;

        if (_previousCycle.totalStaked == 0) {
            TransferHelper.safeApprove(
                address(usdtToken),
                basicSusuFundFactory.operationsWallet(),
                _previousCycle.cycleTotalRewards
            );
        } else {
            rewardPerCycle +=
                (_previousCycle.cycleTotalRewards *
                    10 ** basicSusuFundFactory.susumiPlusToken().decimals()) /
                _previousCycle.totalStaked;

            cycleToCyclePerShareMapping[currentCycle] = rewardPerCycle;
        }

       
        totalRewardsDistributed += _previousCycle.cycleTotalRewards;
        emit Cycle(
            _newCycle.totalStaked,
            totalRewardsDistributed,
            currentCycle,
            _newCycle.startDate,
            _newCycle.endDate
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
        StakingCycle storage currentCycleInfo = stakingCyclesMapping[
            currentCycle
        ];
        if (block.timestamp >= firstCycleStartTime && currentCycle == 0)
            upkeepNeeded = true;
        else upkeepNeeded = block.timestamp >= currentCycleInfo.endDate;
        return (upkeepNeeded, "");
    }

    // Chainlink Keeper performUpkeep function
    function performUpkeep(bytes calldata /* performData */) external override {
        StakingCycle memory currentCycleInfo = stakingCyclesMapping[
            currentCycle
        ];
        require(
            block.timestamp >= firstCycleStartTime,
            "Buffer time still in progress"
        );
        require(
            block.timestamp >= currentCycleInfo.endDate,
            "Current cycle still in progress."
        );

        if (block.timestamp >= firstCycleStartTime && currentCycle == 0)
            _createFirstCycle();
        else _createNextCycle();
    }

    function stake(uint256 _amount, uint128 _noOfCycle) external {
        uint128 _unStakingCycle;
        require(_amount > 0, "Amount must be greater than 0");
       
        require(userStakeLimit[msg.sender] < stakeLimit, "Stake limit reached");
        userStakeLimit[msg.sender]++;

        require(
            basicSusuFundFactory.susumiPlusToken().balanceOf(msg.sender) >=
                _amount,
            "User doesn't has enough balances."
        );
        require(
            basicSusuFundFactory.susumiPlusToken().allowance(
                msg.sender,
                address(this)
            ) >= _amount,
            "Allowance provided is low."
        );
        require(_noOfCycle > 0, "Number of cycles must be greater than zero");

        UserStake storage uStake = userStakeMapping[msg.sender];

        if (uStake.totalStaked > 0) {
            uStake.previousRewards += _calculateRewards(
                uStake.lastStakeOrClaimCycle,
                currentCycle,
                uStake.totalStaked
            );

          
        }
        stakingCyclesMapping[currentCycle + 1].totalStaked += _amount;
        _unStakingCycle = currentCycle + _noOfCycle + 1;

        uStake.totalStaked += _amount;
        uStake.lastStakeOrClaimCycle = currentCycle;
        uStake.rewardEligibleCycle = currentCycle + 1;
        uStake.rewardEligibleCycleAmount[currentCycle + 1] += _amount;
        if (uStake.unStakingCycleAmount[_unStakingCycle] == 0) {
            // Only push the cycle if it hasn't been added before
            uStake.unStakingCycle.push(_unStakingCycle);
        }
        uStake.unStakingCycleAmount[_unStakingCycle] += _amount;

        totalLockToken += _amount;

        TransferHelper.safeTransferFrom(
            address(basicSusuFundFactory.susumiPlusToken()),
            msg.sender,
            address(this),
            _amount
        );

        emit Staked(
            msg.sender,
            _amount,
            uStake.totalStaked,
            totalLockToken,
            _unStakingCycle,
            currentCycle + 1
        );
    }

    function unstake(uint256 _amount) external nonReentrant {
        address _user = msg.sender;
        uint256 _eligibleUnStakeAmount;
        UserStake storage uStake = userStakeMapping[_user];
        require(uStake.totalStaked > 0, "You are't an active user");
        require(
            _amount <= uStake.totalStaked,
            "Unstake amount exceeds total staked amount"
        );

        _eligibleUnStakeAmount = calculateEligibleUnstakeAmount(_user);

        require(
            _amount <= _eligibleUnStakeAmount,
            "Insufficient eligible amount for unstaking"
        );
       

        _eligibleAmountUpdate(msg.sender, _amount);
        //  claimRewards();
        uint256 _rewards = calculateTokenRewards(msg.sender);
        if (_rewards > 0) {
            uStake.previousRewards = 0;
            uStake.lastStakeOrClaimCycle = currentCycle;
            uStake.rewardEligibleCycle = currentCycle;
            uStake.totalEarning += _rewards;
            TransferHelper.safeTransfer(
                address(usdtToken),
                msg.sender,
                _rewards
            );

            emit RewardClaimed(msg.sender, (currentCycle - 1), _rewards);
        }

        uStake.previousRewards += calculateTokenRewards(msg.sender);
        uStake.totalStaked -= _amount;
        uStake.lastStakeOrClaimCycle = currentCycle;
        stakingCyclesMapping[currentCycle].totalStaked -= _amount;

        totalLockToken -= _amount;

        TransferHelper.safeTransfer(
            address(basicSusuFundFactory.susumiPlusToken()),
            _user,
            _amount
        );

        emit Unstaked(msg.sender, _amount, uStake.totalStaked, totalLockToken);
    }

    function calculateEligibleUnstakeAmount(
        address _user
    ) public view returns (uint256) {
        UserStake storage uStake = userStakeMapping[_user];
        uint256 _eligibleUnStakeAmount;
        if (uStake.totalStaked == 0) return 0;

        for (uint64 i = 0; i < uStake.unStakingCycle.length; i++) {
            if (currentCycle >= uStake.unStakingCycle[i]) {
                _eligibleUnStakeAmount += uStake.unStakingCycleAmount[
                    uStake.unStakingCycle[i]
                ];
            }
        }

        return _eligibleUnStakeAmount;
    }

    function _eligibleAmountUpdate(address _user, uint256 _amount) internal {
        UserStake storage uStake = userStakeMapping[_user];

        uint256 _eligibleAmount;
        uint256 i = 0;

        while (i < uStake.unStakingCycle.length) {
            uint128 currentKey = uStake.unStakingCycle[i];
            uint256 currentValue = uStake.unStakingCycleAmount[currentKey];

            // Skip if value is zero
            if (currentValue == 0) {
                i++;
                continue;
            }

            // Check if the current key is within the cycle
            if (currentKey <= currentCycle) {
                if (_amount >= currentValue) {
                    _eligibleAmount += currentValue;
                    _amount -= currentValue;
                    uStake.unStakingCycleAmount[currentKey] = 0;

                    uStake.unStakingCycle[i] = uStake.unStakingCycle[
                        uStake.unStakingCycle.length - 1
                    ];
                    uStake.unStakingCycle.pop();
                } else {
                    _eligibleAmount += _amount;
                    uStake.unStakingCycleAmount[currentKey] -= _amount;
                    break;
                }
            } else {
                i++;
            }
        }
    }

    function claimRewards() public nonReentrant {
        UserStake storage uStake = userStakeMapping[msg.sender];
        require(uStake.totalStaked > 0, "You aren't an active user");

        uint256 _rewards = calculateTokenRewards(msg.sender);
        require(_rewards > 0, "No rewards to claim.");
       
        uStake.previousRewards = 0;
        uStake.lastStakeOrClaimCycle = currentCycle;
        uStake.rewardEligibleCycle = currentCycle;
        uStake.totalEarning += _rewards;
        TransferHelper.safeTransfer(address(usdtToken), msg.sender, _rewards);

        emit RewardClaimed(msg.sender, (currentCycle - 1), _rewards);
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
        uint128 _currentCycle;
        //If rewards will came  in buffer time all rewards will goes to first cycle
        if (block.timestamp <= firstCycleStartTime)
            _currentCycle = currentCycle + 1;
        else _currentCycle = currentCycle;

        stakingCyclesMapping[_currentCycle].cycleTotalRewards += _rewardAmount;

       
        
        TransferHelper.safeTransferFrom(
            address(usdtToken),
            msg.sender,
            address(this),
            _rewardAmount
        );

        emit EarningRewards(_rewardAmount, currentCycle, _fundType, fundId);
    }

    function calculateTokenRewards(
        address _user
    ) public view returns (uint256) {
        UserStake storage uStake = userStakeMapping[_user];

        // if (
        //     uStake.totalStaked == 0 ||
        //     currentCycle <= 1 ||
        //     uStake.lastStakeOrClaimCycle == currentCycle
        // ) return 0;

        if (
            uStake.totalStaked == 0 ||
            currentCycle <= 1 ||
            uStake.lastStakeOrClaimCycle == currentCycle
        ) return uStake.previousRewards;

        uint256 _previousRewards;
        if (
            currentCycle > 2 &&
            uStake.lastStakeOrClaimCycle != uStake.rewardEligibleCycle
        ) {
            // console.log(
            //     "Values:::",
            //     uStake.totalStaked,
            //     uStake.rewardEligibleCycleAmount[currentCycle],
            //     uStake.rewardEligibleCycleAmount[uStake.rewardEligibleCycle]
            // );
            uint256 _lastCycleStake = uStake.totalStaked -
                uStake.rewardEligibleCycleAmount[currentCycle];
            // console.log("_lastCycleStake", _lastCycleStake);
            // console.log(
            //     "dddddddddddddddddddd",
            //     uStake.rewardEligibleCycleAmount[uStake.rewardEligibleCycle]
            // );
            // console.log(
            //     "current cycel",
            //     currentCycle,
            //     uStake.rewardEligibleCycle
            // );
            console.log(
                "dddddddddd",
                _lastCycleStake,
                uStake.rewardEligibleCycleAmount[uStake.rewardEligibleCycle]
            );
            if (currentCycle > uStake.rewardEligibleCycle)
                _lastCycleStake -= uStake.rewardEligibleCycleAmount[
                    uStake.rewardEligibleCycle
                ];
            _previousRewards = _calculateRewards(
                uStake.lastStakeOrClaimCycle,
                uStake.rewardEligibleCycle,
                _lastCycleStake
            );
        }

        uint256 _rewards = uStake.previousRewards +
            _previousRewards +
            _calculateRewards(
                uStake.rewardEligibleCycle,
                currentCycle,
                uStake.totalStaked -
                    uStake.rewardEligibleCycleAmount[currentCycle]
            );

        return _rewards;
    }

    function _calculateRewards(
        uint128 _firstCycleToConsider,
        uint128 _lastCycleToConsider,
        uint256 _userTotalStake
    ) internal view returns (uint256) {
        uint256 _rewardsFirst = cycleToCyclePerShareMapping[
            _firstCycleToConsider
        ];
        uint256 _rewardsLast = cycleToCyclePerShareMapping[
            _lastCycleToConsider
        ];
     
        return ((_userTotalStake * (_rewardsLast - _rewardsFirst)) /
            10 ** basicSusuFundFactory.susumiPlusToken().decimals());
    }

    function getUnstakeAmountPendingRewardsTotalEarning(
        address _user
    )
        external
        view
        returns (
            uint256 totalEarning,
            uint256 previousRewards,
            uint256 eligibleUnstakeAmount
        )
    {
        UserStake storage uStake = userStakeMapping[_user];
      
        return (
            uStake.totalEarning,
            calculateTokenRewards(_user),
            calculateEligibleUnstakeAmount(_user)
        );
    }

    function getCurrentCycleInfo() external view returns (StakingCycle memory) {
        return (stakingCyclesMapping[currentCycle]);
    }

    function transferOwnership(
        address newOwner
    ) public onlyRole(DEFAULT_ADMIN_ROLE) {
        require(
            newOwner != address(0),
            "The new owner cannot be the zero address."
        );
        _grantRole(DEFAULT_ADMIN_ROLE, newOwner);
        _revokeRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, newOwner);
        _revokeRole(ADMIN_ROLE, msg.sender);
    }

    // Emergency function to allow admin to withdraw all tokens in case of critical issues
    function emergencyWithdraw() external onlyRole(ADMIN_ROLE) nonReentrant {
        uint256 totalSusuPlusBalance = basicSusuFundFactory
            .susumiPlusToken()
            .balanceOf(address(this));
        uint256 totalUsdtBalance = usdtToken.balanceOf(address(this));

        TransferHelper.safeTransfer(
            address(basicSusuFundFactory.susumiPlusToken()),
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

    function isOwner(address account) public view returns (bool) {
        return hasRole(DEFAULT_ADMIN_ROLE, account);
    }
}
