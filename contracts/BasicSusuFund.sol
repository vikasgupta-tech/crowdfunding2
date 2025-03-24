// SPDX-License-Identifier: MIT
pragma solidity =0.8.21;

// import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
// import "@openzeppelin/contracts/access/Ownable.sol";
// import "./interface/IERC20.sol";

import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155Receiver.sol";

import "./BasicSusuFundFactory.sol";

import "./SusumiPlusToken.sol";
import "./CentralRegistry.sol";

import "./InvestorPanel.sol";

import "./SusumiNFT.sol";
import "./libraries/BasicSusuFundLib.sol";
import "./libraries/TransferHelper.sol";
import "./libraries/UtilityHelper.sol";
import {UtilityHelper} from "./libraries/UtilityHelper.sol";
import "./interface/IBasicSusuFund.sol";

import "hardhat/console.sol";

contract BasicSusuFund is
    ERC1155Holder,
    Ownable,
    IBasicSusuFund,
    ReentrancyGuard
{
    using BasicSusuFundLib for BasicSusuFundLib.BasicSusuFundInfo;
    using BasicSusuFundLib for BasicSusuFundLib.VestingSchedule;
    using BasicSusuFundLib for BasicSusuFundLib.donor;
    SusumiPlusToken public susumiPlusToken;
    CentralRegistry public centralRegistry;
    InvestorPanel public investor;
    BasicSusuFundFactory public basicSusuFundFactory;

    ITOKEN20 public USDT;
    address public fundCreator;
    address[] public royaltiesDistributors;
    uint256 public fundValue;
    uint256 public fundValueInUsd;
    uint256 public totalReceivedDonations;

    uint256 public referencePrice;
    uint256 public initialStake;
    uint256 public donatorExtraSusuTokenFromWallets;
    uint256 public slotValue;
    uint256 public lastSlotValue;
    uint128 public tenor;
    uint128 public platformFeePercentage;
    uint128 public slots;
    uint64 public donorCompleteFundCreationCount;
    uint64 relaunchTimeDelay;
    uint32 public startTime;
    uint32 vestingDays;
    uint32 public fundMatureVestingDays;
    uint32 public donatorCount;
    uint8 public fundType;
    uint8 public nftRank;
    uint8 public totalDistributer;
    string public nftMetadata;
    bytes public fundId;
    bool public fundMatured;
    bool public fundTerminated;
    bool isInitalized;
    bool public isCreatorWithdrawSusuToken;
    bool public isCreatorClaimUSDT;
    mapping(address => BasicSusuFundLib.donor) public isDonator;
    mapping(bytes => bool) public isDonatorClaimSususToken;
    mapping(address => BasicSusuFund) public isFundCreatedByDonator;
    mapping(bytes => bool) public isCreatorClaimUSDTMapping;

    constructor() Ownable(msg.sender) {}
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
        Ownable(fundCreator);
    }

    function donate(uint256 _amount) external nonReentrant {
        address _donor = msg.sender;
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

        if (startTime + tenor <= block.timestamp)
            revert("Fund has been expired! Lets wait for relaunch");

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

        if (bytes(nftMetadata).length != 0 && totalDistributer == 1) {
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

    function distributeNftRoyalty(uint256 _nftRoyaltyAmount) internal {
        if (
            bytes(nftMetadata).length == 0 ||
            totalDistributer <= 1 ||
            totalDistributer > 4
        ) {
            TransferHelper.safeTransfer(
                address(USDT),
                basicSusuFundFactory.operationsWallet(),
                _nftRoyaltyAmount
            );
        }

        uint256 operationsAmount;
        //Level --1
        if (totalDistributer == 2) {
            uint256 distributorAmount;
            uint16 _royalityPercentage = basicSusuFundFactory
                .susumiNFT()
                .nftRankLevelPercentage(nftRank, totalDistributer, 0); //Parent percentage
            distributorAmount =
                (_nftRoyaltyAmount * _royalityPercentage) /
                10000;
            operationsAmount = _nftRoyaltyAmount - distributorAmount;
            TransferHelper.safeTransfer(
                address(USDT),
                royaltiesDistributors[0],
                distributorAmount
            );
        }
        //Level -2
        else if (totalDistributer == 3) {
            uint256 distributorAmount1;
            uint256 distributorAmount2;
            uint16 _royalityPercentage1 = basicSusuFundFactory
                .susumiNFT()
                .nftRankLevelPercentage(nftRank, totalDistributer, 0); //Parent percentage
            uint16 _royalityPercentage2 = basicSusuFundFactory
                .susumiNFT()
                .nftRankLevelPercentage(nftRank, totalDistributer, 1);  // C-1 percentage
            distributorAmount1 =
                (_nftRoyaltyAmount * _royalityPercentage1) /
                10000;
            distributorAmount2 =
                (_nftRoyaltyAmount * _royalityPercentage2) /
                10000;
            operationsAmount =
                _nftRoyaltyAmount -
                distributorAmount1 -
                distributorAmount2;
            if (distributorAmount1 != 0) {
                TransferHelper.safeTransfer(
                    address(USDT),
                    royaltiesDistributors[0],
                    distributorAmount1
                );
            }
            TransferHelper.safeTransfer(
                address(USDT),
                royaltiesDistributors[1],
                distributorAmount2
            );
        }
        //Level-3
        else if (totalDistributer == 4) {
            uint16 _royalityPercentage1 = basicSusuFundFactory
                .susumiNFT()
                .nftRankLevelPercentage(nftRank, totalDistributer, 0);  // P- percentage

            uint16 _royalityPercentage2 = basicSusuFundFactory
                .susumiNFT()
                .nftRankLevelPercentage(nftRank, totalDistributer, 1); // C1 -percentage

            uint16 _royalityPercentage3 = basicSusuFundFactory
                .susumiNFT()
                .nftRankLevelPercentage(nftRank, totalDistributer, 2); // C2- percentage
            uint256 distributorAmount1 = (_nftRoyaltyAmount *
                _royalityPercentage1) / 10000;
            uint256 distributorAmount2 = (_nftRoyaltyAmount *
                _royalityPercentage2) / 10000;
            uint256 distributorAmount3 = (_nftRoyaltyAmount *
                _royalityPercentage3) / 10000;
            operationsAmount =
                _nftRoyaltyAmount -
                distributorAmount1 -
                distributorAmount2 -
                distributorAmount3;

            if (distributorAmount1 != 0) {
                TransferHelper.safeTransfer(
                    address(USDT),
                    royaltiesDistributors[0],
                    distributorAmount1
                );
            }

            TransferHelper.safeTransfer(
                address(USDT),
                royaltiesDistributors[1],
                distributorAmount2
            );
            TransferHelper.safeTransfer(
                address(USDT),
                royaltiesDistributors[2],
                distributorAmount3
            );
        }

        if (operationsAmount > 0)
            TransferHelper.safeTransfer(
                address(USDT),
                basicSusuFundFactory.operationsWallet(),
                operationsAmount
            );
    }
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

        if (bytes(nftMetadata).length != 0 && totalDistributer == 1) {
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

        // if (donorCompleteFundCreationCount == donatorCount) {
        //     susumiPlusToken.burn(initialStake);
        //     initialStake = 0;
        // }
        basicSusuFundFactory.handleUpdateDonorDetailsAtCreationTime(
            address(this),
            _donor,
            donor.susuTokenAllocated,
            fundType,
            fundId
        );
    }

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

    function addRoyaltyDistributor(
        address _distributor,
        uint8 _nftRank,
        uint8 _previousTotalDistributor
    ) external {
        require(
            msg.sender == address(basicSusuFundFactory),
            "Only basicSusu fund factroy contract has access."
        );
        if (royaltiesDistributors.length == 0) {
            totalDistributer = _previousTotalDistributor + 1;
            nftRank = _nftRank;
        }
        royaltiesDistributors.push(_distributor);
    }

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
            fundType,
            fundId
        );
    }

    // Correct implementation with matching data locations these function is used for to stake nft in new funds
    function onERC1155Received(
        address operator,
        address from,
        uint256 id,
        uint256 value,
        bytes memory data
    ) public virtual override returns (bytes4) {
        return this.onERC1155Received.selector;
    }

    function onERC1155BatchReceived(
        address operator,
        address from,
        uint256[] memory ids,
        uint256[] memory values,
        bytes memory data
    ) public virtual override returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }

    // Optional: Override supportsInterface if needed
    function supportsInterface(
        bytes4 interfaceId
    ) public view virtual override returns (bool) {
        return
            interfaceId == type(IERC1155Receiver).interfaceId ||
            super.supportsInterface(interfaceId);
    }
}
