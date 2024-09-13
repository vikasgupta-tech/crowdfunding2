// SPDX-License-Identifier: MIT
pragma solidity =0.8.20;
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./interface/IERC20.sol";
import "./SusumiPlusToken.sol";
import "./CentralRegistry.sol";
import "./libraries/BasicSusuFundLib.sol";
import "./libraries/TransferHelper.sol";
import "./interface/IBasicSusuFund.sol";

contract BasicSusuFund is AccessControl, IBasicSusuFund {
    using BasicSusuFundLib for BasicSusuFundLib.BasicSusuFundInfo;
    using BasicSusuFundLib for BasicSusuFundLib.VestingSchedule;
    using BasicSusuFundLib for BasicSusuFundLib.donor;

    bytes32 public constant CREATOR_ROLE = keccak256("CREATOR_ROLE");
    SusumiPlusToken public susumiPlusToken;
    CentralRegistry public centralRegistry;
    ITOKEN20 public USDT;
    address public fundCreator;
    address public platfromFeesReceiver;
    uint256 public fundValue;
    uint256 public fundMakeUpBalance;
    uint256 totalReceivedDonations;

    uint256 public referencePrice;
    uint256 public initialStake;

    uint256 public rewardTokensRequested;
    uint256 slots;
    uint256 public slotValue;
    uint256 public tenor;
    uint256 platformFeePercentage;
    uint64 relaunchTimeDelay;
    uint32 public startTime;
    uint32 public donatorCount;
    uint8 fundType;
    string public nftMetadata;
    bytes public uniqueId;
    bool public fundMatured;
    bool public fundExpired;
    bool public fundTerminated;
    mapping(address => BasicSusuFundLib.donor) public isDonator;
    constructor(
        address _USDT,
        BasicSusuFundLib.BasicSusuFundInfo memory _BasicSusuFundInfo
    ) {
        susumiPlusToken = SusumiPlusToken(_BasicSusuFundInfo.susumiPlusToken);
        centralRegistry = CentralRegistry(_BasicSusuFundInfo.centralRegistry);
        USDT = ITOKEN20(_USDT);
        fundCreator = _BasicSusuFundInfo.fundCreator;
        platfromFeesReceiver = _BasicSusuFundInfo.platformFeesReceiver;
        fundValue = _BasicSusuFundInfo.fundValue;
        nftMetadata = _BasicSusuFundInfo.nftMetadata;
        referencePrice = _BasicSusuFundInfo.referencePrice;
        initialStake = _BasicSusuFundInfo.initialStake;
        slots = _BasicSusuFundInfo.slots;
        slotValue = _BasicSusuFundInfo.fundValue / slots;

        fundValue = slotValue * (slots);
        fundMakeUpBalance = fundValue;
        totalReceivedDonations = 0;

        tenor = _BasicSusuFundInfo.tenor;
        uniqueId = _BasicSusuFundInfo.uniqueId; // Assign the unique ID

        platformFeePercentage = _BasicSusuFundInfo.platformFeePercentage;
        startTime = uint32(block.timestamp);
        relaunchTimeDelay = 24 hours;
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(CREATOR_ROLE, _BasicSusuFundInfo.fundCreator);
    }

    function donate(uint256 _amount) external {
        address _donor = msg.sender;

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
        totalReceivedDonations += _amount;

        if (totalReceivedDonations == slotValue) {
            fundMatured = true;
            fundExpired = true;
        }

        if (startTime + tenor <= block.timestamp) {
            fundExpired = true;
        } else revert("Fund has been expired");
        BasicSusuFundLib.donor storage donor = isDonator[_donor];
        require(donor.isDonated, "You have already donate");
        require(!fundMatured, "Fund has already matured");
        donor.isDonated = true;
        donor.donationAmount = _amount;
        donatorCount++;

        TransferHelper.safeTransferFrom(
            address(USDT),
            _donor,
            address(this),
            _amount
        );

        emit DonationReceived(_donor, address(this), _amount, fundType);
    }

    function creatorClaimUSDT() external {
        address _creator = msg.sender;
        require(
            fundCreator == _creator,
            "Only fund creator has access to claim USDT."
        );

        require(fundMatured, "fund is not matured, can't claim USDT");

        uint256 fees = ((USDT.balanceOf(address(this))) *
            platformFeePercentage) / 10000;
        uint256 fundCreatorAmount = USDT.balanceOf(address(this)) - fees;

        // Transfer USDT fees amount to platform receiver address
        TransferHelper.safeTransfer(address(USDT), platfromFeesReceiver, fees);
        // Transfer USDT amount to fund creator after deducting fees
        TransferHelper.safeTransfer(
            address(USDT),
            fundCreator,
            fundCreatorAmount
        );

        emit ClaimCreatorUSDT(_creator, address(this), fundCreatorAmount, fees);
    }

    function creatorClaimSUSUToken() external {
        address _creator = msg.sender;
        uint256 susuBalances = susumiPlusToken.balanceOf(address(this));
        require(
            fundCreator == _creator,
            "Only fund creator has access to claim SUSU+ token"
        );
        require(fundMatured, "Fund is mature !You can't claim SUSU+ token");
        require(
            fundTerminated,
            "Fund is not terminated!You can't claim SUSU+ token"
        );
        TransferHelper.safeTransfer(
            address(susumiPlusToken),
            fundCreator,
            susuBalances
        );
        emit ClaimCreatorSUSUToken(fundCreator, address(this), susuBalances);
    }

    function donatorClaimUSDT() external {
        address _donor = msg.sender;
        uint256 _expirationTime = startTime + tenor;
        BasicSusuFundLib.donor storage donor = isDonator[_donor];
        require(
            donor.isDonated,
            "Sorry!You are not donor .You can't claim USDT"
        );
        require(fundTerminated, "Fund is not terminated!You can't claim USDT");
        require(fundMatured, "Fund is mature!You can't claim USDT");
        require(
            _expirationTime >= block.timestamp,
            "Fund is live!You can't claim USDT"
        );
        require(
            donor.donationAmount <= USDT.balanceOf(address(this)),
            "Contract does't have enough USDT balances"
        );
        donor.isDonated = false;
        donor.donationAmount = 0;
        totalReceivedDonations-=donor.donationAmount;
        donatorCount--;
        TransferHelper.safeTransfer(
            address(USDT),
            _donor,
            donor.donationAmount
        );

        emit DonorClaimUSDT(_donor, address(this), donor.donationAmount);
    }

    function terminateFund() external {
        address _user = msg.sender;
        uint64 _expirationTime = uint64(startTime + tenor);
        require(
            _user == fundCreator,
            "Only fund creator has been access to terminate fund"
        );
        require(!fundTerminated, "Fund already terminated");
        require(fundMatured, "Fund is mature !You can't terminate fund");
        require(
            _expirationTime <= block.timestamp,
            "Fund is active !You can't terminate fund"
        );
        fundTerminated = true;
        emit FundTerminated(
            address(this),
            _user,
            uint32(block.timestamp),
            fundTerminated
        );
    }

    function reLaunchFund() external {
        address _user = msg.sender;
        uint64 _expirationTime = uint64(startTime + tenor);
        require(
            _user == fundCreator,
            "Only fund creator has been access to terminate fund"
        );
        require(
            !fundTerminated,
            "Fund is already terminated !You can't relaunch Fund"
        );
        require(
            _expirationTime >= block.timestamp,
            "Fund is active !You can't relaunch."
        );
        require(
            block.timestamp >= _expirationTime + relaunchTimeDelay,
            "You cant' relaunch fund ! wait 24 hours "
        );
        startTime = uint32(block.timestamp);
        tenor = 30 days;

        emit FundRelaunch(address(this), _user, uint64(block.timestamp));
    }
}
