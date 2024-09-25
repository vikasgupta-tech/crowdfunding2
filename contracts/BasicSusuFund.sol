// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./interface/IERC20.sol";

import "./BasicSusuFundFactory.sol";

import "./SusumiPlusToken.sol";
import "./CentralRegistry.sol";
import "./libraries/BasicSusuFundLib.sol";
import "./libraries/TransferHelper.sol";
import "./interface/IBasicSusuFund.sol";

import "hardhat/console.sol";

contract BasicSusuFund is AccessControl, IBasicSusuFund {
    using BasicSusuFundLib for BasicSusuFundLib.BasicSusuFundInfo;
    using BasicSusuFundLib for BasicSusuFundLib.VestingSchedule;
    using BasicSusuFundLib for BasicSusuFundLib.donor;

    bytes32 public constant CREATOR_ROLE = keccak256("CREATOR_ROLE");
    SusumiPlusToken public susumiPlusToken;
    CentralRegistry public centralRegistry;
    BasicSusuFundFactory public basicSusuFundFactory;

    ITOKEN20 public USDT;
    address public fundCreator;
    address public platformFeesReceiver;
    uint256 public fundValue;
    uint256 public totalReceivedDonations;

    uint256 public referencePrice;
    uint256 public initialStake;

    uint256 public rewardTokensRequested;
    uint256 slots;
    uint256 public slotValue;
    uint256 public tenor;
    uint256 public platformFeePercentage;
    uint64 relaunchTimeDelay;
    uint32 public startTime;
    uint32 public donatorCount;
    uint8 public fundType;
    string public nftMetadata;
    bytes public fundId;
    bool public fundMatured;
    bool public fundTerminated;
    bool isInitalized;
    mapping(address => BasicSusuFundLib.donor) public isDonator;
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
        platformFeesReceiver = _BasicSusuFundInfo.platformFeesReceiver;
        fundValue = _BasicSusuFundInfo.fundValue;

        nftMetadata = _BasicSusuFundInfo.nftMetadata;
        referencePrice = _BasicSusuFundInfo.referencePrice;
        initialStake = _BasicSusuFundInfo.initialStake;
        slots = _BasicSusuFundInfo.slots;
        slotValue = _BasicSusuFundInfo.fundValue / slots;

        totalReceivedDonations = 0;
        fundType = 1;
        tenor = _BasicSusuFundInfo.tenor;
        fundId = _BasicSusuFundInfo.uniqueId; // Assign the unique ID

        platformFeePercentage = _BasicSusuFundInfo.platformFeePercentage;

        startTime = uint32(block.timestamp);
        isInitalized = true;
        relaunchTimeDelay = 5 minutes; //for testing 5 minutes (24 hours);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(CREATOR_ROLE, _BasicSusuFundInfo.fundCreator);
    }

    function donate(uint256 _amount) external {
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

        require(
            _amount == slotValue,
            "Donation amount equal the fund slot value"
        );

        require(!fundMatured, "Fund has already matured");
        BasicSusuFundLib.donor storage donor = isDonator[_donor];
        require(!donor.isDonated, "You have already donate");
        totalReceivedDonations += _amount;
        donor.isDonated = true;
        donor.donationAmount = _amount;
        donatorCount++;
        if (totalReceivedDonations == fundValue) {
            fundMatured = true;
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
            fundType,
            fundId
        );
        // emit DonationReceived(_donor, address(this), _amount, fundType, fundId);
    }

    function creatorClaimUSDT() external {
        address _creator = msg.sender;
        require(
            fundCreator == _creator,
            "Only fund creator has access to claim USDT."
        );

        require(fundMatured, "Fund is not matured, can't claim USDT");

        uint256 _fees = ((USDT.balanceOf(address(this))) *
            platformFeePercentage) / 10000;
        uint256 _fundCreatorAmount = USDT.balanceOf(address(this)) - _fees;

        // Transfer USDT fees amount to platform receiver address
        TransferHelper.safeTransfer(address(USDT), platformFeesReceiver, _fees);
        // Transfer USDT amount to fund creator after deducting fees
        TransferHelper.safeTransfer(
            address(USDT),
            fundCreator,
            _fundCreatorAmount
        );
        basicSusuFundFactory.handleCreatorClaimUSDTEvent(
            address(this),
            _creator,
            _fundCreatorAmount,
            _fees,
            fundType,
            fundId
        );
        // emit ClaimCreatorUSDT(_creator, address(this), fundCreatorAmount, fees);
    }

    function creatorWithdrawSUSUToken() external {
        address _creator = msg.sender;
        uint256 susuBalances = susumiPlusToken.balanceOf(address(this));
        require(
            fundCreator == _creator,
            "Only fund creator has access to claim SUSU+ token"
        );
        require(!fundMatured, "Fund is mature !You can't claim SUSU+ token");
        require(
            fundTerminated,
            "Fund is not terminated!You can't claim SUSU+ token"
        );
        TransferHelper.safeTransfer(
            address(susumiPlusToken),
            fundCreator,
            susuBalances
        );
        basicSusuFundFactory.handleFundCreatorWithdrawSUSUTokenEvent(
            address(this),
            _creator,
            susuBalances,
            fundType,
            fundId
        );
        // emit ClaimCreatorSUSUToken(fundCreator, address(this), susuBalances);
    }

    function donatorWithdrawUSDT() external {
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
        donor.isDonated = false;
        donor.donationAmount = 0;
        TransferHelper.safeTransfer(
            address(USDT),
            _donor,
            donor.donationAmount
        );
        basicSusuFundFactory.handleDonorWithdrawUSDT(
            address(this),
            _donor,
            donor.donationAmount,
            fundType,
            fundId
        );
        // emit DonorClaimUSDT(_donor, address(this), donor.donationAmount);
    }

    function terminateFund() external {
        address _user = msg.sender;
        uint64 _expirationTime = uint64(startTime + tenor);
        require(
            _user == fundCreator,
            "Only fund creator has been access to terminate fund"
        );
        require(!fundTerminated, "Fund already terminated");
        require(!fundMatured, "Fund is mature !You can't terminate fund");
        require(
            _expirationTime <= block.timestamp,
            "Fund is active !You can't terminate fund"
        );
        fundTerminated = true;
        basicSusuFundFactory.handleTerminatedFundEvent(address(this), _user, uint32(block.timestamp), fundType, fundTerminated, fundId);
        // emit FundTerminated(
        //     address(this),
        //     _user,
        //     uint32(block.timestamp),
        //     fundTerminated
        // );
    }

    function reLaunchFund() external {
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
        tenor = 30 days;

        basicSusuFundFactory.handleRelaunchFundEvent(address(this), _user, uint64(block.timestamp), fundType, fundId);

        // emit FundRelaunch(address(this), _user, uint64(block.timestamp));
    }
}
