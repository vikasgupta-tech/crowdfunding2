/* SUSU+ Token Contract Ver 5.5 */

// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interface/IERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./interface/OracleWrapper.sol";
import "./BasicSusuFund.sol";
import "./CentralRegistry.sol";
import "./interface/ISusumiPlusToken.sol";
import "hardhat/console.sol";

contract SusumiPlusToken is
    AccessControl,
    ERC20,
    ReentrancyGuard,
    ISusumiPlusToken
{
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant WHITELISTED_CONTRACT_ROLE =
        keccak256("WHITELISTED_CONTRACT_ROLE");
    uint256 public MAX_TOKEN;
    uint256 public PERPETUAL_FUND_USDT_VALUE;
    uint256 public price;
    bool public isPriceUpdate;
    ITOKEN20 public USDT;
    CentralRegistry public centralRegistry;
    BasicSusuFund basicSusuFund;
    OracleWrapper public USDTOOracle =
        OracleWrapper(0xEca2605f0BCF2BA5966372C99837b1F182d3D620);
    uint256 public perpetualFundRemainingTokens;
    address public MARKETINGFUND = 0x8b5dfefd095eF2109b2989407165D92EcFAF9553;
    address public SWAPPINGFUND = 0x841D4927AF2518fb11337eFd6Ca3672B36876cb9;
    address public LIQUIDITYFUND = 0xCBCB6c34ddA3771638E8469E21957056f6971268;
    address public TEAM_INVESTORFUND =
        0x26c68DDeDE5d1b31a4fc4eB7daaA965f1C93B36d;
    address public RESERVEFUND = 0x26c68DDeDE5d1b31a4fc4eB7daaA965f1C93B36d;

    constructor(
        address _USDT,
        address _centralRegistry
    ) ERC20("Susumi Plus", "SUSU+") {
        centralRegistry = CentralRegistry(_centralRegistry);
        uint256 decimalFactors = (10 ** decimals());
        MAX_TOKEN = 1_000_000_000_000 * decimalFactors;
        price = 100000; //0.001$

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
        _mint(msg.sender,team_investorFundRemainingTokens);
    }

    function mint(
        address _recipient,
        uint256 _amount,
        uint8 _fundType,
        BasicSusuFund _basicSusuFund
    ) external nonReentrant {
        require(_recipient != address(0), "Invalid address");
        require(_amount > 0, "Invalid amount");
        console.log("totalSupply()", totalSupply());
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
        console.log(
            "perpetualFundRemainingTokens before  mint",
            perpetualFundRemainingTokens
        );
        _mint(_recipient, _amount);
        console.log("_recipient", _recipient);
        console.log("_amount", _amount);
        perpetualFundRemainingTokens -= _amount;
        console.log(
            "perpetualFundRemainingTokens",
            perpetualFundRemainingTokens
        );
        updateReferencePrice();
    }

    function updateReferencePrice() internal {
        uint256 remainingTokens = perpetualFundRemainingTokens;
        // uint256 _usdtToUsd = USDTOOracle.latestAnswer();
        uint256 _usdtToUsd = 10 ** 8; // for testing
        console.log("vikash ======addresss", address(this));

        console.log(
            "(PERPETUAL_FUND_USDT_VALUE * 10 ** decimals() * _usdtToUsd)",
            (PERPETUAL_FUND_USDT_VALUE * 10 ** decimals() * _usdtToUsd)/
            (remainingTokens * 10 ** USDT.decimals())
        );
        console.log("price ---------vikash-", price);

        price = ((PERPETUAL_FUND_USDT_VALUE * 10 ** decimals() * _usdtToUsd) /
            (remainingTokens * 10 ** USDT.decimals()));
        console.log("price ----------", price);
        // price = 100000;
        emit ReferencePriceUpdated(price);
    }
    function burn(uint256 _amount) external {
        _burn(msg.sender, _amount);
        perpetualFundRemainingTokens -= _amount;
        updateReferencePrice();
    }

    function setPrice(uint256 _price) external onlyRole(ADMIN_ROLE) {
        require(!isPriceUpdate, "Only one time price will update");
        price = _price;
        isPriceUpdate = true;
    }

    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
