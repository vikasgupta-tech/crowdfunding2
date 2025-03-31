// SPDX-License-Identifier: UNLICENSED
pragma solidity =0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interface/IERC20.sol";
import "./interface/ISwapping.sol";
import {UtilityHelper} from "./libraries/UtilityHelper.sol";
import {TransferHelper} from "./libraries/TransferHelper.sol";
import "./BasicSusuFundFactory.sol";
import "./SusumiPlusToken.sol";
contract Swapping is Ownable, ISwapping, ReentrancyGuard {
    // @notice Declaration of the SusumiPlusToken contract instance
    SusumiPlusToken public susumiPlusToken;
    // @notice Declaration of the BasicSusuFundFactory contract instance
    BasicSusuFundFactory public basicSusuFundFactory;

    // @notice Mapping to track whether a specific claim has been made or not
    // @dev Maps a byte value (usually claim identifier) to a boolean indicating the claim status
    mapping(bytes => bool) public isClaim;
    // @notice Mapping to track claim attempts by users
    // @dev Maps a user's address and a uint256 (usually claim ID or counter) to a boolean indicating if a claim was made
    mapping(address => mapping(uint256 => bool)) public userClaimCounter;

    // @notice Constructor to initialize the contract and set the owner
    // @dev Ownable(msg.sender) assigns the contract ownership to the deployer
    constructor() Ownable(msg.sender) {}

    // @notice Transfers SusumiPlusToken to a specified address after verifying conditions
    // @dev Prevents reentrancy using nonReentrant modifier
    // @param _to Address to receive the tokens
    // @param _amount Amount of tokens to transfer
    // @param _claimCounter Counter to track the user's claim attempts
    // @param _transactionId Unique identifier for the transaction
    // @param _signature Signature used to verify the transaction
    function transferToken(
        address _to,
        uint256 _amount,
        uint32 _claimCounter,
        bytes memory _transactionId,
        bytes memory _signature
    ) external nonReentrant {
        address _user = msg.sender;

        require(
            susumiPlusToken.balanceOf(address(this)) >= _amount,
            "Contract doesn't has enough balances."
        );

        require(!isClaim[_transactionId], "Already claim Token");
        require(
            !userClaimCounter[_user][_claimCounter],
            "User claim susu token for these counter"
        );

        bytes32 message = UtilityHelper.prefixed(
            keccak256(
                abi.encodePacked(
                    _to,
                    _amount,
                    _claimCounter,
                    block.chainid,
                    _transactionId
                )
            )
        );

        require(
            UtilityHelper.recoverSigner(message, _signature) ==
                basicSusuFundFactory.signer(),
            "INVALID SIGNER !"
        );

        TransferHelper.safeTransfer(address(susumiPlusToken), _to, _amount);
        isClaim[_transactionId] = true;
        userClaimCounter[_user][_claimCounter] = true;
        emit ClaimToken(_user, _to, _amount, _claimCounter, _transactionId);
    }

    // @notice Transfers remaining SusumiPlusToken to the specified address
    // @dev Can only be called by the contract owner
    // @param _reciverAddress Address to receive the remaining tokens
    function sendLeftOverToken(
        address _reciverAddress
    ) external nonReentrant onlyOwner {
        uint256 _balance = (basicSusuFundFactory.susumiPlusToken()).balanceOf(
            address(this)
        );
        TransferHelper.safeTransfer(
            address(susumiPlusToken),
            _reciverAddress,
            _balance
        );
    }

    // @notice Sets a new address for the BasicSusuFundFactory contract
    // @dev Can only be called by the contract owner
    // @param _basicSusuFundFactory Address of the new BasicSusuFundFactory contract
    function setFacotryContract(
        address _basicSusuFundFactory
    ) external onlyOwner {
        basicSusuFundFactory = BasicSusuFundFactory(_basicSusuFundFactory);
    }

    // @notice Sets a new address for the SusumiPlusToken contract
    // @dev Can only be called by the contract owner
    // @param _susumiPlusToken Address of the new SusumiPlusToken contract
    function setSusumiPlusToken(address _susumiPlusToken) external onlyOwner {
        susumiPlusToken = SusumiPlusToken(_susumiPlusToken);
    }
}
