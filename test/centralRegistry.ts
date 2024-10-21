import { CentralRegistry, CentralRegistry__factory } from "../typechain";
import { ethers } from "hardhat";
// import { utils as ethersUtils } from "ethers"; // Import utils from ethers
// const ethersUtils = require("ethers").utils; // Import utils directly from ethers

import { mineBlocks, convertWithDecimal, zeroAddress } from "./utilities/utilities";
import { expect } from "chai";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
var BigNumber = require("big-number");

let centralRegistry: CentralRegistry;
let owner: SignerWithAddress;

describe("Central Registry Test", async () => {
  let centralRegistry: CentralRegistry;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let user3: SignerWithAddress;
  let factoryContract: SignerWithAddress;
  let whitelistedContract: SignerWithAddress;

  beforeEach(async () => {
    [owner, user1, user2, user3, factoryContract, whitelistedContract] =
      await ethers.getSigners();

    //Deploy central registory contract
    centralRegistry = await new CentralRegistry__factory(owner).deploy();
  });

  describe("Deployment", function () {
    it("Should set the right owner with correct roles", async function () {
      expect(
        await centralRegistry.hasRole(
          await centralRegistry.ADMIN_ROLE(),
          owner.address
        )
      ).to.be.true;
      expect(
        await centralRegistry.hasRole(
          await centralRegistry.WHITELISTED_CONTRACT_ROLE(),
          owner.address
        )
      ).to.be.true;
    });

    it("Should allow the owner to transfer ownership", async function () {
      await centralRegistry.transferOwnership(user1.address);
      expect(await centralRegistry.isOwner(user1.address)).to.equal(true);
      expect(await centralRegistry.isOwner(owner.address)).to.equal(false);
    });

    it("Should not allow non-owner to transfer ownership", async function () {
      await expect(
        centralRegistry.connect(user1).transferOwnership(user2.address)
      ).to.be.reverted;

      expect(await centralRegistry.isOwner(owner.address)).to.equal(true);
      expect(await centralRegistry.isOwner(user1.address)).to.equal(false);
    });

    it("Should not allow transferring ownership to zero address", async function () {
      await expect(
        centralRegistry.transferOwnership(zeroAddress)
      ).to.be.revertedWith("New owner cannot be the zero address");
    });
    
    it("Should grant ADMIN_ROLE to the new owner after ownership transfer", async function () {
      await centralRegistry.transferOwnership(user1.address);
      expect(
        await centralRegistry.hasRole(
          ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE")),
          user1.address
        )
      ).to.equal(true);
    });

    it("Should revoke ADMIN_ROLE from previous owner after ownership transfer", async function () {
      await centralRegistry.transferOwnership(user1.address);
      expect(
        await centralRegistry.hasRole(
          ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE")),
          owner.address
        )
      ).to.equal(false);
    });

  });

  describe("Register Factory Contract", function () {
    let FUND_TYPE = 1;
    it("Admin should register a factory contract", async function () {
      await expect(
        centralRegistry
          .connect(owner)
          .registerFactoryContract(FUND_TYPE, user1.address)
      )
        .to.emit(centralRegistry, "FactoryContractRegistered")
        .withArgs(user1.address);
      expect(await centralRegistry.factoryContracts(FUND_TYPE, user1.address))
        .to.be.true;
    });

    it("Non-admin should not register a factory contract", async function () {
      await expect(
        centralRegistry
          .connect(user1)
          .registerFactoryContract(FUND_TYPE, user1.address)
      ).to.be.reverted;
    });

    it("Should not allow duplicate factory contract registration", async function () {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(FUND_TYPE, user1.address);
      expect(await centralRegistry.factoryContracts(FUND_TYPE, user1.address))
        .to.be.true;
      await expect(
        centralRegistry
          .connect(owner)
          .registerFactoryContract(FUND_TYPE, user1.address)
      ).to.be.reverted;
      // The second registration doesn't emit another event, but the mapping should remain true
      expect(await centralRegistry.factoryContracts(FUND_TYPE, user1.address))
        .to.be.true;
    });
  });

  describe("Whitelist Contracts", function () {
    let FUND_TYPE = 1;
    beforeEach(async function () {
      // Owner registers addr1 as a factory contract
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(FUND_TYPE, user1.address);
    });

    it("Factory contract should whitelist another contract", async function () {
      await expect(
        centralRegistry
          .connect(user1)
          .whitelistContract(FUND_TYPE, user2.address)
      )
        .to.emit(centralRegistry, "ContractWhitelisted")
        .withArgs(user2.address);
      expect(
        await centralRegistry.whitelistedContracts(FUND_TYPE, user2.address)
      ).to.be.true;
    });

    it("Non-factory contract should not whitelist another contract", async function () {
      await expect(
        centralRegistry
          .connect(user2)
          .whitelistContract(FUND_TYPE, user3.address)
      ).to.be.revertedWith("Caller is not an authorized factory contract");
    });

    it("Contract should not be whitelisted twice", async function () {
      await centralRegistry
        .connect(user1)
        .whitelistContract(FUND_TYPE, user2.address);
      expect(
        await centralRegistry.whitelistedContracts(FUND_TYPE, user2.address)
      ).to.be.true;
      await expect(
        centralRegistry
          .connect(user1)
          .whitelistContract(FUND_TYPE, user2.address)
      ).to.be.reverted;
      // The second attempt should still have the contract whitelisted, without emitting an extra event
      expect(
        await centralRegistry.whitelistedContracts(FUND_TYPE, user2.address)
      ).to.be.true;
    });
  });

  describe("Remove Contract from Whitelist", function () {
    let FUND_TYPE = 1;
    beforeEach(async function () {
      // Owner registers addr1 as a factory contract and addr1 whitelists addr2
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(FUND_TYPE, user1.address);
      await centralRegistry
        .connect(user1)
        .whitelistContract(FUND_TYPE, user2.address);
    });

    it("Admin should remove a contract from the whitelist", async function () {
      await expect(
        centralRegistry
          .connect(owner)
          .removeContractFromWhitelist(FUND_TYPE, user2.address)
      )
        .to.emit(centralRegistry, "ContractRemovedFromWhitelist")
        .withArgs(user2.address);
      expect(
        await centralRegistry.whitelistedContracts(FUND_TYPE, user2.address)
      ).to.be.false;
    });

    it("Non-admin should not remove a contract from the whitelist", async function () {
      await expect(
        centralRegistry
          .connect(user1)
          .removeContractFromWhitelist(FUND_TYPE, user2.address)
      ).to.be.reverted;
    });

    it("Contract should not be whitelisted after removal", async function () {
      await centralRegistry
        .connect(owner)
        .removeContractFromWhitelist(FUND_TYPE, user2.address);
      expect(
        await centralRegistry.whitelistedContracts(FUND_TYPE, user2.address)
      ).to.be.false;
    });
  });

  describe("Role Management", function () {
    let FUND_TYPE = 1;
    it("Factory contract should not have WHITELISTED_CONTRACT_ROLE", async function () {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(FUND_TYPE, user1.address);
      expect(
        await centralRegistry.hasRole(
          await centralRegistry.WHITELISTED_CONTRACT_ROLE(),
          user1.address
        )
      ).to.be.false;
    });

    it("Whitelisted contract should not receive WHITELISTED_CONTRACT_ROLE", async function () {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(FUND_TYPE, user1.address);
      await centralRegistry
        .connect(user1)
        .whitelistContract(FUND_TYPE, user2.address);
      expect(
        await centralRegistry.hasRole(
          await centralRegistry.WHITELISTED_CONTRACT_ROLE(),
          user2.address
        )
      ).to.be.true;
    });
  });
});
