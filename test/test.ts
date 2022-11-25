import { DevToken, DevToken__factory } from "../typechain";
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/dist/src/signer-with-address";
import { ethers } from "hardhat";
import { mineBlocks, convertWithDecimal } from "./utilities/utilities";
import { expect } from "chai";
import { CustomError } from "hardhat/internal/hardhat-network/stack-traces/model";
var BigNumber = require("big-number");

describe("Test", async () => {
  let token: DevToken;
  let owner: SignerWithAddress;

  beforeEach(async () => {
    [owner] = await ethers.getSigners();

    token = await new DevToken__factory(owner).deploy(
      convertWithDecimal(1, 10 ** 18)
    );
  });

  it("Owner's balance is updated", async () => {
    let ownerBalance = await token.balanceOf(owner.address);
    expect(ownerBalance.toString()).to.be.eq(convertWithDecimal(1, 10 ** 18));
  });
});
