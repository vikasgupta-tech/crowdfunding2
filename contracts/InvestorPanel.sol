// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./SusumiPlusToken.sol"; // Ensure this is the correct path to the SusumiPlusToken contract

contract InvestorPanel is AccessControl, ReentrancyGuard {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    IERC20 public susumiPlusToken;
    IERC20 public usdtToken;

    uint256 public minLockAmount = 1e6 * 1e18; // 1 Million SUSU+ Tokens (assuming 18 decimals)
    uint256 public constant cycleDuration = 30 days;
    uint256 public lastDistributionTime;

    struct Lock {
        uint256 amount;
        uint256 lockTime;
        uint256 lockPeriod;
    }

    struct Tier {
        uint256 multiplier;
        uint256 duration;
    }

    mapping(address => Lock) public lockedTokens;
    mapping(uint256 => Tier) public tiers;

    address[] lockedTokenAddresses;

    event TokensLocked(
        address indexed user,
        uint256 amount,
        uint256 lockPeriod
    );
    event EarningsDistributed(uint256 totalEarnings, uint256 timestamp);

    constructor(address _susumiPlusToken, address _usdtToken) {
        _grantRole(ADMIN_ROLE, msg.sender);

        susumiPlusToken = IERC20(_susumiPlusToken);
        usdtToken = IERC20(_usdtToken);

        // Initialize tier multipliers
        tiers[1] = Tier(1, 30 days); // Tier 1: 1x multiplier, 1 month
        tiers[2] = Tier(12, 90 days); // Tier 2: 1.2x multiplier, 3 months
        tiers[3] = Tier(15, 180 days); // Tier 3: 1.5x multiplier, 6 months
        tiers[4] = Tier(20, 365 days); // Tier 4: 2x multiplier, 1 year
        tiers[5] = Tier(30, 730 days); // Tier 5: 3x multiplier, 2 years

        lastDistributionTime = block.timestamp;
    }

    // Function to lock SUSU+ tokens for a specified period
    function lockTokens(uint256 _amount, uint256 _tier) external nonReentrant {
        address _user=msg.sender;
        require(
            susumiPlusToken.balanceOf(_user) >= _amount,
            "User doesn't has enough balances."
        );
        require(
            susumiPlusToken.allowance(_user, address(this))>=_amount,
            "Allowance provided is low."
        );
        require(_amount >= minLockAmount, "Amount below minimum lock threshold");
        require(tiers[_tier].duration > 0, "Invalid lock period");

        susumiPlusToken.transferFrom(_user, address(this), _amount);

        lockedTokens[_user] = Lock({
            amount: _amount,
            lockTime: block.timestamp,
            lockPeriod: tiers[_tier].duration
        });

        lockedTokenAddresses.push(_user);

        emit TokensLocked(_user, _amount, tiers[_tier].duration);
    }

    // Function to distribute earnings to all eligible users
    function distributeEarnings() external onlyRole(ADMIN_ROLE) nonReentrant {
        require(
            block.timestamp >= lastDistributionTime + cycleDuration,
            "Cycle not yet complete"
        );

        uint256 totalEarnings = usdtToken.balanceOf(address(this));
        uint256 totalEligible = 0;

        /*

        // Calculate total eligible tokens
        for (uint256 i = 0; i < lockedTokens.length; i++) {
            if (block.timestamp >= lockedTokens[i].lockTime + cycleDuration) {
                totalEligible += lockedTokens[i].amount * tiers[lockedTokens[i].lockPeriod].multiplier;
            }
        }

        // Distribute earnings proportionally
        for (uint256 i = 0; i < lockedTokens.length; i++) {
            if (block.timestamp >= lockedTokens[i].lockTime + cycleDuration) {
                uint256 share = (lockedTokens[i].amount * tiers[lockedTokens[i].lockPeriod].multiplier * totalEarnings) / totalEligible;
                usdtToken.transfer(i, share);
            }
        }

        */

        // Calculate total eligible tokens
        address j;
        for (uint256 i = 0; i < lockedTokenAddresses.length; i++) {
            j = lockedTokenAddresses[i];
            if (block.timestamp >= lockedTokens[j].lockTime + cycleDuration) {
                totalEligible +=
                    lockedTokens[j].amount *
                    tiers[lockedTokens[j].lockPeriod].multiplier;
            }
        }

        // Distribute earnings proportionally
        for (uint256 i = 0; i < lockedTokenAddresses.length; i++) {
            j = lockedTokenAddresses[i];
            if (block.timestamp >= lockedTokens[j].lockTime + cycleDuration) {
                uint256 share = (lockedTokens[j].amount *
                    tiers[lockedTokens[j].lockPeriod].multiplier *
                    totalEarnings) / totalEligible;
                usdtToken.transfer(j, share);
            }
        }

        lastDistributionTime = block.timestamp;

        emit EarningsDistributed(totalEarnings, block.timestamp);
    }

    // Admin function to update the minimum lock amount
    function updateMinLockAmount(
        uint256 newMinLockAmount
    ) external onlyRole(ADMIN_ROLE) {
        minLockAmount = newMinLockAmount;
    }

    // Admin function to update the tier multipliers and durations
    function updateTier(
        uint256 tier,
        uint256 newMultiplier,
        uint256 newDuration
    ) external onlyRole(ADMIN_ROLE) {
        require(newDuration > 0, "Duration must be greater than zero");
        tiers[tier] = Tier(newMultiplier, newDuration);
    }

    // Emergency function to allow admin to withdraw all tokens in case of critical issues
    function emergencyWithdraw() external onlyRole(ADMIN_ROLE) nonReentrant {
        uint256 totalSusuPlusBalance = susumiPlusToken.balanceOf(address(this));
        uint256 totalUsdtBalance = usdtToken.balanceOf(address(this));

        susumiPlusToken.transfer(msg.sender, totalSusuPlusBalance);
        usdtToken.transfer(msg.sender, totalUsdtBalance);
    }

    // Function to check if a user is eligible for the current distribution cycle
    function isEligible(address user) public view returns (bool) {
        Lock memory userLock = lockedTokens[user];
        return block.timestamp >= userLock.lockTime + cycleDuration;
    }

    // Function to retrieve a user's locked token information
    function getLockedTokens(
        address user
    ) public view returns (uint256, uint256, uint256) {
        Lock memory userLock = lockedTokens[user];
        return (userLock.amount, userLock.lockTime, userLock.lockPeriod);
    }
}
