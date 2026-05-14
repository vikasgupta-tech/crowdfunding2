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
    /// @notice Address of the authorized signer for fund creation and validation
    address public signer;
    /// @notice Time delay before a fund can be relaunched after termination
    uint64 public reLaunchTimeDelay;
    /// @notice Type of fund created by this factory
    uint8 public fundType;
    /// @notice Using the BasicSusuFundFactoryLib library for KeyFundParams struct operations
    using BasicSusuFundFactoryLib for BasicSusuFundFactoryLib.KeyFundParams;
    /// @notice Using the BasicSusuFundLib library for donor struct operations
    using BasicSusuFundLib for BasicSusuFundLib.donor;
    /// @notice Reference to the SusumiPlusToken contract
    SusumiPlusToken public susumiPlusToken;
    /// @notice Reference to the CentralRegistry contract that manages whitelisted contracts and factory contracts
    CentralRegistry public centralRegistry;
    /// @notice Reference to the SusumiNFT contract used for NFT issuance
    SusumiNFT public susumiNFT;
    /// @notice Address where SUSU+ tokens are burned to reduce circulating supply
    address public burnAddress;
    /// @notice Address of the Investor Panel contract for managing investments and rewards
    address public investorPanel;
    /// @notice Address of the wallet used for operational expenses
    address public operationsWallet;
    /// @notice Address of the wallet used to manage gas fee reimbursements
    address public gasTankWallet;
    /// @notice Address of the reserve wallet used for storing surplus funds
    address public reserveWallet;
    /// @notice Oracle contract wrapper to get the USDT price from an external source
    OracleWrapper public usdtToOracle;
    /// @notice Interface for the USDT token contract
    ITOKEN20 public USDT;
    /// @notice Address of the master BasicSusuFund contract used to create new funds
    address public masterBasicSusuFund;
    /// @notice Role identifier for admin privileges in the factory contract
    bytes32 public ADMIN_ROLE;

    /// @notice Stores key parameters related to fund creation and management
    BasicSusuFundFactoryLib.KeyFundParams public keyFundParams;

    /// @notice Mapping to track the latest fund created by each user
    /// @dev Maps user address to the address of the last created fund
    mapping(address => address) public latestFundCreated;

    /**
     @custom:oz-upgrades-unsafe-allow constructor
     @notice Constructor to disable contract initializers
     @dev Prevents the implementation contract from being initialized directly
     */
    constructor() {
        _disableInitializers();
    }

    /**
     @notice Initializes the BasicSusuFundFactory with initial parameters and addresses
     @param _masterBasicSusuFund Address of the master BasicSusuFund contract used for cloning
     @param _susumiPlusToken Address of the SusumiPlusToken (SUSU+) contract
     @param _centralRegistry Address of the CentralRegistry contract
     @param _investorPanel Address of the Investor Panel contract
     @param _USDT Address of the USDT token contract
     @param _owner Address of the contract owner with admin privileges
     */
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

    /**
     @notice Allows a donator to create a new Susu fund with specified parameters
     @param _createFundDetails Struct containing fund creation details provided by the donator
     @return newFund Address of the newly created Susu fund
     */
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

        // Handle NFT logic
        _handleNFTCreation(_createFundDetails, newFund);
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
    /**
     @notice Allows a user to create a new Susu fund with basic parameters
     @param _createFundDetails Struct containing basic fund creation details
     @return newFund Address of the newly created Susu fund
     */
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

        // Handle NFT attachment if specified
        if (_createFundDetails.nftId > 0) {
            _attachNFTToFund(
                msg.sender,
                _createFundDetails.nftId,
                newFund,
                _createFundDetails.uniqueId
            );
        }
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
    /**
    @notice Handles NFT creation and processing during fund creation
     @param _details Struct containing fund creation details
     @param newFund Address of the newly created Susu fund
    */
    function _handleNFTCreation(
        BasicSusuFundFactoryLib.CreateFundDetails memory _details,
        address newFund
    ) private {
        uint8 nftId = _details.nftId;
        bool hasExistingNFTsFund = _details
            .basicSusuFundAddress
            .getTotalNftsFund() > 0;
        uint8 totalNFTsFund = uint8(
            hasExistingNFTsFund
                ? _details.basicSusuFundAddress.getTotalNftsFund()
                : 0
        );

        // Case 1: No new NFT but has existing NFTs
        if (nftId == 0 && hasExistingNFTsFund) {
            _processExistingNFTs(_details, newFund);
        }
        // Case 2: New NFT specified (with or without existing NFTs)
        else if (nftId > 0 && nftId <= 16) {
            _attachNFTToFund(msg.sender, nftId, newFund, _details.uniqueId);

            if (hasExistingNFTsFund) {
                _processExistingNFTs(_details, newFund);
            }
        }
    }
    /**
     @notice Processes and transfers existing NFTs from the old fund to the new fund
     @param _details Struct containing fund creation details
     @param newFund Address of the newly created Susu fund
     */
    function _processExistingNFTs(
        BasicSusuFundFactoryLib.CreateFundDetails memory _details,
        address newFund
    ) private {
        uint8 totalNFTsFund = uint8(
            _details.basicSusuFundAddress.getTotalNftsFund()
        );
        for (uint8 i = 0; i < totalNFTsFund; i++) {
            bytes memory nftFund = _details.basicSusuFundAddress.nftFunds(i);
            (address owner, uint8 rank, uint8 level) = _details
                .basicSusuFundAddress
                .fundRankAndLevelMapping(nftFund);

            if (level < 4) {
                BasicSusuFund(newFund).addNftFundRankAndLevel(
                    owner,
                    rank,
                    level + 1,
                    nftFund
                );
                BasicSusuFund(newFund).addNftFunds(nftFund);
            }
        }
    }

    /**
      @notice Attaches an NFT to the newly created fund during fund creation
     @param fundCreator Address of the fund creator
     @param nftId ID of the NFT to be attached
     @param fundAddress Address of the newly created fund
     @param uniqueId Unique identifier for the NFT
     */
    function _attachNFTToFund(
        address fundCreator,
        uint8 nftId,
        address fundAddress,
        bytes memory uniqueId
    ) private {
        require(
            susumiNFT.balanceOf(fundCreator, nftId) > 0,
            "User doesn't have NFTs"
        );
        require(
            susumiNFT.isApprovedForAll(fundCreator, address(this)),
            "Approve NFT transfer first"
        );

        uint64 balance = uint64(susumiNFT.balanceOf(fundCreator, nftId));
        susumiNFT.safeTransferFrom(
            fundCreator,
            fundAddress,
            nftId,
            balance,
            "0x"
        );

        BasicSusuFund(fundAddress).addNftFundRankAndLevel(
            fundCreator,
            nftId,
            1,
            uniqueId
        );
        BasicSusuFund(fundAddress).addNftFunds(uniqueId);
    }

    /**
     @notice Prepares BasicSusuFund details for initialization
     @param _createFundDetails Struct containing fund creation details
     @param _initialStake Amount of SUSU+ tokens required for initial stake
     @param _extraSusuTokenToStakeFromWallets Extra SUSU+ tokens staked from user wallets if applicable
     @return IBasicSusuFund.BasicSusuFundInfo Struct containing initialized fund details
     */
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

    /**
     @notice Emits events related to fund creation and initial staking
     @param newFund Address of the newly created Susu fund
     @param _createFundDetails Struct containing fund creation details
     @param details Struct containing initialized fund information
     @param _totalStake Total stake of SUSU+ tokens required to create the fund
     */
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

        emit NFTRoyaltyIdAndMetadata(
              address(newFund),
            _createFundDetails.nftId,
            _createFundDetails.nftMetadata,
             _createFundDetails.uniqueId
        );
    }

    /**
     @notice Updates donor details during fund termination in the factory contract
     @param _donor Address of the donor whose details are being updated
     @param _fundAddress Address of the terminated fund
     @param _donorUpdatedSusuToken Updated SUSU+ token amount for the donor
     @param _totalStakeSusuToken Total stake of SUSU+ tokens in the terminated fund
     @param _extraSusuTokenFromWallet Extra SUSU+ tokens returned to the donor if applicable
     @param _fundType Type of the fund being terminated
     */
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

    /**
     @notice Calculates the required stake amount to create a Susu fund
     @param _fundValue Value of the fund in USD
     @param _numSlots Number of slots in the fund
     @param _multiplier Multiplier for SUSU+ token valuation
     @return Required amount of SUSU+ tokens to create the fund
     */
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
    /**
     * @notice Calculates the required SUSU token amount for a donator to create a new fund.
     * @param _fundValue The value of the fund in USD.
     * @param _numSlots The number of slots in the fund.
     * @param _multiplier The multiplier applied to slot value.
     * @param _basicSusuFundAddress Address of the BasicSusuFund contract.
     * @param _donator Address of the donator.
     * @return updatedSusuTokenAllocated Remaining SUSU+ tokens after deduction.
     * @return totalSusuTokenStakeInFund Total amount of SUSU+ tokens staked in the fund.
     * @return extraSusuTokenToStakeFromWallets Extra SUSU+ tokens required from wallet if insufficient.
     */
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
    /**
     * @notice Validates conditions before creating a new Susu Fund.
     * @param _fundValue The value of the fund in USD.
     * @param _numSlots The number of slots in the fund.
     */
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
                "You can not create new fund till fund has been terminated or matured"
            );
        }

        require(
            _fundValue >= keyFundParams.minFundValue &&
                _fundValue <= keyFundParams.maxFundValue,
            "Fund value must be the range of minimum  and maximum threshold"
        );

        require(
            _numSlots >= keyFundParams.minSlots &&
                _numSlots <= keyFundParams.maxSlots,
            "Number of slots must be range of the minimum and maximum threshold"
        );
    }
    /**
     * @notice Validates if a donator is eligible to create a new fund.
     * @param _basicSusuFundAddress Address of the BasicSusuFund contract.
     */
    function checkValidationForDonatorToCreateSusuFund(
        BasicSusuFund _basicSusuFundAddress
    ) internal view {
        (
            uint256 _donationAmount,
            uint256 _susuTokenAllocated,
            bool _isDonated
        ) = _basicSusuFundAddress.isDonator(msg.sender);
        require(
            block.timestamp <= _basicSusuFundAddress.fundMatureVestingDays(),
            "Vesting days started!You can't create fund"
        );
        require(
            _isDonated,
            "You are not donator of these fund !You can't create fund"
        );
        require(
            _basicSusuFundAddress.fundMatured(),
            "Fund is not mature!You can't create fund"
        );
    }

    /**
     * @notice Checks if the fund creator has enough allowance and balance of SUSU+ tokens.
     * @param _initialStake The amount of SUSU+ tokens required for staking.
     */
    function checkAllowanceAndBalance(uint256 _initialStake) internal view {
        address _fundCreator = msg.sender;

        require(
            susumiPlusToken.allowance(_fundCreator, address(this)) >=
                _initialStake,
            "User doesn't provide allowences"
        );

        require(
            susumiPlusToken.balanceOf(_fundCreator) >= _initialStake,
            "User does't have enough SUSU+ token"
        );
    }

    /**
     * @notice Converts USDT amount to USD.
     * @param _usdtAmount The amount of USDT to be converted.
     * @return The equivalent amount in USD.
     */
    function getUsdtToUsd(uint256 _usdtAmount) public view returns (uint256) {
        uint256 usdtToUsdPrice = oracleUsdtToUsdPrice();
        return (_usdtAmount * usdtToUsdPrice) / 10 ** USDT.decimals();
    }

    /**
     * @notice Converts USD amount to USDT.
     * @param _usdAmount The amount of USD to be converted.
     * @return The equivalent amount in USDT.
     */
    function getUsdToUsdt(uint256 _usdAmount) public view returns (uint256) {
        uint256 usdtToUsdPrice = oracleUsdtToUsdPrice();

        return (_usdAmount * 10 ** USDT.decimals()) / usdtToUsdPrice;
    }

    /**
     * @notice Returns the price of 1 USDT in USD from the oracle.
     * @return The price of USDT in USD (8 decimal precision).
     */
    function oracleUsdtToUsdPrice() public view returns (uint256) {
        // return usdtToOracle.latestAnswer();
        return 10 ** 8;
    }

    /**
     * @notice Fetches the current price of the SUSU+ token.
     * @return The price of the SUSU+ token.
     */
    function getSusumiTokenPrice() external view returns (uint256) {
        return susumiPlusToken.price();
    }
    /**
     * @notice Retrieves the balance of SUSU+ tokens held in the fund contract.
     * @param _fundAddress Address of the fund.
     * @return The balance of SUSU+ tokens in the specified fund.
     */
    function getBalancesSusuPlusTokenInFund(
        address _fundAddress
    ) external view returns (uint256) {
        return susumiPlusToken.balanceOf(_fundAddress);
    }

    /**
     * @notice Returns the count of completed fund creations by the donator in the specified fund.
     * @param _basicSusuFundAddress Address of the BasicSusuFund contract.
     * @return The number of completed fund creations by the donator.
     */
    function donorCompleteFundCreationCountInFund(
        BasicSusuFund _basicSusuFundAddress
    ) external view returns (uint256) {
        return (_basicSusuFundAddress.donorCompleteFundCreationCount());
    }

    /**
     * @notice Sets key parameters for the fund configuration.
     * @dev This function is restricted to the ADMIN_ROLE.
     * @param _keyFundParams A struct containing all key fund parameters.
     * - minFundValue: Minimum allowable fund value in USD.
     * - maxFundValue: Maximum allowable fund value in USD.
     * - minSlots: Minimum number of slots in the fund.
     * - maxSlots: Maximum number of slots in the fund.
     * - tenor: Duration of the fund in days.
     * - vestingDays: Number of vesting days after fund maturity.
     * - susuValueMultiplier: Multiplier for SUSU+ token stake.
     * - platformFeePercentage: Platform fee percentage.
     * - isNftRequired: Boolean indicating if NFT is required.
     * - isEnable: Boolean indicating if fund creation is enabled.
     */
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

    /**
     * @notice Enables or disables the ability to create a new fund.
     * @dev This function toggles the `isEnable` flag in the key fund parameters.
     * @dev This function is restricted to the ADMIN_ROLE.
     */
    function enableOrDisableFund() external onlyRole(ADMIN_ROLE) {
        if (keyFundParams.isEnable) keyFundParams.isEnable = false;
        else keyFundParams.isEnable = true;

        emit EnableDisableFund(fundType, address(this), keyFundParams.isEnable);
    }
    /**
     * @notice Sets the signer address used for authorizing fund-related transactions.
     * @dev This function is restricted to the ADMIN_ROLE.
     * @param _signer Address of the signer.
     */
    function setSigner(address _signer) external onlyRole((ADMIN_ROLE)) {
        signer = _signer;
    }
    /**
     * @notice Burns reward tokens allocated to a fund.
     * @dev Calls the `BurnRewardToken` function of the specified BasicSusuFund.
     * @param _basicSusuFundAddress Address of the BasicSusuFund contract.
     * @dev This function is restricted to the ADMIN_ROLE.
     */
    function BurnFundRewardsToken(
        BasicSusuFund _basicSusuFundAddress
    ) external onlyRole((ADMIN_ROLE)) {
        _basicSusuFundAddress.BurnRewardToken();
    }

    /**
     * @notice Handles the DonationReceived event when a donation is received.
     * @param _fundAddress Address of the fund receiving the donation.
     * @param _donor Address of the donor.
     * @param _amount Amount of USDT donated.
     * @param _susutokenAllocated Amount of SUSU+ tokens allocated to the donor.
     * @param _fundMatureVestingDays Vesting days after fund maturity.
     * @param _fundType Type of the fund.
     * @param _isMature Indicates whether the fund is matured.
     * @param _fundId Unique identifier for the fund.
     */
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
    /**
     * @notice Handles the TerminatedFund event when a fund is terminated.
     * @param _fundAddrss Address of the terminated fund.
     * @param _creator Address of the fund creator.
     * @param _terminationTime Timestamp when the fund was terminated.
     * @param _fundType Type of the fund.
     * @param _fundTerminated Indicates whether the fund is terminated.
     * @param _fundId Unique identifier for the fund.
     */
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

    /**
     * @notice Handles the RelaunchFund event when a fund is relaunched.
     * @param _fundAddrss Address of the relaunched fund.
     * @param _creator Address of the fund creator.
     * @param _relaunchTime Timestamp when the fund was relaunched.
     * @param _newTenor New tenor duration for the relaunched fund.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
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

    /**
     * @notice Handles the CreatorClaimUSDT event when the fund creator claims USDT.
     * @param _fundAddrss Address of the fund.
     * @param _creator Address of the fund creator.
     * @param _claimAmount Amount of USDT claimed.
     * @param _fees Platform fees deducted.
     * @param _claimAmountInUsd Amount of USDT claimed, converted to USD.
     * @param _feesInUsd Platform fees deducted, converted to USD.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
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

    /**
     * @notice Handles the CreatorWithdrawSUSUToken event when the fund creator withdraws SUSU+ tokens.
     * @param _fundAddrss Address of the fund.
     * @param _creator Address of the fund creator.
     * @param _withdrawAmount Amount of SUSU+ tokens withdrawn.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */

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
    /**
     * @notice Handles the DonorWithdrawUSDT event when a donor withdraws USDT.
     * @param _fundAddrss Address of the fund.
     * @param _donor Address of the donor.
     * @param _donorWithdrawAmount Amount of USDT withdrawn.
     * @param _donorWithdrawSusuToken Amount of SUSU+ tokens withdrawn.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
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
    /**
     * @notice Handles the DonorClaimSusuToken event when a donor claims SUSU+ tokens.
     * @param _fundAddrss Address of the fund.
     * @param _donor Address of the donor.
     * @param _claimAmount Amount of SUSU+ tokens claimed.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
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
    /**
     * @notice Handles the PlatformFeesDistributed event when platform fees are distributed.
     * @param _fundAddrss Address of the fund.
     * @param _investorPanelAmount Amount allocated to the Investor Panel.
     * @param _operationAmount Amount allocated for operational costs.
     * @param _gasTankAmount Amount allocated to the gas tank.
     * @param _reserveAmount Amount allocated to reserves.
     * @param _nftRoyaltyAmount Amount allocated for NFT royalties.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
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
            _reserveAmount,
            _gasTankAmount,
            _nftRoyaltyAmount,
            _fundType,
            _fundId
        );
    }
    /**
     * @notice Handles the DonorDetailsUpdatedAtCreationTime event to update donor details at the time of fund creation.
     * @param _fundAddress Address of the fund.
     * @param _donor Address of the donor.
     * @param _donorUpdatedSusuToken Amount of SUSU+ tokens updated for the donor.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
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

    /**
     * @notice Handles the event for recording NFT holder royalty distribution.
     * @dev Ensures that only whitelisted fund contracts can emit this event.
     * @param _fundAddress Address of the fund contract.
     * @param _nftHolder Address of the NFT holder receiving royalties.
     * @param _royaltyAmount Amount of royalty received.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */

    function handleNftHolderReceivedRoyalty(
        address _fundAddress,
        address _nftHolder,
        uint256 _royaltyAmount,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );

        emit NftHolderReceivedRoyalty(_nftHolder, _royaltyAmount, _fundId);
    }

    /**
     * @notice Handles the event for recording royalty distribution to the operation wallet.
     * @dev Ensures that only whitelisted fund contracts can emit this event.
     * @param _fundAddress Address of the fund contract.
     * @param _operation Address of the operation wallet receiving royalties.
     * @param _royaltyAmount Amount of royalty received.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */

    function handleOperationWalletReceivedRoyalty(
        address _fundAddress,
        address _operation,
        uint256 _royaltyAmount,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );

        emit OperationWalletReceivedRoyalty(
            _operation,
            _royaltyAmount,
            _fundId
        );
    }

    /**
     * @notice Handles the DonorDetailsUpdatedAtTerminationTime event to update donor details at the time of fund termination.
     * @param _fundAddress Address of the fund.
     * @param _donor Address of the donor.
     * @param _donorUpdatedSusuToken Updated amount of SUSU+ tokens for the donor.
     * @param _totalStakeSusuToken Total SUSU+ tokens staked in the fund.
     * @param _extraSusuTokenFromWallet Extra SUSU+ tokens added from donor's wallet.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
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
    /**
     * @notice Handles the BurnRewardToken event to burn reward tokens allocated to a fund.
     * @param _fundAddress Address of the fund.
     * @param _fundType Type of the fund.
     * @param _fundId Unique identifier for the fund.
     */
    function handleBurnRewardToken(
        address _fundAddress,
        uint256 _burnAmount,
        uint8 _fundType,
        bytes memory _fundId
    ) external {
        require(
            centralRegistry.whitelistedContracts(_fundType, _fundAddress),
            "Only whitelisted fund contract has access"
        );
        emit BurnRewardToken(_fundId, _burnAmount);
    }

    /**
     * @notice Updates the relaunch time delay for a fund.
     * @param _reLaunchTimeDelay New relaunch time delay in seconds.
     * @dev This function can only be called by an admin.
     */
    function updateReLaunchTimeDelay(
        uint64 _reLaunchTimeDelay
    ) external onlyRole(ADMIN_ROLE) {
        reLaunchTimeDelay = _reLaunchTimeDelay;
    }
    /**
     * @notice Transfers ownership of the contract to a new address.
     * @param newOwner Address of the new owner.
     * @dev This function grants the new owner the DEFAULT_ADMIN_ROLE and ADMIN_ROLE,
     * and revokes these roles from the current owner.
     */
    function transferOwnership(
        address newOwner
    ) public onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newOwner != address(0), "New owner cannot be the zero address");
        _grantRole(DEFAULT_ADMIN_ROLE, newOwner);
        _revokeRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, newOwner);
        _revokeRole(ADMIN_ROLE, msg.sender);
    }
    /**
     * @notice Updates the reserve wallet address.
     * @param _reserveWallet New address of the reserve wallet.
     * @dev This function can only be called by an admin.
     */
    function updateReserveWalletAddress(
        address _reserveWallet
    ) external onlyRole(ADMIN_ROLE) {
        require(_reserveWallet != address(0), "Invalid address: zero address");
        reserveWallet = _reserveWallet;
    }
    /**
     * @notice Updates the gas tank wallet address.
     * @param _gasTankWallet New address of the gas tank wallet.
     * @dev This function can only be called by an admin.
     */
    function updateGasTankWalletAddress(
        address _gasTankWallet
    ) external onlyRole(ADMIN_ROLE) {
        require(_gasTankWallet != address(0), "Invalid address: zero address");
        gasTankWallet = _gasTankWallet;
    }
    /**
     * @notice Updates the operations wallet address.
     * @param _operationsWallet New address of the operations wallet.
     * @dev This function can only be called by an admin.
     */
    function updateOperationsWalletAddress(
        address _operationsWallet
    ) external onlyRole(ADMIN_ROLE) {
        require(
            _operationsWallet != address(0),
            "Invalid address: zero address"
        );
        operationsWallet = _operationsWallet;
    }
    /**
     * @notice Updates the investor panel wallet address.
     * @param _investorPanel New address of the investor panel wallet.
     * @dev This function can only be called by an admin.
     */
    function updateInvestorPanelWalletAddress(
        address _investorPanel
    ) external onlyRole(ADMIN_ROLE) {
        require(_investorPanel != address(0), "Invalid address: zero address");
        investorPanel = _investorPanel;
    }
    /**
     * @notice Updates the master BasicSusuFund contract address.
     * @param _masterBasicSusuFund New address of the master BasicSusuFund contract.
     * @dev This function can only be called by an admin.
     */
    function updateMasterBasicSusuFundAddress(
        address _masterBasicSusuFund
    ) external onlyRole(ADMIN_ROLE) {
        require(
            _masterBasicSusuFund != address(0),
            "Invalid address: zero address"
        );
        masterBasicSusuFund = _masterBasicSusuFund;
    }
    /**
     * @notice Updates the SusumiNFT contract address.
     * @param _susumiNFT New address of the SusumiNFT contract.
     * @dev This function can only be called by an admin.
     */
    function updateSusumiNftAddress(
        address _susumiNFT
    ) external onlyRole(ADMIN_ROLE) {
        require(_susumiNFT != address(0), "Invalid address: zero address");
        susumiNFT = SusumiNFT(_susumiNFT);
    }
    /**
     * @notice Updates the CentralRegistry contract address.
     * @param _centralRegistry New address of the CentralRegistry contract.
     * @dev This function can only be called by an admin.
     */
    function updateCentralRegistryAddress(
        address _centralRegistry
    ) external onlyRole(ADMIN_ROLE) {
        require(
            _centralRegistry != address(0),
            "Invalid address: zero address"
        );
        centralRegistry = CentralRegistry(_centralRegistry);
    }
    /**
     * @notice Updates the SusumiPlusToken contract address.
     * @param _susumiPlusToken New address of the SusumiPlusToken contract.
     * @dev This function can only be called by an admin.
     */
    function updateSusumiPlusTokenAddress(
        address _susumiPlusToken
    ) external onlyRole(ADMIN_ROLE) {
        require(
            _susumiPlusToken != address(0),
            "Invalid address: zero address"
        );
        susumiPlusToken = SusumiPlusToken(_susumiPlusToken);
    }
    /**
     * @notice Updates the signer address used for signature verification.
     * @param _signer New address of the signer.
     * @dev This function can only be called by an admin.
     */
    function updateSignerAddress(
        address _signer
    ) external onlyRole(ADMIN_ROLE) {
        require(_signer != address(0), "Invalid address: zero address");
        signer = _signer;
    }
    /**
     * @notice Checks if the given account has the DEFAULT_ADMIN_ROLE.
     * @param account Address to be checked.
     * @return bool True if the account has the DEFAULT_ADMIN_ROLE, otherwise false.
     */
    function isOwner(address account) public view returns (bool) {
        return hasRole(DEFAULT_ADMIN_ROLE, account);
    }
    /**
     * @notice Retrieves the addresses where platform fees are distributed.
     * @return _investorPanel Address of the investor panel.
     * @return _operationsWallet Address of the operations wallet.
     * @return _gasTankWallet Address of the gas tank wallet.
     * @return _reserveWallet Address of the reserve wallet.
     */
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
