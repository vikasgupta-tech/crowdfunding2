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

    bytes32 public constant CREATOR_ROLE = keccak256("CREATOR_ROLE");
    SusumiPlusToken public susumiPlusToken;
    CentralRegistry public centralRegistry;
    ITOKEN20 public USDT;
    address public fundCreator;
    address public platfromFeesReceiver;
    address[] public donationAddresses;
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
    uint8 fundType;
    string public nftMetadata;
    bytes public uniqueId;
    bool public fundMatured;
    bool public fundExpired;
    bool public fundTerminated;
    mapping(address => uint256) Donations;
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

        if (totalReceivedDonations == slotValue) {
            fundMatured = true;
            fundExpired = true;
        }

        if (startTime + tenor <= block.timestamp) {
            fundExpired = true;
        } else revert("Fund has been expired");

        require(Donations[_donor] == 0, "You have already donate");
        require(!fundMatured, "Fund has already matured");
        totalReceivedDonations += _amount;
        Donations[_donor] = _amount;
        donationAddresses.push(_donor);

        TransferHelper.safeTransferFrom(
            address(USDT),
            _donor,
            address(this),
            _amount
        );

        emit DonationReceived(_donor, _amount);
    }

    function claimUSDT() external {
        require(
            fundCreator == msg.sender,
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
            "Fund is already mature !You can't relaunch Fund"
        );
        require(
            block.timestamp >= _expirationTime + relaunchTimeDelay,
            "You cant' relaunch fund ! wait 24 hours "
        );
    }
}
