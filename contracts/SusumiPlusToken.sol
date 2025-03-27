/* SUSU+ Token Contract Ver 5.5 */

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
import "hardhat/console.sol";

contract SusumiPlusToken is Ownable, ERC20, ReentrancyGuard, ISusumiPlusToken {
    // Define roles for access control
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    // Token supply and price related variables
    uint256 public MAX_TOKEN;
    uint256 public PERPETUAL_FUND_USDT_VALUE;
    uint256 public perpetualPrice;
    bool public isPriceUpdate;
    // External contract interfaces
    ITOKEN20 public USDT;
    CentralRegistry public centralRegistry;
    BasicSusuFund basicSusuFund;
    OracleWrapper public USDTOOracle =
        OracleWrapper(0xEca2605f0BCF2BA5966372C99837b1F182d3D620);
    OracleWrapper public SusumiOracle;
    // Token allocation variables
    uint256 public perpetualFundRemainingTokens;
    address public constant MARKETINGFUND =
        0x8b5dfefd095eF2109b2989407165D92EcFAF9553;
    address public SWAPPINGFUND;
    address public constant LIQUIDITYFUND =
        0xCBCB6c34ddA3771638E8469E21957056f6971268;
    address public constant TEAM_INVESTORFUND =
        0x26c68DDeDE5d1b31a4fc4eB7daaA965f1C93B36d;
    address public constant RESERVEFUND =
        0x26c68DDeDE5d1b31a4fc4eB7daaA965f1C93B36d;

    // Constructor to initialize the contract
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
        // _mint(TEAM_INVESTORFUND, team_investorFundRemainingTokens);
        // _mint(RESERVEFUND, reserveFundRemainingTokens);

        //For testing purpose
        _mint(0x56c63dE19799ba91D4F93D485e4B9cE1A2C1254D, 1000000 * 10 ** 18);

        _mint(0x5e68dBBa71746Bc172Ad6c075e7Efa96260EfBd9, 1000000 * 10 ** 18);

        _mint(0x2974F082b5A4Da331A94946559b4F959A6083dca, 1000000 * 10 ** 18);

        _mint(0xbc1E68213f6c92e9171cAB2A1ea9348d1Dec749c, 1000000 * 10 ** 18);

        _mint(msg.sender, 1000000 * 10 ** 18);
        _mint(msg.sender, team_investorFundRemainingTokens);
    }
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
    // Internal function to update the reference price
    function updateReferencePrice() internal {
        uint256 remainingTokens = perpetualFundRemainingTokens;
        // uint256 _usdtToUsd = USDTOOracle.latestAnswer();
        uint256 _usdtToUsd = 10 ** 8; // for testing

        perpetualPrice =
            (PERPETUAL_FUND_USDT_VALUE * _usdtToUsd * (10 ** decimals())) /
            (remainingTokens * (10 ** USDT.decimals()));
        // price = 100000;
        emit ReferencePriceUpdated(perpetualPrice);
    }
    // Function to burn tokens
    function burn(uint256 _amount) external {
        _burn(msg.sender, _amount);
        perpetualFundRemainingTokens -= _amount;
        updateReferencePrice();
    }
    // Function to set the price manually (only callable by the owner)
    function setPrice(uint256 _perpetualPrice) external onlyOwner {
        require(!isPriceUpdate, "Only one time price will update");
        perpetualPrice = _perpetualPrice;
        isPriceUpdate = true;
    }

    // Override the decimals function to return 18
    function decimals() public pure override returns (uint8) {
        return 18;
    }

    function SetSusumiOracleAddress(address _SusumiOracle) external onlyOwner {
        SusumiOracle = OracleWrapper(_SusumiOracle);
    }
    function price() external view returns (uint256) {
        if (address(SusumiOracle) != address(0))
            return SusumiOracle.latestAnswer();
        else return perpetualPrice;
    }
}
