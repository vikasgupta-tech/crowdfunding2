/* SUSU+ Token Contract Ver 5.5 */

// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interface/IERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./BasicSusuFund.sol";
import "./CentralRegistry.sol";
import "./interface/ISusumiPlusToken.sol";

contract SusumiPlusToken is ERC20, ReentrancyGuard, ISusumiPlusToken {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant WHITELISTED_CONTRACT_ROLE =
        keccak256("WHITELISTED_CONTRACT_ROLE");
    uint256 public MAX_TOKEN;
    uint256 public PERPETUAL_FUND_USDT_VALUE;
    uint256 public price;
    ITOKEN20 public USDT;
    CentralRegistry public centralRegistry;
    BasicSusuFund basicSusuFund;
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
        uint256 decimalFactors = (10 * decimals());
        MAX_TOKEN = 1_000_000_000_000 * decimalFactors;
        price = 100000; //0.001
        USDT = ITOKEN20(_USDT);
        perpetualFundRemainingTokens = (9500 * MAX_TOKEN) / 10000; //95% allocated to Perpetual Fund
        PERPETUAL_FUND_USDT_VALUE = 950000000 * 10 ** USDT.decimals();

        uint256 marketingFundRemainingTokens = ((700 * MAX_TOKEN) / 100000) *
            decimals();
        uint256 swappingFundRemainingTokens = ((300 * MAX_TOKEN) / 100000) *
            decimals();
        uint256 liquidityFundRemainingTokens = ((1000 * MAX_TOKEN) / 10000) *
            decimals();
        uint256 team_investorFundRemainingTokens = ((1500 * MAX_TOKEN) /
            100000) * decimals();
        uint256 reserveFundRemainingTokens = ((1500 * MAX_TOKEN) / 100000) *
            decimals();
        _mint(MARKETINGFUND, marketingFundRemainingTokens);
        _mint(SWAPPINGFUND, swappingFundRemainingTokens);
        _mint(LIQUIDITYFUND, liquidityFundRemainingTokens);
        _mint(TEAM_INVESTORFUND, team_investorFundRemainingTokens);
        _mint(RESERVEFUND, reserveFundRemainingTokens);
    }

    function mint(
        address _recipient,
        uint256 _amount,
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
            centralRegistry.whitelistedContracts(address(_basicSusuFund)),
            "Fund is not whitelisted"
        );

        _mint(_recipient, _amount);
        perpetualFundRemainingTokens -= _amount;

        updateReferencePrice();
    }

    function updateReferencePrice() internal {
        uint256 remainingTokens = perpetualFundRemainingTokens;
        price = PERPETUAL_FUND_USDT_VALUE / remainingTokens;
        emit ReferencePriceUpdated(price);
    }
    function burn(uint256 _amount) external {
        _burn(msg.sender, _amount);
        perpetualFundRemainingTokens -= _amount;
        updateReferencePrice();
    }
}
