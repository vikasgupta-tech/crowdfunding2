import { expect } from "chai";
import { ethers } from "hardhat";
import { SusumiNFT, SusumiNFT__factory } from "../typechain";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("SusumiNFT", function () {
  let susumiNFT: SusumiNFT;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    susumiNFT = await new SusumiNFT__factory(owner).deploy(
      "ipfs://YOUR_IPFS_URI/"
    );
    await susumiNFT.waitForDeployment();
  });

  it("Should deploy the contract correctly", async function () {
    expect(await susumiNFT.owner()).to.equal(owner.address);
  });

  it("Should create a new rank", async function () {
    await expect(
      susumiNFT.createRank(2, "Warrior", 500, ethers.parseEther("0.1"), false)
    )
      .to.emit(susumiNFT, "RankCreated")
      .withArgs(2, "Warrior", 500, ethers.parseEther("0.1"));

    const rank = await susumiNFT.rankInfo(2);
    expect(rank.name).to.equal("Warrior");
    expect(rank.maxSupply).to.equal(500);
    expect(rank.price).to.equal(ethers.parseEther("0.1"));
    expect(rank.isEnabled).to.be.true;
  });

  it("Should revert if a non-owner tries to create a rank", async function () {
    await expect(
      susumiNFT
        .connect(user1)
        .createRank(3, "Knight", 200, ethers.parseEther("0.1"), false)
    ).to.be.reverted;
  });

  it("Should not allow duplicate rank IDs", async function () {
    await expect(
      susumiNFT.createRank(1, "Duplicate", 100, ethers.parseEther("0.1"), false)
    ).to.be.revertedWith("Rank already exists");
  });

  it("Should not allow creating a rank exceeding MAX_RANKS", async function () {
    await expect(
      susumiNFT.createRank(17, "Invalid", 100, ethers.parseEther("0.1"), false)
    ).to.be.revertedWith("Invalid rank ID");
  });

  it("Should not allow minting beyond max supply", async function () {
    await susumiNFT.createRank(
      3,
      "Limited",
      1,
      ethers.parseEther("0.02"),
      false
    );
    await susumiNFT.mint(user1.address, 3, 1, {
      value: ethers.parseEther("0.02"),
    });

    await expect(
      susumiNFT.mint(user1.address, 3, 1, {
        value: ethers.parseEther("0.02"),
      })
    ).to.be.revertedWith("Exceeds max supply");
  });

  // it.only("Should not allow minting without enough funds", async function () {
  //   await expect(
  //     susumiNFT.connect(user1).mint(user1.address, 1, 1, {
  //       value: ethers.parseEther("0.01"),
  //     })
  //   ).to.be.revertedWith("Insufficient payment");
  // });

  it("Should revert if trying to mint an auctionable rank", async function () {
    await susumiNFT.createRank(4, "AuctionOnly", 100, 0, true);
    await expect(susumiNFT.mint(user1.address, 4, 1)).to.be.revertedWith(
      "NFT is auction only"
    );
  });

  it("Should mint an NFT", async function () {
    await susumiNFT.createRank(
      2,
      "Warrior",
      500,
      ethers.parseEther("0.1"),
      false
    );

    await expect(
      susumiNFT
        .connect(user1)
        .mint(user1.address, 2, 1, { value: ethers.parseEther("0.1") })
    )
      .to.emit(susumiNFT, "NFTMinted")
      .withArgs(user1.address, 2, 1);

    expect(await susumiNFT.balanceOf(user1.address, 2)).to.equal(1);
  });

  it("Should not mint if insufficient payment", async function () {
    await susumiNFT.createRank(
      2,
      "Warrior",
      500,
      ethers.parseEther("0.1"),
      false
    );

    await expect(
      susumiNFT
        .connect(user1)
        .mint(user1.address, 2, 1, { value: ethers.parseEther("0.05") })
    ).to.be.revertedWith("Insufficient payment");
  });

  it("Should start an auction", async function () {
    await susumiNFT.createRank(3, "Legend", 100, 0, true);

    const duration = 3600; // 1 hour
    await expect(
      susumiNFT.startAuction(3, ethers.parseEther("1"), duration)
    ).to.emit(susumiNFT, "AuctionStarted");

    const auctionEnd = await susumiNFT.auctionEndTime(3);
    expect(auctionEnd).to.be.greaterThan(0);
  });

  it("Should allow a user to place a bid", async function () {
    await susumiNFT.createRank(3, "Legend", 100, 0, true);
    await susumiNFT.startAuction(3, ethers.parseEther("1"), 3600);

    await expect(
      susumiNFT.connect(user1).placeBid(3, { value: ethers.parseEther("1.5") })
    )
      .to.emit(susumiNFT, "BidPlaced")
      .withArgs(3, user1.address, ethers.parseEther("1.5"));

    expect(await susumiNFT.highestBidder(3)).to.equal(user1.address);
  });

  it("Should refund the previous highest bidder", async function () {
    await susumiNFT.createRank(3, "Legend", 100, 0, true);
    await susumiNFT.startAuction(3, ethers.parseEther("1"), 3600);

    // First bid
    await susumiNFT
      .connect(user1)
      .placeBid(3, { value: ethers.parseEther("1.5") });

    // Second bid
    await expect(
      susumiNFT.connect(user2).placeBid(3, { value: ethers.parseEther("2.0") })
    )
      .to.emit(susumiNFT, "BidPlaced")
      .withArgs(3, user2.address, ethers.parseEther("2.0"));

    expect(await susumiNFT.highestBidder(3)).to.equal(user2.address);
  });

  it("Should finalize auction and mint NFT to highest bidder", async function () {
    await susumiNFT.createRank(3, "Legend", 100, 0, true);
    await susumiNFT.startAuction(3, ethers.parseEther("1"), 2); // 2 seconds auction

    await susumiNFT
      .connect(user1)
      .placeBid(3, { value: ethers.parseEther("1.5") });

    // Wait for auction end
    await ethers.provider.send("evm_increaseTime", [5]);
    await ethers.provider.send("evm_mine", []);

    await expect(susumiNFT.finalizeAuction(3))
      .to.emit(susumiNFT, "NFTMinted")
      .withArgs(user1.address, 3, 1);

    expect(await susumiNFT.balanceOf(user1.address, 3)).to.equal(1);
  });

  it("Should revert if trying to finalize before auction ends", async function () {
    await susumiNFT.createRank(3, "Legend", 100, 0, true);
    await susumiNFT.startAuction(3, ethers.parseEther("1"), 3600);

    await expect(susumiNFT.finalizeAuction(3)).to.be.revertedWith(
      "Auction not ended"
    );
  });

  it("Should not allow bids below the highest bid", async function () {
    await susumiNFT.createRank(2, "AuctionNFT", 1, 0, true);
    await susumiNFT.startAuction(2, ethers.parseEther("0.1"), 600);
    await susumiNFT
      .connect(user1)
      .placeBid(2, { value: ethers.parseEther("0.2") });

    await expect(
      susumiNFT.connect(user1).placeBid(2, { value: ethers.parseEther("0.15") })
    ).to.be.revertedWith("Bid too low");
  });

  it("Should return correct URI for minted NFTs", async function () {
    await susumiNFT.createRank(
      2,
      "Warrior",
      500,
      ethers.parseEther("0.1"),
      false
    );
    await susumiNFT.mint(user1.address, 2, 1, {
      value: ethers.parseEther("0.1"),
    });
    console.log("uri ", await susumiNFT.uri(2));
    expect(await susumiNFT.uri(2)).to.include("ipfs://YOUR_IPFS_URI/2.json");
  });
});
