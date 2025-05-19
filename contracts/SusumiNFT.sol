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

    /**
     @notice Constant representing the initial rank (Shepherd rank)
    @dev Initial rank is assigned as 1 for new participants
     */
    uint256 public constant SHEPHERD_RANK = 1;

    /**
    @notice Constant representing the maximum number of ranks allowed
  @dev Maximum limit is set to 16 ranks
    */
    uint256 public constant MAX_RANKS = 16;

    /**
     @notice Struct to store rank-related information
 @param name Name of the rank
 @param maxSupply Maximum supply allowed for the rank
 @param price Price to acquire the rank
 @param isAuctionable Boolean flag to indicate if the rank is available for auction
 @param isEnabled Boolean flag to indicate if the rank is currently enabled
     */
    struct RankInfo {
        string name;
        uint256 maxSupply;
        uint256 price;
        bool isAuctionable;
        bool isEnabled;
    }

    /**
     @notice Mapping to store information for each rank by rank ID
     @dev Maps a rank ID to the corresponding RankInfo struct
     */
    mapping(uint256 => RankInfo) public rankInfo;

    /**
    @notice Mapping to store auction end times for each rank
    @dev Maps a rank ID to the auction end time (timestamp)
    */
    mapping(uint256 => uint256) public auctionEndTime;
    /**
     @notice Mapping to store the highest bid for each rank
    @dev Maps a rank ID to the highest bid amount
     */
    mapping(uint256 => uint256) public highestBid;
    /**
     @notice Mapping to store the highest bidder's address for each rank
     @dev Maps a rank ID to the address of the highest bidder
     */
    mapping(uint256 => address) public highestBidder;
    /**
    @notice Mapping to store rank-level royalty percentages
 @dev Maps rank type and level to the royalty percentage (in basis points) 
    **/
    mapping(uint8 => mapping(uint8 => uint16)) public nftRankLevelPercentage;
    // @notice Base URI for metadata associated with the ranks
    string public baseUri;

    // @ Constructor to initialize base URI and first rank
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

        nftRankLevelPercentage[1][2] = 2500; //Level-1 (P-25%)
        nftRankLevelPercentage[1][3] = 0; //Level -2 (P-0%)
        nftRankLevelPercentage[1][4] = 0; // Level -3(P-0%)
    }
    /**
     @notice Override _update to ensure supply tracking compatibility
  @dev Ensures ERC1155 and ERC1155Supply updates are properly handled
     */
    // @ Override _update to ensure supply tracking compatibility
    function _update(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory values
    ) internal virtual override(ERC1155, ERC1155Supply) {
        super._update(from, to, ids, values);
    }
    /**
     @notice Function to create a new rank with specified parameters
 @dev Can only be called by the contract owner
 @param rankId Unique ID for the rank
 @param name Name of the rank
 @param maxSupply Maximum supply allowed for this rank
 @param price Price to acquire the rank
 @param isAuctionable Boolean flag indicating whether the rank is auctionable
     */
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
    /**
     @notice Function to mint a new NFT of a specific rank
 @dev Can be minted only if the rank is enabled and not auctionable
 @param to Recipient address
 @param rankId ID of the rank
 @param amount Number of NFTs to mint
     */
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
    /**
     @notice Function to start an auction for a given rank
 @dev Can only be initiated by the contract owner
 @param rankId ID of the rank
 @param startPrice Starting price for the auction
 @param duration Duration of the auction in seconds
     */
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

    /**
     @notice Function to place a bid in an ongoing auction
 @param rankId ID of the rank
     */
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

    /**
    // @notice Function to finalize the auction and mint NFT to the highest bidder
 @dev Can only be called by the contract owner after the auction ends
 @param rankId ID of the rank
     */
    function finalizeAuction(uint256 rankId) public onlyOwner {
        require(block.timestamp >= auctionEndTime[rankId], "Auction not ended");
        require(highestBidder[rankId] != address(0), "No bids placed");

        _mint(highestBidder[rankId], rankId, 1, "");
        emit NFTMinted(highestBidder[rankId], rankId, 1);
    }
    /**
     @notice Function to set royalty percentages for different rank levels
 @dev Can only be called by the contract owner
 @param _nftRank Rank ID
 @param _level1Percentage Percentage for level 1
 @param _level2Percentage Percentage for level 2
 @param _level3Percentage Percentage for level 3
     */
    function setNftRankRoyaltyLevelPercentage(
        uint8 _nftRank,
        uint16 _level1Percentage,
        uint16 _level2Percentage,
        uint16 _level3Percentage
    ) public onlyOwner {
        require(_nftRank > 0 && _nftRank <= 16, "Invalid NFT rank");

        // Validate percentage values are within acceptable range
        require(
            _level1Percentage <= 10000 &&
                _level2Percentage <= 10000 &&
                _level3Percentage <= 10000,
            "Percentage must be <= 10000"
        );

        nftRankLevelPercentage[_nftRank][2] = _level1Percentage;
        nftRankLevelPercentage[_nftRank][3] = _level2Percentage;
        nftRankLevelPercentage[_nftRank][4] = _level3Percentage;
    }

    /**
     @notice Function to get token URI for a specific token ID
 @dev Returns the metadata URI
 @param tokenId ID of the token
     */
    function uri(
        uint256 tokenId
    ) public view virtual override returns (string memory) {
        require(exists(tokenId), "URI query for nonexistent token");
        return string(abi.encodePacked(baseUri, tokenId.toString(), ".json"));
    }
    /**
    @notice Function to check if the contract supports an interface
 @param interfaceId Interface ID
 @return bool indicating support
    */
    function supportsInterface(
        bytes4 interfaceId
    ) public view virtual override(ERC1155) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
