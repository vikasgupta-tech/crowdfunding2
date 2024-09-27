// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
// import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/proxy/Clones.sol";
import "@openzeppelin/contracts/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./interface/IBasicSusuFundFactory.sol";
import "./interface/OracleWrapper.sol";
import "./interface/IBasicSusuFund.sol";
import "./libraries/BasicSusuFundFactoryLib.sol";
import "./libraries/BasicSusuFundLib.sol";
import "./libraries/TransferHelper.sol";
import "./BasicSusuFund.sol";
import "./SusumiPlusToken.sol";

import "hardhat/console.sol";

contract BasicSusuFundFactory is
    AccessControl,
    ReentrancyGuard,
    IBasicSusuFundFactory,
    Initializable
{
    uint8 public fundType;
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    using BasicSusuFundFactoryLib for BasicSusuFundFactoryLib.KeyFundParams;
    using BasicSusuFundLib for BasicSusuFundLib.donor;
    // using BasicSusuFundLib for BasicSusuFundLib.BasicSusuFundInfo;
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
    address public masterBasicSusuFund;

    BasicSusuFundFactoryLib.KeyFundParams public keyFundParams;
    mapping(address => address) public latestFundCreated;
    constructor(
        address _masterBasicSusuFund,
        address _susumiPlusToken,
        address _centralRegistry,
        address _USDT
    ) {
        susumiPlusToken = SusumiPlusToken(_susumiPlusToken);
        centralRegistry = CentralRegistry(_centralRegistry);
        masterBasicSusuFund = _masterBasicSusuFund;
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
        address _signer = 0x8b5dfefd095eF2109b2989407165D92EcFAF9553;

        keyFundParams = BasicSusuFundFactoryLib.KeyFundParams(
            _signer,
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
            getUsdtToUsd(_minFundValue),
            getUsdtToUsd(_maxFundValue),
            _minSlots,
            _maxSlots,
            _tenor,
            _vestingDays,
            _susuValueMultiplier,
            _platformFeePercentage,
            fundType,
            address(this),
            _signer,
            _isNftRequired
        );
        emit EnableDisableFund(fundType, address(this), _isEnable);
    }

    function donatorCreateSusuFund(
        uint256 _fundValue,
        uint32 _numSlots,
        string memory _nftMetadata,
        bytes memory _uniqueId,
        BasicSusuFund _basicSusuFundAddress
    ) external {
        (
            uint256 _donationAmount,
            uint256 _susuTokenAllocated,
            uint256 _bonusToken,
            uint256 _vestingPercentage,
            bool _isDonated
        ) = _basicSusuFundAddress.isDonator(msg.sender);
        require(
            _isDonated,
            "You are not donator of these fund !You can't create fund"
        );
        uint256 _donatorIntialStake = getStakeAmountToCreateFund(
            getUsdtToUsd(_fundValue),
            _numSlots,
            keyFundParams.susuValueMultiplier
        );
        require(
            _susuTokenAllocated <= _donatorIntialStake,
            "You don't have enough susu token "
        );
        createSusuFund(_fundValue, _numSlots, _nftMetadata, _uniqueId);
    }

    function createSusuFund(
        uint256 _fundValue,
        uint32 _numSlots,
        string memory _nftMetadata,
        bytes memory _uniqueId
    ) public nonReentrant returns (address newFund) {
        address _fundCreator = msg.sender;
        _fundValue = getUsdToUsdt(_fundValue);
        if (latestFundCreated[_fundCreator] != address(0)) {
            BasicSusuFund basicSusu = BasicSusuFund(
                latestFundCreated[_fundCreator]
            );

            require(
                basicSusu.fundMatured() || basicSusu.fundTerminated(),
                "You can not create new fund till fund has been terminated or matured."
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
            getUsdtToUsd(_fundValue),
            _numSlots,
            keyFundParams.susuValueMultiplier
        );

        require(
            susumiPlusToken.allowance(_fundCreator, address(this)) >=
                _initialStake,
            "User doesn't has provide allowences."
        );

        require(
            susumiPlusToken.balanceOf(_fundCreator) >= _initialStake,
            "User does't have enough SUSU+ token"
        );

        IBasicSusuFund.BasicSusuFundInfo memory details;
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

        newFund = Clones.clone(masterBasicSusuFund);
        IBasicSusuFund(newFund).initialize(address(USDT), details);

        centralRegistry.whitelistContract(fundType, address(newFund));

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
            getUsdtToUsd(_fundValue),
            uint64(susumiPlusToken.price()),
            details.tenor,
            details.vestingDays,
            _numSlots,
            fundType,
            _nftMetadata,
            _uniqueId
        );

        emit CreatorStake(
            _fundCreator,
            address(this),
            _initialStake,
            uint64(block.timestamp),
            fundType,
            _uniqueId
        );
    }

    function getStakeAmountToCreateFund(
        uint256 _fundValue,
        uint256 _numSlots,
        uint256 _multiplier
    ) public view returns (uint256) {
        _fundValue = getUsdToUsdt(_fundValue);
        uint256 _slotValue = (_fundValue / _numSlots) * _multiplier; //slot value in USDT

        // uint256 _usdtToUsd = USDTOOracle.latestAnswer();
        uint256 _usdtToUsd = 10 ** 8; //for testing
        return
            ((_slotValue * _usdtToUsd) /
                (10 ** USDT.decimals() * susumiPlusToken.price())) *
            10 ** susumiPlusToken.decimals();
    }

    function getUsdtToUsd(uint256 _usdtAmount) public view returns (uint256) {
        // uint256 usdtToUsdPrice = USDTOOracle.latestAnswer();
        uint256 usdtToUsdPrice = 10 ** 8;
        return (_usdtAmount * usdtToUsdPrice) / 10 ** USDT.decimals();
    }

    function getUsdToUsdt(uint256 _usdAmount) public view returns (uint256) {
        // uint256 usdtToUsdPrice = USDTOOracle.latestAnswer();
        uint256 usdtToUsdPrice = 10 ** 8;
        console.log("_usdAmount--", _usdAmount);
        return (_usdAmount * 10 ** USDT.decimals()) / usdtToUsdPrice;
    }

    function setKeyFundParmas(
        BasicSusuFundFactoryLib.KeyFundParams memory _keyFundParams
    ) external onlyRole(ADMIN_ROLE) {
        uint256 _minFundValue = getUsdToUsdt(_keyFundParams.minFundValue);
        uint256 _maxFundValue = getUsdToUsdt(_keyFundParams.maxFundValue);
        require(
            _minFundValue > 0,
            "Minimum Fund Value must be greater than zero"
        );
        require(
            _maxFundValue >= _minFundValue,
            "Maximum Fund Value must be greater than or equal to Fund Value"
        );

        require(
            _keyFundParams.minSlots > 0,
            "Minimum slots must be greater than zero"
        );

        require(
            _keyFundParams.maxSlots >= _keyFundParams.minSlots,
            "Maximum slots must be greater than or equal to minimum slots"
        );

        require(
            _keyFundParams.tenor > 0,
            "Minimum tenor must be greater than zero"
        );

        require(
            _keyFundParams.vestingDays > 0,
            "Minimum tenor must be greater than zero"
        );

        require(
            _keyFundParams.susuValueMultiplier > 0,
            "Susu Value Multiplier must be greater than zero"
        );

        require(
            _keyFundParams.platformFeePercentage >= 0,
            "Platform Fee percentage must be greater than or equal to zero"
        );

        keyFundParams.minFundValue = _minFundValue;
        keyFundParams.maxFundValue = _maxFundValue;
        keyFundParams.minSlots = _keyFundParams.minSlots;
        keyFundParams.maxSlots = _keyFundParams.maxSlots;
        keyFundParams.tenor = _keyFundParams.tenor;
        keyFundParams.vestingDays = _keyFundParams.vestingDays;
        keyFundParams.susuValueMultiplier = _keyFundParams.susuValueMultiplier;
        keyFundParams.platformFeePercentage = _keyFundParams
            .platformFeePercentage;
        keyFundParams.signer = _keyFundParams.signer;
        keyFundParams.isNftRequired = _keyFundParams.isNftRequired;
        keyFundParams.isEnable = _keyFundParams.isEnable;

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
            _keyFundParams.signer,
            _keyFundParams.isNftRequired
        );
    }

    function enableOrDisableFund() external onlyRole(ADMIN_ROLE) {
        if (keyFundParams.isEnable) keyFundParams.isEnable = false;
        else keyFundParams.isEnable = true;

        emit EnableDisableFund(fundType, address(this), keyFundParams.isEnable);
    }

    function handleDonationRecievedEvent(
        address _fundAddress,
        address _donor,
        uint256 _amount,
        uint32 _fundMatureVestingDays,
        uint8 _fundType,
        bool _isMature,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );
        emit DonationReceived(
            _fundAddress,
            _donor,
            _amount,
            _fundMatureVestingDays,
            _fundType,
            _isMature,
            _fundId
        );
    }

    function handleTerminatedFundEvent(
        address _fundAddrss,
        address _creator,
        uint64 _terminationTime,
        uint8 _fundType,
        bool _fundTerminated,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );
        emit TerminatedFund(
            _fundAddrss,
            _creator,
            _terminationTime,
            _fundTerminated,
            _fundId
        );
    }

    function handleRelaunchFundEvent(
        address _fundAddrss,
        address _creator,
        uint64 _relaunchTime,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );

        emit RelaunchFund(_fundAddrss, _creator, _relaunchTime, _fundId);
    }

    function handleCreatorClaimUSDTEvent(
        address _fundAddrss,
        address _creator,
        uint256 _claimAmount,
        uint256 _fees,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );
        emit CreatorClaimUSDT(
            _fundAddrss,
            _creator,
            _claimAmount,
            _fees,
            _fundId
        );
    }

    function handleFundCreatorWithdrawSUSUTokenEvent(
        address _fundAddrss,
        address _creator,
        uint256 _withdrawAmount,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );
        emit CreatorWithdrawSUSUToken(
            _fundAddrss,
            _creator,
            _withdrawAmount,
            _fundId
        );
    }

    function handleDonorWithdrawUSDT(
        address _fundAddrss,
        address _donor,
        uint256 _donorClaimAmount,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );

        emit DonorWithdrawUSDT(_fundAddrss, _donor, _donorClaimAmount, _fundId);
    }

    function handleDonorClaimSususToken(
        address _fundAddrss,
        address _donor,
        uint256 _claimAmount,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );

        emit donorClaimSusuToken(_fundAddrss, _donor, _claimAmount, _fundId);
    }
}
