import { OrisToken, OrisToken__factory } from "../typechain";
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/dist/src/signer-with-address";
import { ethers } from "hardhat";
import { mineBlocks, convertWithDecimal } from "./utilities/utilities";
import { expect } from "chai";
import { CustomError } from "hardhat/internal/hardhat-network/stack-traces/model";
var BigNumber = require("big-number");

describe("Test", async () => {
  let OrisToken: OrisToken;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let user3: SignerWithAddress;
  let user4: SignerWithAddress;

  beforeEach(async () => {
    [owner,user1,user2,user3,user4] = await ethers.getSigners();

    OrisToken = await new OrisToken__factory(owner).deploy();
  });

  it("Mint Test", async () => {
    const blockNumBefore = await ethers.provider.getBlockNumber();
    const blockBefore = await ethers.provider.getBlock(blockNumBefore);
    const timestampBefore = blockBefore.timestamp;
    await OrisToken.connect(owner).mint(user1.address,convertWithDecimal(100,10**6),timestampBefore+1000);
    expect(await OrisToken.balanceOf(user1.address)).to.be.equal(convertWithDecimal(100,10**6));
    expect(await OrisToken.lockTime(user1.address)).to.be.equal(timestampBefore+1000);
  });

  it("Transfer test reverts", async () => {
    const blockNumBefore = await ethers.provider.getBlockNumber();
    const blockBefore = await ethers.provider.getBlock(blockNumBefore);
    const timestampBefore = blockBefore.timestamp;
    await OrisToken.connect(owner).mint(user1.address,convertWithDecimal(100,10**6),timestampBefore+1000);
    await expect(OrisToken.connect(user1).transfer(user2.address,convertWithDecimal(10,10**6))).to.be.revertedWith("Your assets are locked");
  });

  it("Transfer test", async () => {
    const blockNumBefore = await ethers.provider.getBlockNumber();
    const blockBefore = await ethers.provider.getBlock(blockNumBefore);
    const timestampBefore = blockBefore.timestamp;
    await OrisToken.connect(owner).mint(user1.address,convertWithDecimal(100,10**6),timestampBefore+100);
    await mineBlocks(ethers.provider,101)
    await OrisToken.connect(user1).transfer(user2.address,convertWithDecimal(10,10**6));
    expect(await OrisToken.balanceOf(user2.address)).to.be.equal(convertWithDecimal(10,10**6));
  });

  it("lock time extend", async () => {
    const blockNumBefore = await ethers.provider.getBlockNumber();
    const blockBefore = await ethers.provider.getBlock(blockNumBefore);
    const timestampBefore = blockBefore.timestamp;
    await OrisToken.connect(owner).mint(user1.address,convertWithDecimal(100,10**6),timestampBefore+100);
    await mineBlocks(ethers.provider,95)
    await OrisToken.connect(owner).mint(user1.address,convertWithDecimal(100,10**6),timestampBefore+1000);
    await expect(OrisToken.connect(user1).transfer(user2.address,convertWithDecimal(10,10**6))).to.be.revertedWith("Your assets are locked");
    expect(await OrisToken.balanceOf(user1.address)).to.be.equal(convertWithDecimal(200,10**6));
    expect(await OrisToken.lockTime(user1.address)).to.be.equal(timestampBefore+1000);
  });

  it("lock time complete then extend", async () => {
    const blockNumBefore = await ethers.provider.getBlockNumber();
    const blockBefore = await ethers.provider.getBlock(blockNumBefore);
    const timestampBefore = blockBefore.timestamp;
    await OrisToken.connect(owner).mint(user1.address,convertWithDecimal(100,10**6),timestampBefore+100);
    await mineBlocks(ethers.provider,101)
    await OrisToken.connect(user1).transfer(user2.address,convertWithDecimal(10,10**6));
    await OrisToken.connect(owner).mint(user1.address,convertWithDecimal(100,10**6),timestampBefore+1000);
    await expect(OrisToken.connect(user1).transfer(user2.address,convertWithDecimal(10,10**6))).to.be.revertedWith("Your assets are locked");
    expect(await OrisToken.lockTime(user1.address)).to.be.equal(timestampBefore+1000);
  });
});
