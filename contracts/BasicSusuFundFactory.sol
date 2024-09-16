// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
// import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./interface/IBasicSusuFundFactory.sol";
import "./interface/OracleWrapper.sol";
import "./libraries/BasicSusuFundFactoryLib.sol";
import "./libraries/TransferHelper.sol";
import "./BasicSusuFund.sol";
import "./SusumiPlusToken.sol";

import "hardhat/console.sol";

contract BasicSusuFundFactory is AccessControl, IBasicSusuFundFactory {
    uint8 public fundType;
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    using BasicSusuFundFactoryLib for BasicSusuFundFactoryLib.KeyFundParams;
    using BasicSusuFundLib for BasicSusuFundLib.BasicSusuFundInfo;
    SusumiPlusToken public susumiPlusToken;
    CentralRegistry public centralRegistry;
    address public burnAddress = 0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4;
    address public investorPanelWallet =
        0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4;
    address public operationsWallet =
        0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4;
    address public platformFeesReceiver =
        0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4;
    OracleWrapper public USDTOOracle =
        OracleWrapper(0xEca2605f0BCF2BA5966372C99837b1F182d3D620);
    ITOKEN20 public USDT;

    BasicSusuFundFactoryLib.KeyFundParams public keyFundParams;
    mapping(address => address) public latestFundCreated;
    constructor(
        address _susumiPlusToken,
        address _centralRegistry,
        address _USDT
    ) {
        susumiPlusToken = SusumiPlusToken(_susumiPlusToken);
        centralRegistry = CentralRegistry(_centralRegistry);
        USDT = ITOKEN20(_USDT);
        fundType = 1;
        uint256 _minFundValue = 12 * 10 ** USDT.decimals();
        uint256 _maxFundValue = 2500 * 10 ** USDT.decimals();
        uint64 _minSlots = 12;
        uint64 _maxSlots = 12;
        uint64 _tenor = 30 days;
        uint64 _vestingDays = 30 days;
        uint64 _susuValueMultiplier = 1;
        uint64 _platformFeePercentage = 830;
        bool _isNftRequired = true;
        bool _isEnable = true;

        keyFundParams = BasicSusuFundFactoryLib.KeyFundParams(
            _minFundValue,
            _maxFundValue,
            _minSlots,
            _maxSlots,
            _tenor,
            _vestingDays,
            _susuValueMultiplier,
            _platformFeePercentage,
            _isNftRequired,
            _isEnable
        );
        _grantRole(ADMIN_ROLE, msg.sender);
        emit KeyFundParamsUpdated(
            _minFundValue,
            _maxFundValue,
            _minSlots,
            _maxSlots,
            _tenor,
            _vestingDays,
            _susuValueMultiplier,
            _platformFeePercentage,
            fundType,
            address(this),
            _isNftRequired
        );
        emit EnableDisableFund(fundType, address(this), _isEnable);
        console.log("susumi token price ----> ", susumiPlusToken.price());
    }

    function createSusuFund(
        uint256 _fundValue,
        uint32 _numSlots,
        string memory _nftMetadata,
        bytes memory _uniqueId
    ) external {
        address _fundCreator = msg.sender;
        _fundValue = getUsdToUsdt(_fundValue);
        if (latestFundCreated[_fundCreator] != address(0)) {
            BasicSusuFund basciSusu = BasicSusuFund(
                latestFundCreated[_fundCreator]
            );

            require(
                !basciSusu.fundExpired() ||
                    (basciSusu.startTime() + basciSusu.tenor() <
                        block.timestamp),
                "You can not create new fund till fund has been expired or matured."
            );
        }
        require(
            _fundValue >= keyFundParams.minFundValue &&
                _fundValue <= keyFundParams.maxFundValue,
            "Fund value must be the range of minimum  and maximum threshold."
        );

        require(
            _numSlots >= keyFundParams.minSlots &&
                _numSlots <= keyFundParams.maxSlots,
            "Number of slots must be range of the minimum and maximum threshold."
        );

        // Calculate the Initial Stake
        uint256 _initialStake = getStakeAmountToCreateFund(
            _fundValue,
            _numSlots,
            keyFundParams.susuValueMultiplier
        );
      console.log("_initialStake",_initialStake);
        require(
            susumiPlusToken.allowance(_fundCreator, address(this)) >=
                _initialStake,
            "User doesn't has provide allowences."
        );
        require(
            susumiPlusToken.balanceOf(_fundCreator) >= _initialStake,
            "User does't have enough SUSU+ token"
        );

        BasicSusuFundLib.BasicSusuFundInfo memory details;
        details.fundValue = _fundValue;
        details.referencePrice = susumiPlusToken.price();
        details.initialStake = _initialStake;

        details.platformFeePercentage = keyFundParams.platformFeePercentage;
        details.tenor = keyFundParams.tenor;
        details.vestingDays = keyFundParams.vestingDays;
        details.slots = _numSlots;
        details.fundType = fundType;
        details.susumiPlusToken = SusumiPlusToken(susumiPlusToken);
        details.centralRegistry = CentralRegistry(centralRegistry);
        details.fundCreator = _fundCreator;
        details.platformFeesReceiver = platformFeesReceiver;
        details.uniqueId = _uniqueId;
        details.nftMetadata = _nftMetadata;

        BasicSusuFund newFund = new BasicSusuFund(address(USDT), details);
        console.log("heeeeeeeeeeeeee");
        console.log("register factory");
        centralRegistry.whitelistContract(fundType, address(newFund));
        console.log("register whitelist");
        latestFundCreated[_fundCreator] = address(newFund);
        //SUSU+ Token will transfer in new fund contract;
        TransferHelper.safeTransferFrom(
            address(susumiPlusToken),
            _fundCreator,
            address(newFund),
            _initialStake
        );

        emit FundCreated(
            address(newFund),
            _fundCreator,
            address(this),
            _fundValue,
            details.tenor,
            details.vestingDays,
            uint128(susumiPlusToken.price()),
            fundType,
            uint64(block.timestamp),
            _nftMetadata,
            _uniqueId
        );
    }

    function getStakeAmountToCreateFund(
        uint256 _fundValue,
        uint256 _numSlots,
        uint256 _multiplier
    ) public view returns (uint256) {
        uint256 _slotValue = (_fundValue / _numSlots) * _multiplier; //slot value in USDT

        uint256 _usdtToUsd = USDTOOracle.latestAnswer();
        // uint256 _usdtToUsd = 10 ** 8; //for testing
        return
            ((_slotValue * _usdtToUsd) /
                (10 ** USDT.decimals() * susumiPlusToken.price())) *
            10 ** susumiPlusToken.decimals();
    }

    function getUsdtToUsd(uint256 _usdtAmount) public view returns (uint256) {
        uint256 usdtToUsdPrice = USDTOOracle.latestAnswer();
        // uint256 usdtToUsdPrice =10**8;
        return (_usdtAmount * usdtToUsdPrice) / 10 ** USDT.decimals();
    }

    function getUsdToUsdt(uint256 _usdAmount) public view returns (uint256) {
        uint256 usdtToUsdPrice = USDTOOracle.latestAnswer();
        // uint256 usdtToUsdPrice = 10**8;
        return (_usdAmount * 10 ** 8) / usdtToUsdPrice;
    }

    function setKeyFundParmas(
        BasicSusuFundFactoryLib.KeyFundParams memory _keyFundParams
    ) external onlyRole(ADMIN_ROLE) {
        require(
            keyFundParams.minFundValue > 0,
            "Minimum Fund Value must be greater than zero"
        );
        require(
            keyFundParams.maxFundValue >= keyFundParams.minFundValue,
            "Maximum Fund Value must be greater than or equal to Fund Value"
        );

        require(
            keyFundParams.minSlots > 0,
            "Minimum slots must be greater than zero"
        );

        require(
            keyFundParams.maxSlots >= keyFundParams.minSlots,
            "Maximum slots must be greater than or equal to minimum slots"
        );

        require(
            keyFundParams.tenor > 0,
            "Minimum tenor must be greater than zero"
        );

        require(
            keyFundParams.vestingDays >= 0,
            "Minimum tenor must be greater than zero"
        );

        require(
            keyFundParams.susuValueMultiplier > 0,
            "Susu Value Multiplier must be greater than zero"
        );

        require(
            keyFundParams.platformFeePercentage >= 0,
            "Platform Fee percentage must be greater than or equal to zero"
        );

        keyFundParams.minFundValue = _keyFundParams.minFundValue;
        keyFundParams.maxFundValue = _keyFundParams.maxFundValue;
        keyFundParams.minSlots = _keyFundParams.minSlots;
        keyFundParams.maxSlots = _keyFundParams.maxSlots;
        keyFundParams.tenor = _keyFundParams.tenor;
        keyFundParams.vestingDays = _keyFundParams.vestingDays;
        keyFundParams.susuValueMultiplier = _keyFundParams.susuValueMultiplier;
        keyFundParams.susuValueMultiplier = _keyFundParams
            .platformFeePercentage;
        keyFundParams.isNftRequired = _keyFundParams.isNftRequired;
        keyFundParams.isNftRequired = _keyFundParams.isEnable;

        emit KeyFundParamsUpdated(
            _keyFundParams.minFundValue,
            _keyFundParams.maxFundValue,
            _keyFundParams.minSlots,
            _keyFundParams.maxSlots,
            _keyFundParams.tenor,
            _keyFundParams.vestingDays,
            _keyFundParams.susuValueMultiplier,
            _keyFundParams.platformFeePercentage,
            fundType,
            address(this),
            _keyFundParams.isNftRequired
        );
    }

    function enableOrDisableFund() external onlyRole(ADMIN_ROLE) {
        if (keyFundParams.isNftRequired) keyFundParams.isNftRequired = false;
        else keyFundParams.isNftRequired = true;

        emit EnableDisableFund(
            fundType,
            address(this),
            keyFundParams.isNftRequired
        );
    }
}
