// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;
// import "@openzeppelin/contracts/access/Ownable.sol";

import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts/proxy/Clones.sol";

import "./BasicSusuFund.sol";
import "./interface/IBasicSusuFundFactory.sol";
import "./interface/OracleWrapper.sol";
import "./interface/IBasicSusuFund.sol";
import "./libraries/BasicSusuFundFactoryLib.sol";
import "./libraries/BasicSusuFundLib.sol";
import "./libraries/TransferHelper.sol";
import "./SusumiPlusToken.sol";

import "./SusumiNFT.sol";

import "hardhat/console.sol";

contract BasicSusuFundFactory is
    Initializable,
    AccessControlUpgradeable,
    ReentrancyGuardUpgradeable,
    IBasicSusuFundFactory
{
    address public signer;
    uint64 public reLaunchTimeDelay;
    uint8 public fundType;
    using BasicSusuFundFactoryLib for BasicSusuFundFactoryLib.KeyFundParams;
    using BasicSusuFundLib for BasicSusuFundLib.donor;
    // using BasicSusuFundLib for BasicSusuFundLib.BasicSusuFundInfo;
    SusumiPlusToken public susumiPlusToken;
    CentralRegistry public centralRegistry;
    SusumiNFT public susumiNFT;
    address public burnAddress;
    address public investorPanel;
    address public operationsWallet;
    address public gasTankWallet;
    address public reserveWallet;
    OracleWrapper public usdtToOracle;
    ITOKEN20 public USDT;
    address public masterBasicSusuFund;
    bytes32 public ADMIN_ROLE;

    BasicSusuFundFactoryLib.KeyFundParams public keyFundParams;
    mapping(address => address) public latestFundCreated;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }
    function initialize(
        address _masterBasicSusuFund,
        address _susumiPlusToken,
        address _centralRegistry,
        address _investorPanel,
        address _USDT,
        address _owner
    ) external initializer {
        ADMIN_ROLE = keccak256("ADMIN_ROLE");
        __AccessControl_init();
        __ReentrancyGuard_init();
        susumiPlusToken = SusumiPlusToken(_susumiPlusToken);
        centralRegistry = CentralRegistry(_centralRegistry);
        masterBasicSusuFund = _masterBasicSusuFund;

        USDT = ITOKEN20(_USDT);
        fundType = 1;
        reLaunchTimeDelay = 5 minutes;
        uint256 _minFundValue = 12 * 10 ** USDT.decimals(); //12 * 10 ** USDT.decimals();
        uint256 _maxFundValue = 2500 * 10 ** USDT.decimals(); //2500 * 10 ** USDT.decimals();
        uint64 _minSlots = 1; //12
        uint64 _maxSlots = 12;
        uint64 _tenor = 10 minutes; //30 days;   //For testing 10 minutes
        uint64 _vestingDays = 10 minutes; //30 days;  //For testing  30 minutes
        uint64 _susuValueMultiplier = 1;
        uint64 _platformFeePercentage = 830;
        // bool _isNftRequired = true;
        // bool _isEnable = true;
        burnAddress = 0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4;
        investorPanel = _investorPanel;
        operationsWallet = 0x02F366B664Ad02Ee29Ad9AD39a2384223B82F280;
        gasTankWallet = 0x56c63dE19799ba91D4F93D485e4B9cE1A2C1254D;
        reserveWallet = 0xFa400bb0759eCc6AC21a25d46EF97EF5655B84f0;
        usdtToOracle = OracleWrapper(
            0x3aC23DcB4eCfcBd24579e1f34542524d0E4eDeA8
        );
        signer = 0x3d7CfE1ce08E6F57c04849437e362a641B490bED;
        keyFundParams = BasicSusuFundFactoryLib.KeyFundParams(
            _minFundValue,
            _maxFundValue,
            _minSlots,
            _maxSlots,
            _tenor,
            _vestingDays,
            _susuValueMultiplier,
            _platformFeePercentage,
            false, //_isNftRequired,
            true //_isEnable
        );
        _grantRole(ADMIN_ROLE, _owner);
        _grantRole(DEFAULT_ADMIN_ROLE, _owner);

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
            false
        );

        emit EnableDisableFund(fundType, address(this), true);
    }

    function donatorCreateSusuFund(
        BasicSusuFundFactoryLib.CreateFundDetails memory _createFundDetails
    ) external nonReentrant returns (address newFund) {
        // Validate inputs and permissions
        checkValidationForDonatorToCreateSusuFund(
            _createFundDetails.basicSusuFundAddress
        );
        checkValidationToCreateSusuFund(
            _createFundDetails.fundValue,
            _createFundDetails.numSlots
        );
        // Calculate stake amounts
        (
            uint256 _updatedSusuTokenAllocated,
            uint256 _totalSusuTokenStakeInFund,
            uint256 _extraSusuTokenToStakeFromWallets
        ) = getDonatorStakeAmountToCreateFund(
                _createFundDetails.fundValue,
                _createFundDetails.numSlots,
                keyFundParams.susuValueMultiplier,
                _createFundDetails.basicSusuFundAddress,
                msg.sender
            );

        // Check allowance and balance for extra tokens
        checkAllowanceAndBalance(_extraSusuTokenToStakeFromWallets);

        // Prepare fund details
        IBasicSusuFund.BasicSusuFundInfo memory details = _prepareFundDetails(
            _createFundDetails,
            _totalSusuTokenStakeInFund,
            _extraSusuTokenToStakeFromWallets
        );

        // Clone and initialize the new fund
        newFund = Clones.clone(masterBasicSusuFund);
        IBasicSusuFund(newFund).initialize(address(USDT), details);

        // Update donor details in the old fund
        _createFundDetails
            .basicSusuFundAddress
            .updateDonorDetailsAtFundCreationTime(
                msg.sender,
                _updatedSusuTokenAllocated
            );

        // Transfer SUSU tokens from the old fund to the new fund
        _createFundDetails.basicSusuFundAddress.transferSusuTokenFromFundToFund(
            newFund,
            (_totalSusuTokenStakeInFund - _extraSusuTokenToStakeFromWallets)
        );

        

        //If user create with no attached nfts
        if (
            _createFundDetails.nftId == 0 &&
            _createFundDetails.basicSusuFundAddress.getTotalNftsFund() > 0
        ) {
            for (
                uint8 i = 0;
                i < _createFundDetails.basicSusuFundAddress.getTotalNftsFund();
                i++
            ) {
                bytes memory _nftFund = _createFundDetails
                    .basicSusuFundAddress
                    .nftFunds(i);
                (
                    address _fundOwner,
                    uint8 _rank,
                    uint8 _level
                ) = _createFundDetails
                        .basicSusuFundAddress
                        .fundRankAndLevelMapping(_nftFund);
                if (_level < 4) {
                    BasicSusuFund(newFund).addNftFundRankAndLevel(
                        _fundOwner,
                        _rank,
                        ++_level,
                        _nftFund
                    );
                    BasicSusuFund(newFund).addNftFunds(_nftFund);
                }
            }
        }
        //Donator try to create susu funds but previous funds already attached nfts
        if (
            _createFundDetails.nftId > 0 &&
            _createFundDetails.nftId <= 16 &&
            _createFundDetails.basicSusuFundAddress.getTotalNftsFund() > 0
        ) {
            uint8 _id = _createFundDetails.nftId;
            require(
                susumiNFT.balanceOf(msg.sender, _id) > 0,
                "User doesn't have NFTs"
            );
            require(
                susumiNFT.isApprovedForAll(msg.sender, address(this)),
                "Please approve NFT transfer first"
            );
            uint64 userBalances = uint64(susumiNFT.balanceOf(msg.sender, _id));
            susumiNFT.safeTransferFrom(
                msg.sender,
                newFund,
                _id,
                userBalances,
                "0x"
            );
            for (
                uint8 i = 0;
                i < _createFundDetails.basicSusuFundAddress.getTotalNftsFund();
                i++
            ) {
                bytes memory _nftFund = _createFundDetails
                    .basicSusuFundAddress
                    .nftFunds(i);
                (
                    address _fundOwner,
                    uint8 _rank,
                    uint8 _level
                ) = _createFundDetails
                        .basicSusuFundAddress
                        .fundRankAndLevelMapping(_nftFund);
                if (_level < 4) {
                    BasicSusuFund(newFund).addNftFundRankAndLevel(
                        _fundOwner,
                        _rank,
                        ++_level,
                        _nftFund
                    );
                    BasicSusuFund(newFund).addNftFunds(_nftFund);
                }
            }

            BasicSusuFund(newFund).addNftFundRankAndLevel(
                msg.sender,
                _createFundDetails.nftId,
                1,
                _createFundDetails.uniqueId
            );
            BasicSusuFund(newFund).addNftFunds(_createFundDetails.uniqueId);
        }

        //If donator create funnds with fresh attacehed nfts
        if (
            _createFundDetails.nftId > 0 &&
            _createFundDetails.nftId <= 16 &&
            _createFundDetails.basicSusuFundAddress.getTotalNftsFund() == 0
        ) {
            address _fundCreator = msg.sender;
            uint8 _id = _createFundDetails.nftId;
            require(
                susumiNFT.balanceOf(_fundCreator, _id) > 0,
                "User doesn't have NFTs"
            );
            uint64 userBalances = uint64(
                susumiNFT.balanceOf(_fundCreator, _id)
            );
            require(
                susumiNFT.isApprovedForAll(msg.sender, address(this)),
                "Please approve NFT transfer first"
            );

            susumiNFT.safeTransferFrom(
                _fundCreator,
                address(newFund),
                _id,
                userBalances,
                "0x"
            );
            BasicSusuFund(newFund).addNftFundRankAndLevel(
                _fundCreator,
                _id,
                1,
                _createFundDetails.uniqueId
            );
            BasicSusuFund(newFund).addNftFunds(_createFundDetails.uniqueId);
        }
        ///////////////////////////////

        // Whitelist the new fund
        centralRegistry.whitelistContract(fundType, address(newFund));

        // Update latest fund created by the sender
        latestFundCreated[msg.sender] = address(newFund);

        // Transfer extra SUSU+ tokens if any
        if (_extraSusuTokenToStakeFromWallets != 0) {
            TransferHelper.safeTransferFrom(
                address(susumiPlusToken),
                msg.sender,
                address(newFund),
                _extraSusuTokenToStakeFromWallets
            );
        }

        // Emit events
        _emitFundCreationEvents(
            newFund,
            _createFundDetails,
            details,
            _totalSusuTokenStakeInFund
        );
    }

    function createSusuFund(
        BasicSusuFundFactoryLib.CreateFundDetails memory _createFundDetails
    ) external nonReentrant returns (address newFund) {
        uint8 _id = _createFundDetails.nftId;
        address _fundCreator = msg.sender;

        // Validate inputs
        checkValidationToCreateSusuFund(
            _createFundDetails.fundValue,
            _createFundDetails.numSlots
        );

        // Calculate the initial stake
        uint256 _initialStake = getStakeAmountToCreateFund(
            _createFundDetails.fundValue,
            _createFundDetails.numSlots,
            keyFundParams.susuValueMultiplier
        );

        // Check allowance and balance for the initial stake
        checkAllowanceAndBalance(_initialStake);

        // Prepare fund details
        IBasicSusuFund.BasicSusuFundInfo memory details = _prepareFundDetails(
            _createFundDetails,
            _initialStake,
            0 // No extra tokens for this function
        );

        // Clone and initialize the new fund
        newFund = Clones.clone(masterBasicSusuFund);
        IBasicSusuFund(newFund).initialize(address(USDT), details);

        if (_id > 0) {
            require(
                susumiNFT.balanceOf(_fundCreator, _id) > 0,
                "User doesn't have NFTs"
            );
            uint64 userBalances = uint64(
                susumiNFT.balanceOf(_fundCreator, _id)
            );
            require(
                susumiNFT.isApprovedForAll(msg.sender, address(this)),
                "Please approve NFT transfer first"
            );

            susumiNFT.safeTransferFrom(
                _fundCreator,
                address(newFund),
                _id,
                userBalances,
                "0x"
            );
            BasicSusuFund(newFund).addNftFundRankAndLevel(
                _fundCreator,
                _id,
                1,
                _createFundDetails.uniqueId
            );
            BasicSusuFund(newFund).addNftFunds(_createFundDetails.uniqueId);

            // emit NftRoyaltyLevel(
            //     address(_createFundDetails.basicSusuFundAddress),
            //     address(newFund),
            //     0,
            //     _id,
            //     _createFundDetails.nftMetadata
            // );
        }

        /////////////////////////////////////

        // Whitelist the new fund
        centralRegistry.whitelistContract(fundType, address(newFund));

        // Update latest fund created by the sender
        latestFundCreated[msg.sender] = address(newFund);

        // Transfer SUSU+ tokens to the new fund
        TransferHelper.safeTransferFrom(
            address(susumiPlusToken),
            msg.sender,
            address(newFund),
            _initialStake
        );

        // Emit events
        _emitFundCreationEvents(
            newFund,
            _createFundDetails,
            details,
            _initialStake
        );
    }

    // Internal function to prepare fund details
    function _prepareFundDetails(
        BasicSusuFundFactoryLib.CreateFundDetails memory _createFundDetails,
        uint256 _initialStake,
        uint256 _extraSusuTokenToStakeFromWallets
    ) internal view returns (IBasicSusuFund.BasicSusuFundInfo memory) {
        return
            IBasicSusuFund.BasicSusuFundInfo({
                fundValue: getUsdToUsdt(_createFundDetails.fundValue),
                fundValueInUsd: _createFundDetails.fundValue,
                referencePrice: susumiPlusToken.price(),
                initialStake: _initialStake,
                platformFeePercentage: keyFundParams.platformFeePercentage,
                tenor: keyFundParams.tenor,
                vestingDays: keyFundParams.vestingDays,
                slots: _createFundDetails.numSlots,
                nftRank: _createFundDetails.nftId,
                fundType: fundType,
                susumiPlusToken: SusumiPlusToken(susumiPlusToken),
                centralRegistry: CentralRegistry(centralRegistry),
                fundCreator: msg.sender,
                uniqueId: _createFundDetails.uniqueId,
                nftMetadata: _createFundDetails.nftMetadata,
                donatorExtraTokenFromWallets: _extraSusuTokenToStakeFromWallets,
                oldBasicSusuFundAddress: _createFundDetails.basicSusuFundAddress
            });
    }

    // Internal function to emit fund creation events
    function _emitFundCreationEvents(
        address newFund,
        BasicSusuFundFactoryLib.CreateFundDetails memory _createFundDetails,
        IBasicSusuFund.BasicSusuFundInfo memory details,
        uint256 _totalStake
    ) internal {
        emit FundCreated(
            address(newFund),
            BasicSusuFund(_createFundDetails.basicSusuFundAddress),
            msg.sender,
            _createFundDetails.fundValue,
            uint64(susumiPlusToken.price()),
            uint64(block.timestamp + details.tenor),
            details.vestingDays,
            fundType,
            _createFundDetails.nftMetadata,
            _createFundDetails.uniqueId
        );

        emit CreatorStake(
            msg.sender,
            address(this),
            _totalStake,
            _createFundDetails.fundValue / _createFundDetails.numSlots,
            (_createFundDetails.fundValue -
                (_createFundDetails.numSlots - 1) *
                (_createFundDetails.fundValue / _createFundDetails.numSlots)),
            getUsdToUsdt(_createFundDetails.fundValue) /
                _createFundDetails.numSlots,
            (getUsdToUsdt(_createFundDetails.fundValue) -
                (_createFundDetails.numSlots - 1) *
                (getUsdToUsdt(_createFundDetails.fundValue) /
                    _createFundDetails.numSlots)),
            _createFundDetails.numSlots,
            uint64(block.timestamp),
            _createFundDetails.uniqueId
        );
    }

    function updateDonorDetailsAtFundTerminationInFactory(
        address _donor,
        address _fundAddress,
        uint256 _donorUpdatedSusuToken,
        uint256 _totalStakeSusuToken,
        uint256 _extraSusuTokenFromWallet,
        uint8 _fundType
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );

        BasicSusuFund(_fundAddress).updateDonorDetailsAtFundTerminated(
            _donor,
            _donorUpdatedSusuToken,
            _totalStakeSusuToken,
            _extraSusuTokenFromWallet
        );
    }
    function getStakeAmountToCreateFund(
        uint256 _fundValue,
        uint128 _numSlots,
        uint128 _multiplier
    ) public view returns (uint256) {
        _fundValue = getUsdToUsdt(_fundValue);
        uint256 _slotValue = (_fundValue / _numSlots) * _multiplier; //slot value in USDT
        uint256 _usdtToUsd = oracleUsdtToUsdPrice();

        return
            ((_slotValue * _usdtToUsd) * 10 ** susumiPlusToken.decimals()) /
            (10 ** USDT.decimals() * susumiPlusToken.price());
    }

    function getDonatorStakeAmountToCreateFund(
        uint256 _fundValue,
        uint128 _numSlots,
        uint128 _multiplier,
        BasicSusuFund _basicSusuFundAddress,
        address _donator
    )
        public
        view
        returns (
            uint256 updatedSusuTokenAllocated,
            uint256 totalSusuTokenStakeInFund,
            uint256 extraSusuTokenToStakeFromWallets
        )
    {
        uint256 _stakeAmount;
        (
            uint256 _donationAmount,
            uint256 _susuTokenAllocated,
            bool _isDonated
        ) = _basicSusuFundAddress.isDonator(_donator);

        _fundValue = getUsdToUsdt(_fundValue);

        uint256 _slotValue = (_fundValue / _numSlots) * _multiplier; //slot value in USDT
        uint256 _usdtToUsd = oracleUsdtToUsdPrice();
        _stakeAmount =
            ((_slotValue * _usdtToUsd) * 10 ** susumiPlusToken.decimals()) /
            (10 ** USDT.decimals() * susumiPlusToken.price());

        if (_stakeAmount < _susuTokenAllocated)
            return ((_susuTokenAllocated - _stakeAmount), _stakeAmount, 0);
        else if (_stakeAmount == _susuTokenAllocated)
            return (0, _stakeAmount, 0);
        else return (0, _stakeAmount, _stakeAmount - _susuTokenAllocated);
    }

    function checkValidationToCreateSusuFund(
        uint256 _fundValue,
        uint32 _numSlots
    ) internal view {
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
    }

    function checkValidationForDonatorToCreateSusuFund(
        BasicSusuFund _basicSusuFundAddress
    ) internal view {
        (
            uint256 _donationAmount,
            uint256 _susuTokenAllocated,
            bool _isDonated
        ) = _basicSusuFundAddress.isDonator(msg.sender);
        require(
            _isDonated,
            "You are not donator of these fund !You can't create fund"
        );
        require(
            _basicSusuFundAddress.fundMatured(),
            "Fund is not mature!You can't create fund"
        );
        require(
            block.timestamp <= _basicSusuFundAddress.fundMatureVestingDays(),
            "Vesting days started!You can't create fund"
        );
    }
    function checkAllowanceAndBalance(uint256 _initialStake) internal view {
        address _fundCreator = msg.sender;

        require(
            susumiPlusToken.allowance(_fundCreator, address(this)) >=
                _initialStake,
            "User doesn't provide allowences."
        );

        require(
            susumiPlusToken.balanceOf(_fundCreator) >= _initialStake,
            "User does't have enough SUSU+ token"
        );
    }

    function getUsdtToUsd(uint256 _usdtAmount) public view returns (uint256) {
        uint256 usdtToUsdPrice = oracleUsdtToUsdPrice();
        return (_usdtAmount * usdtToUsdPrice) / 10 ** USDT.decimals();
    }

    function getUsdToUsdt(uint256 _usdAmount) public view returns (uint256) {
        // uint256 usdtToUsdPrice = oracleUsdtToUsdPrice();
        uint256 usdtToUsdPrice = 100000000;

        return (_usdAmount * 10 ** USDT.decimals()) / usdtToUsdPrice;
    }

    function oracleUsdtToUsdPrice() public view returns (uint256) {
        // return usdtToOracle.latestAnswer();
        return 10 ** 8;
    }

    function getSusumiTokenPrice() external view returns (uint256) {
        return susumiPlusToken.price();
    }

    function getBalancesSusuPlusTokenInFund(
        address _fundAddress
    ) external view returns (uint256) {
        return susumiPlusToken.balanceOf(_fundAddress);
    }

    function donorCompleteFundCreationCountInFund(
        BasicSusuFund _basicSusuFundAddress
    ) external view returns (uint256) {
        return (_basicSusuFundAddress.donorCompleteFundCreationCount());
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

        keyFundParams.isNftRequired = _keyFundParams.isNftRequired;
        keyFundParams.isEnable = _keyFundParams.isEnable;

        emit KeyFundParamsUpdated(
            _minFundValue,
            _maxFundValue,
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
        if (keyFundParams.isEnable) keyFundParams.isEnable = false;
        else keyFundParams.isEnable = true;

        emit EnableDisableFund(fundType, address(this), keyFundParams.isEnable);
    }

    function setSigner(address _signer) external onlyRole((ADMIN_ROLE)) {
        signer = _signer;
    }

    function BurnFundRewardsToken(
        BasicSusuFund _basicSusuFundAddress
    ) external onlyRole((ADMIN_ROLE)) {
        _basicSusuFundAddress.BurnRewardToken();
    }

    function handleDonationRecievedEvent(
        address _fundAddress,
        address _donor,
        uint256 _amount,
        uint256 _susutokenAllocated,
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
            getUsdtToUsd(_amount),
            _susutokenAllocated,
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
        uint64 _newTenor,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );

        emit RelaunchFund(
            _fundAddrss,
            _creator,
            _relaunchTime,
            _newTenor,
            _fundId
        );
    }

    function handleCreatorClaimUSDTEvent(
        address _fundAddrss,
        address _creator,
        uint256 _claimAmount,
        uint256 _fees,
        uint256 _claimAmountInUsd,
        uint256 _feesInUsd,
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
            _claimAmountInUsd,
            _feesInUsd,
            uint64(block.timestamp),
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
            uint64(block.timestamp),
            _fundId
        );
    }

    function handleDonorWithdrawUSDT(
        address _fundAddrss,
        address _donor,
        uint256 _donorWithdrawAmount,
        uint256 _donorWithdrawSusuToken,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );

        emit DonorWithdrawUSDT(
            _fundAddrss,
            _donor,
            getUsdtToUsd(_donorWithdrawAmount),
            _donorWithdrawSusuToken,
            uint64(block.timestamp),
            _fundId
        );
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

        emit DonorClaimSusuToken(
            _fundAddrss,
            _donor,
            _claimAmount,
            uint64(block.timestamp),
            _fundId
        );
    }

    function handlePlatformFees(
        address _fundAddrss,
        uint256 _investorPanelAmount,
        uint256 _operationAmount,
        uint256 _gasTankAmount,
        uint256 _reserveAmount,
        uint256 _nftRoyaltyAmount,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddrss),
            "Only whitelisted fund contract has access"
        );

        emit PlatformFeesDistributed(
            _fundAddrss,
            _investorPanelAmount,
            _operationAmount,
            _gasTankAmount,
            _reserveAmount,
            _nftRoyaltyAmount,
            _fundType,
            _fundId
        );
    }

    function handleUpdateDonorDetailsAtCreationTime(
        address _fundAddress,
        address _donor,
        uint256 _donorUpdatedSusuToken,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );

        emit DonorDetailsUpdatedAtCreationTime(
            _fundAddress,
            _donor,
            _donorUpdatedSusuToken,
            _fundId
        );
    }

    function handleUpdateDonorDetailsAtTerminationTime(
        address _fundAddress,
        address _donor,
        uint256 _donorUpdatedSusuToken,
        uint256 _totalStakeSusuToken,
        uint256 _extraSusuTokenFromWallet,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );

        emit DonorDetailsUpdatedAtTerminationTime(
            _fundAddress,
            _donor,
            _donorUpdatedSusuToken,
            _totalStakeSusuToken,
            _extraSusuTokenFromWallet,
            _fundId
        );
    }

    function handleBurnRewardToken(
        address _fundAddress,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );
        emit BurnRewardToken(_fundId);
    }

    function updateReLaunchTimeDelay(
        uint64 _reLaunchTimeDelay
    ) external onlyRole(ADMIN_ROLE) {
        reLaunchTimeDelay = _reLaunchTimeDelay;
    }
    function transferOwnership(
        address newOwner
    ) public onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newOwner != address(0), "New owner cannot be the zero address");
        _grantRole(DEFAULT_ADMIN_ROLE, newOwner);
        _revokeRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, newOwner);
        _revokeRole(ADMIN_ROLE, msg.sender);
    }

    function updateReserveWalletAddress(
        address _reserveWallet
    ) external onlyRole(ADMIN_ROLE) {
        reserveWallet = _reserveWallet;
    }
    function updateGasTankWalletAddress(
        address _gasTankWallet
    ) external onlyRole(ADMIN_ROLE) {
        gasTankWallet = _gasTankWallet;
    }
    function updateOperationsWalletAddress(
        address _operationsWallet
    ) external onlyRole(ADMIN_ROLE) {
        operationsWallet = _operationsWallet;
    }

    function updateInvestorPanelWalletAddress(
        address _investorPanel
    ) external onlyRole(ADMIN_ROLE) {
        investorPanel = _investorPanel;
    }

    function updateMasterBasicSusuFundAddress(
        address _masterBasicSusuFund
    ) external onlyRole(ADMIN_ROLE) {
        masterBasicSusuFund = _masterBasicSusuFund;
    }

    function updateSusumiNftAddress(
        address _susumiNFT
    ) external onlyRole(ADMIN_ROLE) {
        susumiNFT = SusumiNFT(_susumiNFT);
    }

    function updateCentralRegistryAddress(
        address _centralRegistry
    ) external onlyRole(ADMIN_ROLE) {
        centralRegistry = CentralRegistry(_centralRegistry);
    }

    function updateSusumiPlusTokenAddress(
        address _susumiPlusToken
    ) external onlyRole(ADMIN_ROLE) {
        susumiPlusToken = SusumiPlusToken(_susumiPlusToken);
    }

    function updateSignerAddress(
        address _signer
    ) external onlyRole(ADMIN_ROLE) {
        signer = _signer;
    }

    function isOwner(address account) public view returns (bool) {
        return hasRole(DEFAULT_ADMIN_ROLE, account);
    }

    function platformFeesDistributionAddress()
        external
        view
        returns (
            address _investorPanel,
            address _operationsWallet,
            address _gasTankWallet,
            address _reserveWallet
        )
    {
        return (investorPanel, operationsWallet, gasTankWallet, reserveWallet);
    }
}
