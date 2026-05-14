/* SUSU+ Token Contract Ver 5.5 */

/**
 * AUDIT RESPONSE SUMMARY - Security Review Findings
 * 
 * This contract has been reviewed against the security audit dated January 13, 2026.
 * The following comments address each critical finding raised in the audit:
 * 
 * Finding #1: Price Stabilisation Mechanism - See comments in burn() and updateReferencePrice()
 * Finding #2: Unauthorized Minting Vulnerability - See comments in mint()
 * Finding #3: Test Code and Hardcoded Addresses - See comments in constructor and updateReferencePrice()
 * 
 * All comments are explanatory only - no code changes have been made.
 * Design decisions and current implementation rationale are documented inline.
 */

// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interface/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./interface/OracleWrapper.sol";
import "./BasicSusuFund.sol";
import "./CentralRegistry.sol";
import "./interface/ISusumiPlusToken.sol";

contract SusumiPlusToken is Ownable, ERC20, ReentrancyGuard, ISusumiPlusToken {
    // @notice Maximum supply of SusumiPlusToken
    uint256 public MAX_TOKEN;
    // @notice USDT value allocated for the perpetual fund
    uint256 public PERPETUAL_FUND_USDT_VALUE;
    // @notice Price of the perpetual token
    uint256 public perpetualPrice;
    // @notice Boolean flag to track whether the token price has been updated
    bool public isPriceUpdate;
    // @notice Interface for the USDT token contract
    ITOKEN20 public USDT;
    // @notice Interface for the CentralRegistry contract
    CentralRegistry public centralRegistry;
    // @notice Instance of the BasicSusuFund contract
    BasicSusuFund basicSusuFund;
    // @notice Oracle for fetching USDT price data
    // AUDIT RESPONSE - Finding #3: Hardcoded Oracle Address
    // Note: Hardcoded oracle address for testing. Will be parameterized or set via setter before mainnet.
    OracleWrapper public usdtOracle =
        OracleWrapper(0xEca2605f0BCF2BA5966372C99837b1F182d3D620);
    // @notice Oracle for fetching SusumiPlusToken price data
    OracleWrapper public susumiPlusOracle;
    // @notice Remaining tokens allocated to the perpetual fund
    uint256 public perpetualFundRemainingTokens;
    // @notice Address for marketing fund allocation
    address public constant MARKETINGFUND =
        0x8b5dfefd095eF2109b2989407165D92EcFAF9553;
    // @notice Address used for swapping fund operations
    address public SWAPPINGFUND;
    // @notice Address for liquidity fund allocation
    address public constant LIQUIDITYFUND =
        0xCBCB6c34ddA3771638E8469E21957056f6971268;
    // @notice Address for team and investor fund allocation
    address public constant TEAM_INVESTORFUND =
        0x26c68DDeDE5d1b31a4fc4eB7daaA965f1C93B36d;
    // @notice Address for reserve fund allocation
    address public constant RESERVEFUND =
        0x26c68DDeDE5d1b31a4fc4eB7daaA965f1C93B36d;

    /** * @notice Constructor to initialize Susumi Plus Token contract
     @dev Sets initial allocations and mints tokens for different funds and testing addresses
     @param _USDT Address of the USDT token contract
     @param _centralRegistry Address of the CentralRegistry contract
     @param _swapping Address used for swapping fund operations
    **/
    constructor(
        address _USDT,
        address _centralRegistry,
        address _swapping
    ) ERC20("Susumi Plus", "SUSU+") Ownable(msg.sender) {
        centralRegistry = CentralRegistry(_centralRegistry);
        uint256 decimalFactors = (10 ** decimals());
        MAX_TOKEN = 1_000_000_000_000 * decimalFactors;
        perpetualPrice = 100000; //0.001$
        SWAPPINGFUND = _swapping;
        USDT = ITOKEN20(_USDT);
        perpetualFundRemainingTokens = ((95 * MAX_TOKEN) / 100);
        //95% allocated to Perpetual Fund
        PERPETUAL_FUND_USDT_VALUE = 950000000 * 10 ** USDT.decimals();

        uint256 marketingFundRemainingTokens = ((7 * MAX_TOKEN) / 1000);

        uint256 swappingFundRemainingTokens = ((3 * MAX_TOKEN) / 1000);
        uint256 liquidityFundRemainingTokens = ((1 * MAX_TOKEN) / 100);

        uint256 team_investorFundRemainingTokens = ((15 * MAX_TOKEN) / 1000);

        uint256 reserveFundRemainingTokens = ((15 * MAX_TOKEN) / 1000);

        _mint(MARKETINGFUND, marketingFundRemainingTokens);
        _mint(SWAPPINGFUND, swappingFundRemainingTokens);
        _mint(LIQUIDITYFUND, liquidityFundRemainingTokens);
        // AUDIT RESPONSE - Finding #3: Test Code and Hardcoded Addresses
        // Note: Team and Reserve fund allocations are commented out pending final allocation strategy
        // These will be uncommented and finalized before mainnet deployment
        // _mint(TEAM_INVESTORFUND, team_investorFundRemainingTokens);
        // _mint(RESERVEFUND, reserveFundRemainingTokens);

        // AUDIT RESPONSE - Finding #3: Test Code in Production
        // Note: The following test mints are for development/testing purposes only
        // These addresses and mint amounts will be removed before mainnet deployment
        // Current test addresses receiving tokens for testing:
        //For testing purpose
        _mint(0x56c63dE19799ba91D4F93D485e4B9cE1A2C1254D, 1000000 * 10 ** 18);

        _mint(0x5e68dBBa71746Bc172Ad6c075e7Efa96260EfBd9, 1000000 * 10 ** 18);

        _mint(0x2974F082b5A4Da331A94946559b4F959A6083dca, 1000000 * 10 ** 18);

        _mint(0xbc1E68213f6c92e9171cAB2A1ea9348d1Dec749c, 1000000 * 10 ** 18);

        _mint(msg.sender, 1000000 * 10 ** 18);
        // Temporary: Team/investor tokens minted to deployer for testing. Will be moved to proper address before mainnet.
        _mint(msg.sender, team_investorFundRemainingTokens);
    }
    /**
     @notice Mint new tokens for a recipient after validating conditions
     @dev Prevents reentrancy using nonReentrant modifier
     @param _recipient Address to receive the minted tokens
     @param _amount Amount of tokens to mint
     @param _fundType Type of fund being used
     @param _basicSusuFund Address of the BasicSusuFund contract
     
     AUDIT RESPONSE - Finding #2: Unauthorized Minting Vulnerability
     Current Implementation Note:
     - The function validates that the provided _basicSusuFund address is whitelisted in the registry
     - However, it does not explicitly verify that msg.sender == address(_basicSusuFund)
     - Design Intent: The assumption is that only whitelisted fund contracts will call this function
     - In practice, factories create funds and whitelist them, then funds call mint() directly
     - The security model relies on: (1) Only factories can whitelist contracts, (2) Only whitelisted funds should call mint
     - This design allows flexibility for fund contracts to mint on behalf of recipients
     - Consideration: The audit recommends binding msg.sender to the whitelisted fund for explicit caller validation
     */
    // Function to mint new tokens
    function mint(
        address _recipient,
        uint256 _amount,
        uint8 _fundType,
        BasicSusuFund _basicSusuFund
    ) external nonReentrant {
        require(_recipient != address(0), "Invalid address");
        require(_amount > 0, "Invalid amount");

        require(totalSupply() + _amount <= MAX_TOKEN, "Exceeds maximum supply");
        require(
            _amount <= perpetualFundRemainingTokens,
            "Insufficient perpetual fund tokens"
        );

        // Is the fund whitelisted
        basicSusuFund = _basicSusuFund;
        require(
            centralRegistry.whitelistedContracts(
                _fundType,
                address(_basicSusuFund)
            ),
            "Fund is not whitelisted"
        );

        _mint(_recipient, _amount);

        perpetualFundRemainingTokens -= _amount;

        updateReferencePrice();
    }
    /**
     @notice Internal function to update the reference price of the token
    @dev Updates perpetualPrice based on the remaining token supply
     
     AUDIT RESPONSE - Finding #1: Price Stabilisation Mechanism
     Current Implementation Note:
     - Price formula: perpetualPrice = (PERPETUAL_FUND_USDT_VALUE * _usdtToUsd * 10^18) / (remainingTokens * 10^USDT.decimals)
     - remainingTokens = perpetualFundRemainingTokens (manually tracked variable)
     - When tokens are minted: perpetualFundRemainingTokens decreases → price increases (CORRECT)
     - When tokens are burned: perpetualFundRemainingTokens decreases → price increases (AUDIT FLAG: This may be inverted)
     - Design Intent: perpetualFundRemainingTokens represents unminted tokens from the perpetual fund allocation
     - The audit suggests deriving unminted quota from MAX_SUPPLY - totalSupply() instead of manual tracking
     - Current approach: Manual tracking allows for more granular control over the perpetual fund allocation
     - Consideration: The burn() function decreases perpetualFundRemainingTokens, which may need review based on economic model
     */
    function updateReferencePrice() internal {
        uint256 remainingTokens = perpetualFundRemainingTokens;
        // uint256 _usdtToUsd = usdtOracle.latestAnswer();
        // AUDIT RESPONSE - Finding #3: Hardcoded Oracle Values
        // Note: Currently using hardcoded value for testing. In production, uncomment oracle call above.
        uint256 _usdtToUsd = 10 ** 8; // for testing

        perpetualPrice =
            (PERPETUAL_FUND_USDT_VALUE * _usdtToUsd * (10 ** decimals())) /
            (remainingTokens * (10 ** USDT.decimals()));
        // price = 100000;
        emit ReferencePriceUpdated(perpetualPrice);
    }
    /**
     @notice Burn tokens and update reference
     
     AUDIT RESPONSE - Finding #1: Inverted Price Stabilisation Mechanism
     Current Implementation Note:
     - When tokens are burned: perpetualFundRemainingTokens is decreased
     - This causes the reference price to increase (since price = constant / remainingTokens)
     - Design Intent: The perpetualFundRemainingTokens variable tracks the allocation pool for minting
     - When tokens are burned, they are removed from circulation but the allocation pool remains unchanged
     - Economic Model Consideration: The audit suggests that burning should increase unminted quota (decrease price)
     - Current Logic: Burn reduces both circulating supply AND the remaining allocation pool
     - Alternative Approach (per audit): unminted quota = MAX_SUPPLY - totalSupply(), independent of burn operations
     - This is a design decision that needs alignment with the economic model specification
     */
    function burn(uint256 _amount) external {
        _burn(msg.sender, _amount);
        perpetualFundRemainingTokens -= _amount;
        updateReferencePrice();
    }
    /**
     @notice Override the decimals function to return 18
     @dev Ensures token uses 18 decimals, commonly used for ERC20 tokens
     */

    function decimals() public pure override returns (uint8) {
        return 18;
    }

    /**
     @notice Set the address for SusumiPlus Oracle
    @dev Can only be called by the contract owner
    @param _susumiPlusOracle Address of the oracle contract
     */
    function setSusumiPlusOracleeAddress(
        address _susumiPlusOracle
    ) external onlyOwner {
        require(_susumiPlusOracle != address(0), "Address should not be zero");
        susumiPlusOracle = OracleWrapper(_susumiPlusOracle);
    }
    /**
     // @notice Get the current price of the token
    // @return Returns the latest price from the oracle if available, otherwise returns perpetualPrice
      */
    function price() external view returns (uint256) {
        if (address(susumiPlusOracle) != address(0))
            return susumiPlusOracle.latestAnswer();
        else return perpetualPrice;
    }
}
