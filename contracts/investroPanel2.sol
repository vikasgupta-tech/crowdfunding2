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

contract InvestorPanel2 is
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

    address user2;
    // Struct to store staking information
    struct UserStake {
        uint256 totalStaked; //staked
        uint256 userSNot; //s0
        uint256 previousRewards; //pending
        uint256 totalEarning;
        uint128 rewardEligibleCycle;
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

    uint128 public currentCycle;

    uint64 public FIRST_CYCLE_DELAY;
    uint64 public CYCLE_DURATION;
    uint64 public firstCycleStartTime;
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
        CYCLE_DURATION = 20 minutes;
        firstCycleStartTime = uint64(block.timestamp + FIRST_CYCLE_DELAY);
    }

    function _createFirstCycle() internal {
        currentCycle++;
        StakingCycle storage newCycle = stakingCyclesMapping[currentCycle];
        newCycle.startDate = uint64(block.timestamp);
        newCycle.endDate = uint64(newCycle.startDate + CYCLE_DURATION);

        emit Cycle(
            newCycle.totalStaked,
            currentCycle,
            newCycle.startDate,
            newCycle.endDate
        );
    }

    function createNextCycle() public {
        currentCycle++;
        StakingCycle storage newCycle = stakingCyclesMapping[currentCycle];
        StakingCycle storage previousCycle = stakingCyclesMapping[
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

        if (previousCycle.totalStaked == 0) {
            TransferHelper.safeApprove(
                address(basicSusuFundFactory.susumiPlusToken()),
                basicSusuFundFactory.operationsWallet(),
                previousCycle.cycleTotalRewards
            );
            if (newCycle.totalStaked > 0) {
                rewardPerCycle =
                    rewardPerCycle +
                    ((newCycle.cycleTotalRewards *
                        10 **
                            basicSusuFundFactory.susumiPlusToken().decimals()) /
                        (newCycle.totalStaked));
            }
        } else {
            rewardPerCycle =
                rewardPerCycle +
                ((previousCycle.cycleTotalRewards *
                    10 ** basicSusuFundFactory.susumiPlusToken().decimals()) /
                    (previousCycle.totalStaked));

            cycleToCyclePerShareMapping[currentCycle] = rewardPerCycle;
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
        StakingCycle storage currentCycleInfo = stakingCyclesMapping[
            currentCycle
        ];

        require(
            block.timestamp >= currentCycleInfo.endDate,
            "Current cycle still in progress."
        );
        if (block.timestamp >= firstCycleStartTime && currentCycle == 0)
            _createFirstCycle();
        else createNextCycle();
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

        UserStake storage uStake = userStakeMapping[_user];

        if (uStake.totalStaked > 0) {
            console.log("seconde staked ----------------");
            uStake.previousRewards += calculateTokenRewards(msg.sender);
            console.log("seconde staked ----------------");
        }
        // else uStake.userSNot = cycleToCyclePerShareMapping[currentCycle];
        //User stakes always goes to next cycle
        stakingCyclesMapping[currentCycle + 1].totalStaked += _amount;
        _unStakingCycle = (currentCycle + _noOfCycle + 1);
        _rewardEligibilityCycle = currentCycle + 1;

        uStake.totalStaked += _amount;
        uStake.rewardEligibleCycle = _rewardEligibilityCycle;
        uStake.rewardEligibleCycleAmount[_rewardEligibilityCycle] += _amount;
        uStake.unStakingCycle.push(_unStakingCycle);
        uStake.unStakingCycleAmount[_unStakingCycle] = _amount;
        uStake.userSNot = rewardPerCycle;

        TransferHelper.safeTransferFrom(
            address(basicSusuFundFactory.susumiPlusToken()),
            _user,
            address(this),
            _amount
        );

        console.log("tootalStaked", uStake.totalStaked);
        emit Staked(
            _user,
            _amount,
            uStake.totalStaked,
            _unStakingCycle,
            _rewardEligibilityCycle
        );
    }

    function unstake(uint256 _amount) external nonReentrant {
        address _user = msg.sender;
        uint256 _eligibleUnStakeAmount;
        UserStake storage uStake = userStakeMapping[_user];
        require(uStake.totalStaked > 0, "You are't active user");
        require(
            _amount <= uStake.totalStaked,
            "Unstake amount exceeds total staked amount"
        );

        _eligibleUnStakeAmount = calculateEligibleUnstakeAmount(_user);
        console.log("_eligibleUnStakeAmount", _eligibleUnStakeAmount);
        require(
            _amount <= _eligibleUnStakeAmount,
            "Insufficient eligible amount for unstaking"
        );
        uStake.previousRewards += calculateTokenRewards(msg.sender);
        uStake.totalStaked -= _amount;
        uStake.userSNot = rewardPerCycle;
        stakingCyclesMapping[currentCycle].totalStaked -= _amount;

        TransferHelper.safeTransfer(
            address(basicSusuFundFactory.susumiPlusToken()),
            _user,
            _amount
        );

        emit Unstaked(msg.sender, _amount, uStake.totalStaked);
    }

    function calculateEligibleUnstakeAmount(
        address _user
    ) public view returns (uint256) {
        UserStake storage uStake = userStakeMapping[_user];
        uint256 _nonEligibleUnStakeAmount;
        if (uStake.totalStaked == 0) return 0;

        for (uint64 i = 0; i < uStake.unStakingCycle.length; i++) {
            if (currentCycle < uStake.unStakingCycle[i]) {
                _nonEligibleUnStakeAmount += uStake.unStakingCycleAmount[
                    uStake.unStakingCycle[i]
                ];
            }
        }

        return uStake.totalStaked - _nonEligibleUnStakeAmount;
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
            uStake.previousRewards,
            calculateEligibleUnstakeAmount(_user)
        );
    }

    function claimRewards() external nonReentrant {
        address _user = msg.sender;
        UserStake storage uStake = userStakeMapping[_user];
        require(uStake.totalStaked > 0, "You aren't an active user");

        uint256 _rewards = calculateTokenRewards(_user);
        require(_rewards > 0, "No rewards to claim.");
        console.log("_rewards", _rewards);
        uStake.userSNot = rewardPerCycle;
        uStake.previousRewards = 0;
        uStake.totalEarning += _rewards;
        // Transfer USDT rewards to user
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
        // console.log("earningRewardsInCycles --------->", _rewardAmount);
        emit EarningRewards(_rewardAmount, currentCycle, _fundType, fundId);
    }

    function calculateTokenRewards(
        address _user
    ) public view returns (uint256) {
        UserStake storage uStake = userStakeMapping[_user];
        uint128 _userRewardEligibleCycle = uStake.rewardEligibleCycle;
        uint256 _userTotalStake;
        uint256 _userSNot;

        // if (userStakeMapping[_user].totalStaked > 0) {
        //     // if (uStake.isFirstTime) {
        //     //     _userSNot = cycleToCyclePerShareMapping[
        //     //         uStake.firstEligibleCycle
        //     //     ];
        //     // } else {
        //     //     _userSNot = cycleToCyclePerShareMapping[uStake.lastClaimCycle];
        //     // }
        // } else {
        //     return 0;
        // }

        _userSNot = uStake.userSNot;

        //If current cycle 0,1 or user staked 0 then rewards will be 0
        if (uStake.totalStaked == 0 || currentCycle <= 1) return 0;

        if (_userRewardEligibleCycle <= (currentCycle - 1))
            _userTotalStake = uStake.totalStaked;
        else
            _userTotalStake =
                uStake.totalStaked -
                uStake.rewardEligibleCycleAmount[_userRewardEligibleCycle];
        uint256 _rewards = uStake.previousRewards +
            ((_userTotalStake * (rewardPerCycle - _userSNot)) /
                10 ** basicSusuFundFactory.susumiPlusToken().decimals());

        return _rewards;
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
