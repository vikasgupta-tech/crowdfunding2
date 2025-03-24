// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "./interface/ISusumiNFT.sol";

import "hardhat/console.sol";

contract SusumiNFT is ERC1155, ERC1155Supply, Ownable, ISusumiNFT {
    using Strings for uint256;

    // Constants
    uint256 public constant SHEPHERD_RANK = 1;
    uint256 public constant MAX_RANKS = 16;

    // Struct for NFT Rank details
    struct RankInfo {
        string name;
        uint256 maxSupply;
        uint256 price;
        bool isAuctionable;
        bool isEnabled;
    }

    // Mapping for rank information
    mapping(uint256 => RankInfo) public rankInfo;

    // Auction related mappings
    mapping(uint256 => uint256) public auctionEndTime;
    mapping(uint256 => uint256) public highestBid;
    mapping(uint256 => address) public highestBidder;
    mapping(uint8 => mapping(uint8 => uint16[])) public nftRankLevelPercentage;
    string public baseUri;

    constructor(string memory _baseUri) ERC1155(_baseUri) Ownable(msg.sender) {
        baseUri = _baseUri;
        // Initialize first rank (Shepherd)
        createRank(
            SHEPHERD_RANK,
            "Shepherd",
            1000, // Example max supply
            0, // Free for allocation
            false // Not auctionable initially
        );

        nftRankLevelPercentage[1][2] = [2500]; //Level-1 (P-25%)
        nftRankLevelPercentage[1][3] = [0]; //Level -2 (P-0% ,C1-25%)
        nftRankLevelPercentage[1][4] = [0]; // Level -3(P-0% ,C1-10%,C2-30%)
    }

    function _update(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory values
    ) internal virtual override(ERC1155, ERC1155Supply) {
        super._update(from, to, ids, values);
    }

    function createRank(
        uint256 rankId,
        string memory name,
        uint256 maxSupply,
        uint256 price,
        bool isAuctionable
    ) public onlyOwner {
        require(rankId > 0 && rankId <= MAX_RANKS, "Invalid rank ID");
        require(!rankInfo[rankId].isEnabled, "Rank already exists");

        rankInfo[rankId] = RankInfo({
            name: name,
            maxSupply: maxSupply,
            price: price,
            isAuctionable: isAuctionable,
            isEnabled: true
        });

        emit RankCreated(rankId, name, maxSupply, price);
    }

    function mint(address to, uint256 rankId, uint256 amount) public payable {
        RankInfo memory rank = rankInfo[rankId];
        require(rank.isEnabled, "Rank not enabled");
        require(!rank.isAuctionable, "NFT is auction only");

        require(
            totalSupply(rankId) + amount <= rank.maxSupply,
            "Exceeds max supply"
        );

        if (rank.price > 0) {
            require(msg.value >= rank.price * amount, "Insufficient payment");
        }

        _mint(to, rankId, amount, "");
        emit NFTMinted(to, rankId, amount);
    }

    function startAuction(
        uint256 rankId,
        uint256 startPrice,
        uint256 duration
    ) public onlyOwner {
        RankInfo memory rank = rankInfo[rankId];
        require(rank.isEnabled, "Rank not enabled");
        require(rank.isAuctionable, "Rank not auctionable");

        auctionEndTime[rankId] = block.timestamp + duration;
        highestBid[rankId] = startPrice;

        emit AuctionStarted(rankId, startPrice, auctionEndTime[rankId]);
    }

    function placeBid(uint256 rankId) public payable {
        require(block.timestamp < auctionEndTime[rankId], "Auction ended");
        require(msg.value > highestBid[rankId], "Bid too low");

        // Refund previous bidder
        if (highestBidder[rankId] != address(0)) {
            payable(highestBidder[rankId]).transfer(highestBid[rankId]);
        }

        highestBidder[rankId] = msg.sender;
        highestBid[rankId] = msg.value;

        emit BidPlaced(rankId, msg.sender, msg.value);
    }

    function finalizeAuction(uint256 rankId) public onlyOwner {
        require(block.timestamp >= auctionEndTime[rankId], "Auction not ended");
        require(highestBidder[rankId] != address(0), "No bids placed");

        _mint(highestBidder[rankId], rankId, 1, "");
        emit NFTMinted(highestBidder[rankId], rankId, 1);
    }

    function setNftRankRoyaltyLevelPercentage(
        uint8 _nftRank,
        uint16[] memory _level1Percentage,
        uint16[] memory _level2Percentage,
        uint16[] memory _level3Percentage
    ) public onlyOwner {
        require(_nftRank > 0 && _nftRank <= 16, "Invalid NFT rank");

        // Validate percentage values are within acceptable range
        for (uint i = 0; i < _level1Percentage.length; i++) {
            uint16 _l1Percentage;
            _l1Percentage += _level1Percentage[i];
            require(_l1Percentage <= 10000, "Percentage must be <= 10000");
        }
        for (uint i = 0; i < _level2Percentage.length; i++) {
            uint16 _l2Percentage;
            _l2Percentage += _level2Percentage[i];
            require(_l2Percentage <= 10000, "Percentage must be <= 10000");
        }
        for (uint i = 0; i < _level3Percentage.length; i++) {
            uint16 _l3Percentage;
            _l3Percentage += _level3Percentage[i];
            require(_l3Percentage <= 10000, "Percentage must be <= 10000");
        }

        nftRankLevelPercentage[_nftRank][2] = _level1Percentage;
        nftRankLevelPercentage[_nftRank][3] = _level2Percentage;
        nftRankLevelPercentage[_nftRank][4] = _level3Percentage;
    }

    // URI handling
    function uri(
        uint256 tokenId
    ) public view virtual override returns (string memory) {
        require(exists(tokenId), "URI query for nonexistent token");
        return string(abi.encodePacked(baseUri, tokenId.toString(), ".json"));
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view virtual override(ERC1155) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
