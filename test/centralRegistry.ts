// import {
//   CentralRegistry,
//   CentralRegistry__factory,
// } from "../typechain";
// import { ethers } from "hardhat";
// // import { utils as ethersUtils } from "ethers"; // Import utils from ethers
// // const ethersUtils = require("ethers").utils; // Import utils directly from ethers

// import { mineBlocks, convertWithDecimal } from "./utilities/utilities";
// import { expect } from "chai";
// import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
// var BigNumber = require("big-number");

// let centralRegistry: CentralRegistry;
// let owner: SignerWithAddress;

// describe("Test", async () => {
//   let centralRegistry: CentralRegistry;
//   let owner: SignerWithAddress;
//   let user1: SignerWithAddress;
//   let user2: SignerWithAddress;
//   let factoryContract: SignerWithAddress;
//   let whitelistedContract: SignerWithAddress;

//   beforeEach(async () => {
//     [owner, user1, user2, factoryContract, whitelistedContract] =
//       await ethers.getSigners();

//     //Deploy central registory contract
//     centralRegistry = await new CentralRegistry__factory(owner).deploy();
//   });

//   describe("Deployment", function () {
//     it("Should assign ADMIN_ROLE and WHITELISTED_CONTRACT_ROLE to the deployer", async function () {
//       const adminRole = await centralRegistry.ADMIN_ROLE();
//       const whitelistedContractRole =
//         await centralRegistry.WHITELISTED_CONTRACT_ROLE();

//       expect(await centralRegistry.hasRole(adminRole, owner.address)).to.be
//         .true;
//       expect(
//         await centralRegistry.hasRole(whitelistedContractRole, owner.address)
//       ).to.be.true;
//     });
//   });

//   describe("Registering Factory Contracts", function () {
//     it("Should allow only ADMIN_ROLE to register a factory contract", async function () {
//       await expect(
//         centralRegistry.connect(user1).registerFactoryContract(user2.address)
//       ).to.be.reverted;

//       await centralRegistry.registerFactoryContract(user1.address);
//       expect(await centralRegistry.factoryContracts(user1.address)).to.be.true;
//     });

//     it("Should emit FactoryContractRegistered event", async function () {
//       await expect(centralRegistry.registerFactoryContract(user1.address))
//         .to.emit(centralRegistry, "FactoryContractRegistered")
//         .withArgs(user1.address);
//     });

//     describe("Whitelisting Contracts", function () {
//       beforeEach(async function () {
//         await centralRegistry
//           .connect(owner)
//           .registerFactoryContract(factoryContract.address.toLowerCase());
//       });

//       it.only("Should allow a factory contract to whitelist a contract", async function () {
//         console.log(
//           "isdsfff",
//           await centralRegistry.factoryContracts(factoryContract.address)
//         );
//         console.log("factory contract", factoryContract.address);
//         const factory = factoryContract.address.toLowerCase();
//         await centralRegistry
//           .connect(factoryContract)
//           .whitelistContract(whitelistedContract.address);
//         expect(
//           await centralRegistry.whitelistedContracts(
//             whitelistedContract.address
//           )
//         ).to.be.true;
//       });

//       it.only("Should emit ContractWhitelisted event", async function () {
//         await expect(
//           centralRegistry
//             .connect(factoryContract)
//             .whitelistContract(whitelistedContract.address)
//         )
//           .to.emit(centralRegistry, "ContractWhitelisted")
//           .withArgs(whitelistedContract.address);
//       });

//       it.only("Should not allow a non-factory contract to whitelist a contract", async function () {
//         await expect(
//           centralRegistry
//             .connect(owner)
//             .whitelistContract(whitelistedContract.address)
//         ).to.be.revertedWith("Caller is not an authorized factory contract");
//       });
//     });

//     // describe("Removing Contracts from Whitelist", function () {
//     //   beforeEach(async function () {
//     //     await centralRegistry
//     //       .connect(owner)
//     //       .registerFactoryContract(factoryContract.address);
//     //     await centralRegistry
//     //       .connect(factoryContract)
//     //       .whitelistContract(whitelistedContract.address);
//     //   });

//     //   it("Should allow a factory contract to remove a contract from the whitelist", async function () {
//     //     await centralRegistry
//     //       .connect(factoryContract)
//     //       .removeContractFromWhitelist(whitelistedContract.address);
//     //     expect(
//     //       await centralRegistry.whitelistedContracts(
//     //         whitelistedContract.address
//     //       )
//     //     ).to.be.false;
//     //   });

//     //   it("Should emit ContractRemovedFromWhitelist event", async function () {
//     //     await expect(
//     //       centralRegistry
//     //         .connect(factoryContract)
//     //         .removeContractFromWhitelist(whitelistedContract.address)
//     //     )
//     //       .to.emit(centralRegistry, "ContractRemovedFromWhitelist")
//     //       .withArgs(whitelistedContract.address);
//     //   });

//     //   it("Should not allow a non-factory contract to remove a contract from the whitelist", async function () {
//     //     await expect(
//     //       centralRegistry
//     //         .connect(user1)
//     //         .removeContractFromWhitelist(whitelistedContract.address)
//     //     ).to.be.revertedWith("AccessControl: account");
//     //   });
//     // });
//   });
// });
