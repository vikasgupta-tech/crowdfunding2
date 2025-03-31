// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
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

/**
 * @title InvestorPanel
 * @dev Manages staking, unstaking, and rewards distribution for SusuPlus token.
 * - Uses Chainlink Automation for automatic cycle management.
 * - Supports multi-cycle staking with dynamic rewards.
 * - Allows admin to configure cycle duration and perform emergency withdrawals.
 */

contract InvestorPanel is
    Initializable,
    AccessControlUpgradeable,
    ReentrancyGuardUpgradeable,
    IInvestorPanel,
    AutomationCompatible
{
    /// @notice Factory contract to create BasicSusuFund instances
    BasicSusuFundFactory public basicSusuFundFactory;
    // @notice Central registry to manage whitelist contracts
    CentralRegistry public centralRegistry;
    /// @notice USDT token interface
    ITOKEN20 public usdtToken;
    /// @notice Mapping to check if reward has been claimed for a specific cycle
    mapping(bytes => bool) public isRewardClaim;
    /// @notice Mapping to store user pending rewards
    mapping(address => uint256) public userPendingReward;
    /// @notice Mapping to manage user's stake limit
    mapping(address => uint8) public userStakeLimit;

    /// @notice Struct to store staking information for each user
    struct UserStake {
        uint256 totalStaked; // Total staked amount by the user
        uint256 previousRewards; // Accumulated rewards before the current cycle
        uint256 totalEarning; // Total claimed earnings by the user
        uint128 rewardEligibleCycle; // Cycle when rewards become eligible
        uint128 lastStakeOrClaimCycle; // Last cycle when stake or claim occurred
        uint128[] unStakingCycle; // Array of cycles when tokens will be unstaked
        mapping(uint128 => uint256) rewardEligibleCycleAmount; // Amount eligible for rewards in each cycle
        mapping(uint128 => uint256) unStakingCycleAmount; // Amount eligible for unstaking per cycle
    }

    /// @notice Struct to store cycle information
    struct StakingCycle {
        uint256 totalStaked; // Total staked amount in the cycle
        uint256 cycleTotalRewards; // Total rewards allocated to the cycle
        uint64 startDate; // Cycle start date
        uint64 endDate; // Cycle end date
    }
    /// @notice Total tokens locked in the contract
    uint256 public totalLockToken;

    /// @notice Total rewards distributed so far
    uint256 public totalRewardsDistributed;

    /// @notice Current active cycle
    uint128 public currentCycle;

    /// @notice Delay for the first cycle
    uint64 public FIRST_CYCLE_DELAY;

    /// @notice Duration of each cycle
    uint64 public CYCLE_DURATION;

    /// @notice Start time of the first cycle
    uint64 public firstCycleStartTime;

    /// @notice Maximum number of stakes allowed per user
    uint8 public stakeLimit;

    /// @notice Rewards distributed per cycle
    uint256 rewardPerCycle;

    /// @notice Admin role hash
    bytes32 public ADMIN_ROLE;

    /// @notice Mapping to store user stakes
    mapping(address => UserStake) public userStakeMapping;

    /// @notice Mapping to store cycle information
    mapping(uint128 => StakingCycle) public stakingCyclesMapping;

    /// @notice Mapping to track cycle-to-cycle reward per share
    mapping(uint128 => uint256) public cycleToCyclePerShareMapping;

    /// @dev Disables initializers to prevent re-initialization
    constructor() {
        _disableInitializers();
    }

    /**
     * @notice Initializes the contract with required parameters
     * @param _usdtToken Address of the USDT token
     * @param _centralRegistry Address of the central registry
     * @param _owner Address of the contract owner
     */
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

    /**
     * @dev Creates the first cycle and initializes it
     */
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

    /**
     * @dev Creates the next cycle after the current one ends
     */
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
        }
        cycleToCyclePerShareMapping[currentCycle] = rewardPerCycle;

        totalRewardsDistributed += _previousCycle.cycleTotalRewards;
        emit Cycle(
            _newCycle.totalStaked,
            totalRewardsDistributed,
            currentCycle,
            _newCycle.startDate,
            _newCycle.endDate
        );
    }

    /**
     * @notice Checks if upkeep is required
     * @return upkeepNeeded True if cycle needs to be created
     */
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

    /**
     * @notice Chainlink Keeper performs upkeep by creating a new cycle
     */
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
    /**
     * @notice Allows a user to stake tokens for a specified number of cycles
     * @param _amount Amount of tokens to stake
     * @param _noOfCycle Number of cycles for which to stake
     */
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

    /**
     * @notice Allows a user to unstake eligible tokens
     * @param _amount Amount to unstake
     */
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

        emit Unstaked(msg.sender, uStake.totalStaked, _amount, totalLockToken);
    }

    /**
     @notice Calculate the eligible unstake amount for a user based on the unstaking cycle.
 @param _user The address of the user whose unstake amount is being calculated.
 @return uint256 The amount that is eligible for unstaking.
     */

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
    /**
     @notice Update eligible unstake amount after claiming or reducing amount.
 @param _user The address of the user whose unstake amount is updated.
 @param _amount The amount being unstaked or adjusted.
     */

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

    /**
      @notice Claim accumulated rewards for the caller.
 @dev Rewards are transferred to the user's address.
 @dev Resets previous rewards and updates cycle information.
      */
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

    /**
   @notice Add rewards from a fund to the current staking cycle.
 @param _rewardAmount The amount of rewards to be distributed.
 @param _fundType The type of fund contributing the rewards.
 @param fundId Identifier of the contributing fund.
 @param _basicSusuFund Reference to the contributing BasicSusuFund contract.
   */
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

    /**
     @notice Calculate the total rewards earned by a user.
@param _user The address of the user.
 @return uint256 The total amount of rewards calculated.
     */
    function calculateTokenRewards(
        address _user
    ) public view returns (uint256) {
        UserStake storage uStake = userStakeMapping[_user];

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
            uint256 _lastCycleStake = uStake.totalStaked -
                uStake.rewardEligibleCycleAmount[currentCycle];

            if (currentCycle > uStake.rewardEligibleCycle)
                if (
                    _lastCycleStake >
                    uStake.rewardEligibleCycleAmount[uStake.rewardEligibleCycle]
                )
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
    /**
      @notice Internal function to calculate rewards between specified cycles.
 @param _firstCycleToConsider The first cycle to consider for rewards calculation.
 @param _lastCycleToConsider The last cycle to consider for rewards calculation.
 @param _userTotalStake The total stake of the user.
 @return uint256 The calculated reward amount.
    */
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

    /**
     @notice Get the total earning, pending rewards, and eligible unstake amount.
 @param _user The address of the user.
    **/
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

    /**
    @notice Retrieve the information of the current staking cycle.
 @return StakingCycle The current staking cycle's data.
    */
    function getCurrentCycleInfo() external view returns (StakingCycle memory) {
        return (stakingCyclesMapping[currentCycle]);
    }

    /**
     @notice Get the total lock token value and distributed rewards in USD.
 @return lockTokenInUsd The total value of locked tokens in USD.
 @return totalRewardsDistributedInUsd The total rewards distributed converted to USD.
     */
    function getTotalLockTokenAndDistributionInUsd()
        external
        view
        returns (uint256 lockTokenInUsd, uint256 totalRewardsDistributedInUsd)
    {
        lockTokenInUsd = ((totalLockToken *
            basicSusuFundFactory.getSusumiTokenPrice()) /
            (10 ** basicSusuFundFactory.susumiPlusToken().decimals()));
        return (
            lockTokenInUsd,
            basicSusuFundFactory.getUsdtToUsd(totalRewardsDistributed)
        );
    }
    /**
    @notice Transfer contract ownership to a new owner.
 @dev Only callable by an account with DEFAULT_ADMIN_ROLE.
 @param newOwner The address of the new owner.
    */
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

    /**
     @notice Emergency function to withdraw all tokens from the contract.
 @dev Only callable by an account with ADMIN_ROLE.
 @dev Prevents reentrancy attacks using nonReentrant modifier.
     */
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
    /**
     @notice Set the factory contract address.
 @dev Only callable by an account with ADMIN_ROLE.
 @param _basicSusuFundFactory The address of the new factory contract.
     */
    function setFacotryContract(
        BasicSusuFundFactory _basicSusuFundFactory
    ) external onlyRole(ADMIN_ROLE) {
        require(
            address(_basicSusuFundFactory) != address(0),
            "Invalid address: zero address"
        );
        basicSusuFundFactory = BasicSusuFundFactory(_basicSusuFundFactory);
    }
    /**
    @notice Set the delay for the first cycle.
 @dev Only callable by an account with ADMIN_ROLE.
 @param _FIRST_CYCLE_DELAY The duration of the first cycle delay.
    */
    function setFirstCycleDelay(
        uint64 _FIRST_CYCLE_DELAY
    ) external onlyRole(ADMIN_ROLE) {
        FIRST_CYCLE_DELAY = _FIRST_CYCLE_DELAY;
    }

    /**
     @notice Set the duration of each staking cycle.
 @dev Only callable by an account with ADMIN_ROLE.
 @param _CYCLE_DURATION The duration (in seconds) of each cycle.
     */
    function setCycleDuration(
        uint64 _CYCLE_DURATION
    ) external onlyRole(ADMIN_ROLE) {
        CYCLE_DURATION = _CYCLE_DURATION;
    }

    /**
     @notice Check if a given address is the contract owner.
 @param account The address to check.
 @return bool True if the account has the DEFAULT_ADMIN_ROLE, otherwise false.
     */
    function isOwner(address account) public view returns (bool) {
        return hasRole(DEFAULT_ADMIN_ROLE, account);
    }
}
