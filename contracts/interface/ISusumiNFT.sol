// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

interface  ISusumiNFT{
   event RankCreated(
        uint256 indexed rankId,
        string name,
        uint256 maxSupply,
        uint256 price
    );
    event NFTMinted(address indexed to, uint256 indexed rankId, uint256 amount);
    event AuctionStarted(
        uint256 indexed rankId,
        uint256 startPrice,
        uint256 endTime
    );
    event BidPlaced(
        uint256 indexed rankId,
        address indexed bidder,
        uint256 amount
    );
}
