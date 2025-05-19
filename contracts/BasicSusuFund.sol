// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

// import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
// import "@openzeppelin/contracts/access/Ownable.sol";
// import "./interface/IERC20.sol";

import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155Receiver.sol";

import "./interface/IBasicSusuFund.sol";
import {UtilityHelper} from "./libraries/UtilityHelper.sol";
import "./libraries/BasicSusuFundLib.sol";
import "./libraries/TransferHelper.sol";
import "./libraries/UtilityHelper.sol";
import "./BasicSusuFundFactory.sol";

import "./SusumiPlusToken.sol";
import "./CentralRegistry.sol";

import "./InvestorPanel.sol";

import "./SusumiNFT.sol";

import "hardhat/console.sol";

contract BasicSusuFund is
    ERC1155Holder,
    Ownable,
    IBasicSusuFund,
    ReentrancyGuard
{
    /**
     * @title BasicSusuFund
     * @notice Implements a decentralized susu fund with donor management, vesting, fund creation, and claiming mechanisms.
     * @dev This contract inherits ERC1155Holder, Ownable, IBasicSusuFund, and ReentrancyGuard to manage and secure the fund.
     */
    using BasicSusuFundLib for BasicSusuFundLib.BasicSusuFundInfo;
    using BasicSusuFundLib for BasicSusuFundLib.VestingSchedule;
    using BasicSusuFundLib for BasicSusuFundLib.donor;
    using BasicSusuFundLib for BasicSusuFundLib.fundRankAndLevel;

    // @notice Reference to the SusumiPlusToken contract
    SusumiPlusToken public susumiPlusToken;

    // @notice Reference to the CentralRegistry contract for managing whitelisted contracts
    CentralRegistry public centralRegistry;

    // @notice Reference to the InvestorPanel contract
    InvestorPanel public investor;

    // @notice Reference to the BasicSusuFundFactory contract
    BasicSusuFundFactory public basicSusuFundFactory;

    // @notice Reference to the USDT ERC20 contract
    ITOKEN20 public USDT;
    // @notice Address of the fund creator
    address public fundCreator;
    // @notice Value of the fund in USDT
    uint256 public fundValue;
    // @notice Value of the fund in USD
    uint256 public fundValueInUsd;
    // @notice Total donations received in USDT
    uint256 public totalReceivedDonations;
    // @notice Reference price of the SUSU+ token during the fund creation
    uint256 public referencePrice;
    // @notice Initial stake amount in SUSU+ tokens
    uint256 public initialStake;
    // @notice Additional SUSU+ tokens required from the donor's wallet
    uint256 public donatorExtraSusuTokenFromWallets;
    // @notice Value of each slot in USDT
    uint256 public slotValue;
    // @notice Last recorded slot value
    uint256 public lastSlotValue;
    // @notice Duration of the fund in days
    uint128 public tenor;
    // @notice Platform fee percentage applied to the fund
    uint128 public platformFeePercentage;
    // @notice Number of slots available in the fund
    uint128 public slots;
    // @notice Number of completed fund creations by donors
    uint64 public donorCompleteFundCreationCount;
    // @notice Delay for relaunching the fund after termination
    uint64 relaunchTimeDelay;
    // @notice Fund start timestamp
    uint32 public startTime;
    // @notice Number of vesting days for the fund
    uint32 vestingDays;
    // @notice Maturity period of the fund in vesting days
    uint32 public fundMatureVestingDays;
    // @notice Count of donors participating in the fund
    uint32 public donatorCount;

    // @notice Type of fund (Basic, Enterprise, Community, etc.)
    uint8 public fundType;

    // @notice NFT rank associated with the fund
    uint8 public nftRank;

    // @notice Metadata associated with the NFT of the fund
    string public nftMetadata;

    // @notice Unique identifier of the fund
    bytes public fundId;

    // @notice Array to store NFT funds associated with the fund
    bytes[] public nftFunds;

    // @notice Flag to indicate whether the fund has matured
    bool public fundMatured;

    // @notice Flag to indicate whether the fund has been terminated
    bool public fundTerminated;

    // @notice Flag to ensure the fund is initialized only once
    bool isInitalized;

    // @notice Flag to track if the creator has withdrawn SUSU+ tokens
    bool public isCreatorWithdrawSusuToken;

    // @notice Flag to track if the creator has claimed USDT
    bool public isCreatorClaimUSDT;

    // @notice Mapping to check if an address is a donor and store donor details
    mapping(address => BasicSusuFundLib.donor) public isDonator;

    // @notice Mapping to check if a donor has claimed SUSU+ tokens for a specific fund
    mapping(bytes => bool) public isDonatorClaimSususToken;

    // @notice Mapping to check if a fund is created by a donor
    mapping(address => BasicSusuFund) public isFundCreatedByDonator;

    // @notice Mapping to check if the creator has claimed USDT for a specific fund
    mapping(bytes => bool) public isCreatorClaimUSDTMapping;

    // @notice Mapping to store the rank and level associated with a fund
    mapping(bytes => BasicSusuFundLib.fundRankAndLevel)
        public fundRankAndLevelMapping;

    /**
     * @dev Constructor to initialize the contract with the fund creator's address.
     */
    constructor() Ownable(msg.sender) {}

    /**
     * @dev Initializes the Basic Susu Fund with the required parameters.
     * @param _USDT Address of the USDT contract.
     * @param _BasicSusuFundInfo Struct containing details for initializing the fund.
     */
    function initialize(
        address _USDT,
        BasicSusuFundInfo memory _BasicSusuFundInfo
    ) external override {
        require(!isInitalized, "Already initalized");
        susumiPlusToken = SusumiPlusToken(_BasicSusuFundInfo.susumiPlusToken);
        centralRegistry = CentralRegistry(_BasicSusuFundInfo.centralRegistry);
        basicSusuFundFactory = BasicSusuFundFactory(msg.sender);
        USDT = ITOKEN20(_USDT);
        fundCreator = _BasicSusuFundInfo.fundCreator;
        fundValue = _BasicSusuFundInfo.fundValue; //In USDT
        fundValueInUsd = _BasicSusuFundInfo.fundValueInUsd;
        nftMetadata = _BasicSusuFundInfo.nftMetadata;
        referencePrice = _BasicSusuFundInfo.referencePrice;
        initialStake = _BasicSusuFundInfo.initialStake;
        slots = _BasicSusuFundInfo.slots;
        slotValue = _BasicSusuFundInfo.fundValue / slots;
        lastSlotValue = _BasicSusuFundInfo.fundValue - (slots - 1) * slotValue;
        totalReceivedDonations = 0;
        fundType = 1;
        tenor = _BasicSusuFundInfo.tenor;
        vestingDays = uint32(_BasicSusuFundInfo.vestingDays);
        fundId = _BasicSusuFundInfo.uniqueId; // Assign the unique ID

        platformFeePercentage = _BasicSusuFundInfo.platformFeePercentage;
        donatorExtraSusuTokenFromWallets = _BasicSusuFundInfo
            .donatorExtraTokenFromWallets;
        startTime = uint32(block.timestamp);
        isInitalized = true;
        relaunchTimeDelay = basicSusuFundFactory.reLaunchTimeDelay(); //for testing 5 minutes (24 hours);
        isFundCreatedByDonator[address(this)] = BasicSusuFund(
            _BasicSusuFundInfo.oldBasicSusuFundAddress
        );
        nftRank = _BasicSusuFundInfo.nftRank;
        Ownable(fundCreator);
    }
    /**
     * @dev Allows donors to contribute to the Susu fund.
     * @param _amount The amount of USDT to donate.
     */
    function donate(uint256 _amount) external nonReentrant {
        address _donor = msg.sender;
        if (startTime + tenor <= block.timestamp)
            revert("Fund has been expired! Lets wait for relaunch");
        require(_donor != fundCreator, "Fund creator can't donate these fund");
        require(!fundTerminated, "Fund has been terminated !You can't donate");

        /**Balances Check */
        require(
            USDT.balanceOf(_donor) >= _amount,
            "User doesn't has enough balances."
        );
        /** Allowance Check */
        require(
            USDT.allowance(_donor, address(this)) >= _amount,
            "Allowance provided is low."
        );
        if (donatorCount == (slots - 1)) {
            require(
                _amount == lastSlotValue,
                "Donation amount equal the fund slot value"
            );
        } else
            require(
                _amount == slotValue,
                "Donation amount equal the fund slot value"
            );

        require(!fundMatured, "Fund has already matured");
        BasicSusuFundLib.donor storage donor = isDonator[_donor];
        require(!donor.isDonated, "You have already donated");
        totalReceivedDonations += _amount;
        donor.isDonated = true;
        donor.donationAmount = _amount;

        donor.susuTokenAllocated =
            (basicSusuFundFactory.getUsdtToUsd(slotValue) *
                10 ** susumiPlusToken.decimals()) /
            referencePrice;

        donatorCount++;
        if (donatorCount == slots) {
            fundMatured = true;
            fundMatureVestingDays = uint32(block.timestamp) + vestingDays;
            susumiPlusToken.mint(
                address(this),
                slots * donor.susuTokenAllocated,
                fundType,
                BasicSusuFund(address(this))
            );
        }

        TransferHelper.safeTransferFrom(
            address(USDT),
            _donor,
            address(this),
            _amount
        );
        basicSusuFundFactory.handleDonationRecievedEvent(
            address(this),
            _donor,
            _amount,
            donor.susuTokenAllocated,
            fundMatureVestingDays,
            fundType,
            fundMatured,
            fundId
        );
    }
    /**
     * @dev Allows the fund creator to claim USDT after the fund matures.
     * @param _signature A signature to validate the claim request.
     */
    function creatorClaimUSDT(bytes memory _signature) external nonReentrant {
        address _creator = msg.sender;
        bytes32 message = UtilityHelper.prefixed(
            keccak256(abi.encodePacked(_creator, block.chainid, fundId))
        );
        require(
            UtilityHelper.recoverSigner(message, _signature) ==
                basicSusuFundFactory.signer(),
            "INVALID SIGNER !"
        );
        require(!isCreatorClaimUSDTMapping[fundId], "Already claim USDT.");

        require(
            fundCreator == _creator,
            "Only fund creator has access to claim USDT."
        );
        require(!isCreatorClaimUSDT, "Creator already claim USDT");
        require(fundMatured, "Fund is not matured, can't claim USDT");

        uint256 _fees = ((USDT.balanceOf(address(this))) *
            platformFeePercentage) / 10000;
        uint256 _fundCreatorAmount = USDT.balanceOf(address(this)) - _fees;

        // Distribution of fees on multiple address
        distributePlatformFees(_fees);
        // Transfer USDT amount to fund creator after deducting fees

        TransferHelper.safeTransfer(
            address(USDT),
            fundCreator,
            _fundCreatorAmount
        );

        isCreatorClaimUSDT = true;

        if (bytes(nftMetadata).length != 0) {
            uint64 contractNftBalances = uint64(
                basicSusuFundFactory.susumiNFT().balanceOf(
                    address(this),
                    nftRank
                )
            );

            basicSusuFundFactory.susumiNFT().safeTransferFrom(
                address(this),
                msg.sender,
                nftRank,
                contractNftBalances,
                "0x"
            );
        }
        basicSusuFundFactory.handleCreatorClaimUSDTEvent(
            address(this),
            _creator,
            _fundCreatorAmount,
            _fees,
            basicSusuFundFactory.getUsdtToUsd(_fundCreatorAmount),
            basicSusuFundFactory.getUsdtToUsd(_fees),
            fundType,
            fundId
        );
    }
    /**
     * @dev Distributes platform fees to various wallets.
     * @param _amount Total fee amount to be distributed.
     */
    function distributePlatformFees(uint256 _amount) internal {
        uint256 _investorPanelAmount = (_amount * 4000) / 10000; //40 %
        uint256 _operationAmount = (_amount * 2750) / 10000; //27.5%
        uint256 _gasTankAmount = (_amount * 50) / 10000; //0.5%
        uint256 _reserveAmount = (_amount * 1000) / 10000; //10%
        uint256 _nftRoyaltyAmount = (_amount * 2200) / 10000; //22%

        USDT.approve(
            basicSusuFundFactory.investorPanel(),
            _investorPanelAmount
        );

        InvestorPanel(basicSusuFundFactory.investorPanel())
            .earningRewardsInCycles(
                _investorPanelAmount,
                fundType,
                fundId,
                BasicSusuFund(address(this))
            );

        TransferHelper.safeTransfer(
            address(USDT),
            basicSusuFundFactory.operationsWallet(),
            _operationAmount
        );

        TransferHelper.safeTransfer(
            address(USDT),
            basicSusuFundFactory.gasTankWallet(),
            _gasTankAmount
        );
        TransferHelper.safeTransfer(
            address(USDT),
            basicSusuFundFactory.reserveWallet(),
            _reserveAmount
        );
        distributeNftRoyalty(_nftRoyaltyAmount);
        basicSusuFundFactory.handlePlatformFees(
            address(this),
            _investorPanelAmount,
            _operationAmount,
            _gasTankAmount,
            _reserveAmount,
            _nftRoyaltyAmount,
            fundType,
            fundId
        );
    }
    /**
     * @dev Distributes NFT royalties based on the rank and level of associated NFT funds.
     * @param _nftRoyaltyAmount Total amount allocated for NFT royalty distribution.
     *
     * - Iterates through `nftFunds` and calculates royalty based on rank and level.
     * - Transfers royalties to respective fund owners.
     * - Any remaining amount is transferred to the Operations Wallet.
     */
    function distributeNftRoyalty(uint256 _nftRoyaltyAmount) internal {
        uint256 _amount = _nftRoyaltyAmount;
        for (uint8 i = 0; i < nftFunds.length; i++) {
            BasicSusuFundLib.fundRankAndLevel
                storage fundRAndL = fundRankAndLevelMapping[nftFunds[i]];

            uint16 _royaltyPercentage = basicSusuFundFactory
                .susumiNFT()
                .nftRankLevelPercentage(fundRAndL.rank, fundRAndL.level); //Parent percentage
            uint256 _royaltyAmount = (_nftRoyaltyAmount * _royaltyPercentage) /
                10000;

            _amount -= _royaltyAmount;
            if (_royaltyAmount > 0) {
                TransferHelper.safeTransfer(
                    address(USDT),
                    fundRAndL.fundOwner,
                    _royaltyAmount
                );
                basicSusuFundFactory.handleNftHolderReceivedRoyalty(
                    address(this),
                    fundRAndL.fundOwner,
                    _royaltyAmount,
                    fundType,
                    fundId
                );
            }
        }

        //reaming transfer to the operation wallets
        if (_amount > 0) {
            TransferHelper.safeTransfer(
                address(USDT),
                basicSusuFundFactory.operationsWallet(),
                _amount
            );
            basicSusuFundFactory.handleOperationWalletReceivedRoyalty(
                address(this),
                basicSusuFundFactory.operationsWallet(),
                _amount,
                fundType,
                fundId
            );
        }
    }
    /**
     * @dev Allows donors to withdraw their USDT after the fund expires but before maturity.
     *
     * - Checks if the caller is a valid donor.
     * - Ensures the fund has expired but not matured.
     * - Validates that the contract has enough USDT balance to facilitate the withdrawal.
     * - Transfers the donation amount back to the donor and reduces total received donations.
     * - Calls `handleDonorWithdrawUSDT` to record the withdrawal details.
     */
    function donatorWithdrawUSDT() external nonReentrant {
        address _donor = msg.sender;
        uint256 _expirationTime = startTime + tenor;
        BasicSusuFundLib.donor storage donor = isDonator[_donor];
        require(
            donor.isDonated,
            "Sorry!You are not donor .You can't claim USDT"
        );
        // require(fundTerminated, "Fund is not terminated!You can't claim USDT");
        require(!fundMatured, "Fund is mature!You can't claim USDT");
        require(
            block.timestamp >= _expirationTime,
            "Fund is live!You can't claim USDT"
        );
        require(
            donor.donationAmount <= USDT.balanceOf(address(this)),
            "Contract does't have enough USDT balances"
        );

        totalReceivedDonations -= donor.donationAmount;
        donatorCount--;
        TransferHelper.safeTransfer(
            address(USDT),
            _donor,
            donor.donationAmount
        );
        basicSusuFundFactory.handleDonorWithdrawUSDT(
            address(this),
            _donor,
            donor.donationAmount,
            donor.susuTokenAllocated,
            fundType,
            fundId
        );
        delete isDonator[_donor];
    }
    /**
     * @dev Allows a donor to claim allocated SUSU+ tokens after the vesting period.
     * @param _amount Amount of SUSU+ tokens to be claimed.
     * @param _transactionId Unique transaction identifier to prevent double claims.
     * @param _signature Signature to verify the authenticity of the claim.
     *
     * - Ensures the caller is a valid donor.
     * - Ensures the vesting period has passed before claiming.
     * - Prevents double claims by checking `isDonatorClaimSususToken`.
     * - Verifies the signature to ensure the claim is valid.
     * - Transfers the claimed SUSU+ tokens to the donor.
     * - Calls `handleDonorClaimSususToken` to log the claim event.
     */
    function donatoClaimSUSUToken(
        uint256 _amount,
        bytes memory _transactionId,
        bytes memory _signature
    ) external nonReentrant {
        address _donor = msg.sender;
        BasicSusuFundLib.donor storage donor = isDonator[_donor];
        require(donor.isDonated, "You are not donor of this fund");
        require(
            block.timestamp >= fundMatureVestingDays,
            "After vesting period !You can claim token"
        );

        require(
            !isDonatorClaimSususToken[_transactionId],
            "Donor already claim token"
        );

        bytes32 message = UtilityHelper.prefixed(
            keccak256(
                abi.encodePacked(
                    address(this),
                    _donor,
                    block.chainid,
                    _amount,
                    _transactionId
                )
            )
        );

        require(
            _amount <= susumiPlusToken.balanceOf(address(this)),
            "Contract does't have enough susu token"
        );

        require(
            UtilityHelper.recoverSigner(message, _signature) ==
                basicSusuFundFactory.signer(),
            "Invalid Signer"
        );

        // uint256 _totalSusuToken = donor.susuTokenAllocated + donor.bonusToken;

        TransferHelper.safeTransfer(address(susumiPlusToken), _donor, _amount);
        delete isDonator[_donor];

        isDonatorClaimSususToken[_transactionId] = true;
        basicSusuFundFactory.handleDonorClaimSususToken(
            address(this),
            _donor,
            _amount,
            fundType,
            fundId
        );
    }
    /**
     * @dev Allows the fund creator to terminate the fund after expiration but before maturity.
     *
     * - Checks if the caller is the fund creator.
     * - Ensures the fund is not already terminated or matured.
     * - Ensures the fund has expired before allowing termination.
     * - Handles special cases if the fund was created by a donator.
     * - Transfers unclaimed SUSU+ tokens and NFTs to the appropriate wallets.
     * - Logs termination and withdrawal events for tracking.
     */
    function terminateFund() external nonReentrant {
        address _user = msg.sender;
        uint64 _expirationTime = uint64(startTime + tenor);
        require(
            _user == fundCreator,
            "Only fund creator has been access to terminate fund"
        );
        require(!fundTerminated, "Fund already terminated.");
        require(!fundMatured, "Fund is mature !You can't terminate fund");
        require(
            _expirationTime <= block.timestamp,
            "Fund is active !You can't terminate fund."
        );
        BasicSusuFund donatorFund = isFundCreatedByDonator[address(this)];

        // Check if the fund is created by a donator and handle the vesting condition
        if (address(donatorFund) != address(0)) {
            BasicSusuFund donatorFundContract = BasicSusuFund(donatorFund);
            // Access the fundMatureVestingDays correctly

            if (block.timestamp < donatorFundContract.fundMatureVestingDays()) {
                uint256 fundToFundAmount;

                if (initialStake > donatorExtraSusuTokenFromWallets)
                    fundToFundAmount =
                        initialStake -
                        donatorExtraSusuTokenFromWallets;
                else
                    fundToFundAmount =
                        donatorExtraSusuTokenFromWallets -
                        initialStake;
                TransferHelper.safeTransfer(
                    address(susumiPlusToken),
                    address(donatorFund),
                    fundToFundAmount
                );

                if (donatorExtraSusuTokenFromWallets != 0) {
                    TransferHelper.safeTransfer(
                        address(susumiPlusToken),
                        fundCreator,
                        donatorExtraSusuTokenFromWallets
                    );
                }
                basicSusuFundFactory
                    .updateDonorDetailsAtFundTerminationInFactory(
                        _user,
                        address(donatorFund),
                        fundToFundAmount,
                        initialStake,
                        donatorExtraSusuTokenFromWallets,
                        fundType
                    );
            } else
                TransferHelper.safeTransfer(
                    address(susumiPlusToken),
                    fundCreator,
                    initialStake
                );
        } else {
            TransferHelper.safeTransfer(
                address(susumiPlusToken),
                fundCreator,
                susumiPlusToken.balanceOf(address(this))
            );
        }

        if (bytes(nftMetadata).length != 0) {
            uint64 contractNftBalances = uint64(
                basicSusuFundFactory.susumiNFT().balanceOf(
                    address(this),
                    nftRank
                )
            );
            basicSusuFundFactory.susumiNFT().safeTransferFrom(
                address(this),
                msg.sender,
                nftRank,
                contractNftBalances,
                "0x"
            );
        }

        basicSusuFundFactory.handleTerminatedFundEvent(
            address(this),
            _user,
            uint32(block.timestamp),
            fundType,
            fundTerminated,
            fundId
        );

        basicSusuFundFactory.handleFundCreatorWithdrawSUSUTokenEvent(
            address(this),
            _user,
            initialStake,
            fundType,
            fundId
        );

        fundTerminated = true;
        initialStake = 0;
        isCreatorWithdrawSusuToken = true;
    }
    /**
     * @dev Allows the fund creator to relaunch the fund after expiration and a 24-hour cooldown period.
     *
     * - Ensures the caller is the fund creator.
     * - Ensures the fund is not matured or terminated.
     * - Ensures the relaunch occurs after a 24-hour delay following fund expiration.
     * - Resets the start time and logs the relaunch event.
     */
    function reLaunchFund() external nonReentrant {
        address _user = msg.sender;
        uint64 _expirationTime = uint64(startTime + tenor);
        require(
            _user == fundCreator,
            "Only fund creator has been access to terminate fund"
        );
        require(!fundMatured, "Fund is mature !You can't relaunch fund");
        require(
            !fundTerminated,
            "Fund is already terminated !You can't relaunch Fund"
        );
        require(
            block.timestamp >= _expirationTime,
            "Fund is active !You can't relaunch."
        );

        require(
            block.timestamp >= _expirationTime + relaunchTimeDelay,
            "You cant' relaunch fund ! wait 24 hours"
        );

        startTime = uint32(block.timestamp);

        basicSusuFundFactory.handleRelaunchFundEvent(
            address(this),
            _user,
            uint64(block.timestamp),
            uint64(startTime + tenor),
            fundType,
            fundId
        );
    }

    /**
     * @dev Updates donor details when a new fund is created.
     * @param _donor Address of the donor.
     * @param _donorUpdatedSusuToken Updated SUSU+ token allocation for the donor.
     *
     * - Only the BasicSusuFundFactory contract can call this function.
     * - Marks the donor as inactive if their allocated tokens are zero.
     * - Increments the `donorCompleteFundCreationCount` for completed fund creations.
     * - Calls `handleUpdateDonorDetailsAtCreationTime` to log the event.
     */

    function updateDonorDetailsAtFundCreationTime(
        address _donor,
        uint256 _donorUpdatedSusuToken
    ) external nonReentrant {
        require(
            msg.sender == address(basicSusuFundFactory),
            "Only basicSusu fund factroy contract has access."
        );
        BasicSusuFundLib.donor storage donor = isDonator[_donor];

        donor.susuTokenAllocated = _donorUpdatedSusuToken;
        if (donor.susuTokenAllocated == 0) {
            donorCompleteFundCreationCount++;
            donor.isDonated = false;
        }

        basicSusuFundFactory.handleUpdateDonorDetailsAtCreationTime(
            address(this),
            _donor,
            donor.susuTokenAllocated,
            fundType,
            fundId
        );
    }
    /**
     * @dev Updates donor details when the fund is terminated.
     * @param _donor Address of the donor.
     * @param _donorUpdatedSusuToken Updated SUSU+ token allocation for the donor.
     * @param _totalStakeSusuToken Total staked SUSU+ tokens.
     * @param _extraSusuTokenFromWallet Additional SUSU+ tokens from the wallet.
     *
     * - Only the BasicSusuFundFactory contract can call this function.
     * - Updates or adds SUSU+ token allocation for the donor.
     * - Updates donor state to active if new allocation is assigned.
     * - Calls `handleUpdateDonorDetailsAtTerminationTime` to log the event.
     */
    function updateDonorDetailsAtFundTerminated(
        address _donor,
        uint256 _donorUpdatedSusuToken,
        uint256 _totalStakeSusuToken,
        uint256 _extraSusuTokenFromWallet
    ) external {
        // address _donor = msg.sender;

        require(
            msg.sender == address(basicSusuFundFactory),
            "Only basicSusu fund factroy contract has access."
        );
        BasicSusuFundLib.donor storage donor = isDonator[_donor];

        if (donor.susuTokenAllocated == 0) {
            donor.susuTokenAllocated = _donorUpdatedSusuToken;

            donorCompleteFundCreationCount--;
            donor.isDonated = true;
        } else donor.susuTokenAllocated += _donorUpdatedSusuToken;
        basicSusuFundFactory.handleUpdateDonorDetailsAtTerminationTime(
            address(this),
            _donor,
            donor.susuTokenAllocated,
            _totalStakeSusuToken,
            _extraSusuTokenFromWallet,
            fundType,
            fundId
        );
    }
    /**
     * @dev Transfers SUSU+ tokens from one fund to another.
     * @param _newFund Address of the target fund.
     * @param _susuAmount Amount of SUSU+ tokens to transfer.
     *
     * - Only the BasicSusuFundFactory contract can call this function.
     * - Transfers SUSU+ tokens from the current fund to the target fund.
     */
    function transferSusuTokenFromFundToFund(
        address _newFund,
        uint256 _susuAmount
    ) external nonReentrant {
        require(
            msg.sender == address(basicSusuFundFactory),
            "Only basicSusu fund factroy contract has access."
        );
        TransferHelper.safeTransfer(
            address(susumiPlusToken),
            _newFund,
            _susuAmount
        );
    }
    /**
     * @dev Adds NFT fund rank and level details.
     * @param _fundOwner Address of the fund owner.
     * @param _rank Rank of the NFT.
     * @param _level Level of the NFT.
     * @param _fund Unique identifier for the fund.
     *
     * - Updates the rank and level information for a specific NFT fund.
     */
    function addNftFundRankAndLevel(
        address _fundOwner,
        uint8 _rank,
        uint8 _level,
        bytes memory _fund
    ) external {
        BasicSusuFundLib.fundRankAndLevel
            storage fundRAndL = fundRankAndLevelMapping[_fund];
        fundRAndL.fundOwner = _fundOwner;
        fundRAndL.rank = _rank;
        fundRAndL.level = _level;
    }
    /**
     * @dev Adds a new NFT fund to the list of NFT funds.
     * @param _nftFund Unique identifier for the NFT fund.
     */
    function addNftFunds(bytes memory _nftFund) external {
        nftFunds.push(_nftFund);
    }
    /**
     * @dev Burns all remaining reward tokens after the vesting period is over.
     *
     * - Only the BasicSusuFundFactory contract can call this function.
     * - Ensures that the vesting period has passed before burning tokens.
     * - Ensures that all donors have completed fund creation.
     * - Burns the remaining SUSU+ tokens and resets the initial stake.
     */
    function BurnRewardToken() external nonReentrant {
        uint256 _contractBalnces = susumiPlusToken.balanceOf(address(this));
        require(_contractBalnces > 0, "Contract does't have enough balances.");
        require(
            msg.sender == address(basicSusuFundFactory),
            "Error: Only the BasicSusuFundFactory contract can call this function."
        );

        require(
            block.timestamp >= fundMatureVestingDays,
            "Error: Tokens cannot be burned during the fund's vesting period."
        );
        require(
            donorCompleteFundCreationCount == slots,
            "Error: All donors must complete fund creation before burning tokens."
        );
        susumiPlusToken.burn(_contractBalnces);

        initialStake = 0;

        basicSusuFundFactory.handleBurnRewardToken(
            address(this),
            _contractBalnces,
            fundType,
            fundId
        );
    }
    /**
     * @dev Returns the total number of NFT funds associated with this contract.
     * @return Total count of NFT funds.
     */
    function getTotalNftsFund() external view returns (uint256) {
        return nftFunds.length;
    }

    /**
     * @dev Handles the receipt of a single ERC-1155 token.
     * @return Selector to confirm successful transfer.
     */
    function onERC1155Received(
        address operator,
        address from,
        uint256 id,
        uint256 value,
        bytes memory data
    ) public virtual override returns (bytes4) {
        return this.onERC1155Received.selector;
    }
    /**
     * @dev Handles the receipt of a batch of ERC-1155 tokens.
     * @return Selector to confirm successful batch transfer.
     */
    function onERC1155BatchReceived(
        address operator,
        address from,
        uint256[] memory ids,
        uint256[] memory values,
        bytes memory data
    ) public virtual override returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }

    /**
     * @dev Checks if the contract supports a given interface.
     * @param interfaceId The interface identifier to check.
     * @return True if the interface is supported, false otherwise.
     */
    function supportsInterface(
        bytes4 interfaceId
    ) public view virtual override returns (bool) {
        return
            interfaceId == type(IERC1155Receiver).interfaceId ||
            super.supportsInterface(interfaceId);
    }
}
