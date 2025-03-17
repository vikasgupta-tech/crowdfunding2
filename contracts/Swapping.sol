// SPDX-License-Identifier: UNLICENSED
pragma solidity =0.8.21;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interface/IERC20.sol";
import "./interface/ISwapping.sol";
import {UtilityHelper} from "./libraries/UtilityHelper.sol";
import {TransferHelper} from "./libraries/TransferHelper.sol";
import "./BasicSusuFundFactory.sol";
import "./SusumiPlusToken.sol";
contract Swapping is Ownable, ISwapping, ReentrancyGuard {
    SusumiPlusToken public susumiPlusToken;
    BasicSusuFundFactory public basicSusuFundFactory;
    mapping(bytes => bool) public isClaim;
    mapping(address => mapping(uint256 => bool)) public userClaimCounter;
    constructor() Ownable(msg.sender) {}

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

    function sendLeftOverToken(address _reciverAddress) external nonReentrant onlyOwner {
        uint256 _balance = (basicSusuFundFactory.susumiPlusToken()).balanceOf(
            address(this)
        );
        console.log("_balance",_balance);
        TransferHelper.safeTransfer(
            address(susumiPlusToken),
            _reciverAddress,
            _balance
        );
    }

    function setFacotryContract(
        address _basicSusuFundFactory
    ) external onlyOwner {
        basicSusuFundFactory = BasicSusuFundFactory(_basicSusuFundFactory);
    }

    function setSusumiPlusToken(address _susumiPlusToken) external onlyOwner {
        susumiPlusToken = SusumiPlusToken(_susumiPlusToken);
    }
}
