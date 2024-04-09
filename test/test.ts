import { MyToken, MyToken__factory } from "../typechain";
import { ethers } from "hardhat";
import { mineBlocks, convertWithDecimal } from "./utilities/utilities";
import { expect } from "chai";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
var BigNumber = require("big-number");

describe("Test", async () => {
    let OrisToken: MyToken;
    let owner: SignerWithAddress;
    let user1: SignerWithAddress;
    let user2: SignerWithAddress;
    let user3: SignerWithAddress;
    let user4: SignerWithAddress;

    beforeEach(async () => {
        [owner, user1, user2, user3, user4] = await ethers.getSigners();

        OrisToken = await new MyToken__factory(owner).deploy(owner.address);
    });

    it.only("Mint Test", async () => {
        await OrisToken.connect(owner).mint(
            user1.address,
            convertWithDecimal(100, 10 ** 6)
        );
        expect(await OrisToken.balanceOf(user1.address)).to.be.equal(
            convertWithDecimal(100, 10 ** 6)
        );
    });
});
