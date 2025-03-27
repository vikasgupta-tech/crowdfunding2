
// SPDX-License-Identifier: MIT
pragma solidity =0.8.24;

interface ISusumiPlusToken {
    event Mint(address indexed to, uint256 amount, bytes32 metadataHash);
    event TokensMinted(address indexed to, uint256 amount);
    event ReferencePriceUpdated(uint256 newPrice);
    event RequestedReferencePrice(bytes32 requestId);
    event ReceivedReferencePrice(bytes32 requestId, uint256 price);

    event MarketingFundUpdated(uint256 indexed newTokenBalance);
    event SwappingFundUpdated(uint256 indexed newTokenBalance);
    event LiquidityFundUpdated(uint256 indexed newTokenBalance);
    event Team_InvestorFundUpdated(uint256 indexed newTokenBalance);
    event ReserveFundUpdated(uint256 indexed newTokenBalance);
}