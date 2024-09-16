// import {
//   CentralRegistry,
//   CentralRegistry__factory,
//   InvestorPanel,
//   InvestorPanel__factory,
//   TOKEN,
//   TOKEN__factory,
//   SusumiPlusToken,
//   SusumiPlusToken__factory,
// } from "../typechain";
// import { ethers } from "hardhat";
// // import { utils as ethersUtils } from "ethers"; // Import utils from ethers
// // const ethersUtils = require("ethers").utils; // Import utils directly from ethers

// import { mineBlocks, convertWithDecimal } from "./utilities/utilities";
// import { expect } from "chai";
// import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
// var BigNumber = require("big-number");

// describe("Test", async () => {
//   let investorPanel: InvestorPanel;
//   let susumiPlusToken: SusumiPlusToken;
//   let centralRegistry: CentralRegistry;
//   let usdt: TOKEN;
//   let susu: TOKEN;
//   let owner: SignerWithAddress;
//   let user1: SignerWithAddress;
//   let user2: SignerWithAddress;
//   let factoryContract: SignerWithAddress;
//     let whitelistedContract: SignerWithAddress;
// const minLockAmount = convertWithDecimal(1000000, 10 ** 18);

//   beforeEach(async () => {
//     [owner, user1, user2, factoryContract, whitelistedContract] =
//       await ethers.getSigners();
//     //Deploy central
//     centralRegistry = await new CentralRegistry__factory(owner).deploy();

//     // Deploy USDT token
//     usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
//     susu = await new TOKEN__factory(owner).deploy(
//       "Susumi Plus Token",
//       "SUSU+",
//       18
//     );

//     investorPanel = await new InvestorPanel__factory(owner).deploy(susu, usdt);

//       await susu.mint(user1, convertWithDecimal(10000000000, 10 ** 18));
//     await susu.mint(user2, convertWithDecimal(10000000000, 10 ** 18));
//       await susu.mint(owner, convertWithDecimal(10000000000, 10 ** 18));

//       await usdt.mint(owner, convertWithDecimal(10000000000, 10 **6));
      
      
//   });

//   describe("Deployment", function () {
//     it("should set the correct admin role", async function () {
//       const adminRole = await investorPanel.ADMIN_ROLE();
//       expect(await investorPanel.hasRole(adminRole, owner.address)).to.equal(
//         true
//       );
//     });
      
//       it("should set the correct SUSU+ and USDT token addresses", async function () {
//         expect(await investorPanel.susumiPlusToken()).to.equal(
//           susu
//         );
//         expect(await investorPanel.usdtToken()).to.equal(usdt);
//       });

//       it("should initialize tiers correctly", async function () {
//         const tier1 = await investorPanel.tiers(1);
//         expect(tier1.multiplier).to.equal(1);
//         expect(tier1.duration).to.equal(30 * 24 * 60 * 60); // 30 days in seconds

//         const tier5 = await investorPanel.tiers(5);
//         expect(tier5.multiplier).to.equal(30);
//         expect(tier5.duration).to.equal(730 * 24 * 60 * 60); // 2 years in seconds
//       });



//   });
    
//     describe("Lock Tokens", function () {
//       it("should lock tokens successfully", async function () {
//         await susu
//           .connect(user1)
//           .approve(investorPanel, minLockAmount);

//         await expect(investorPanel.connect(user1).lockTokens(minLockAmount, 1))
//           .to.emit(investorPanel, "TokensLocked")
//           .withArgs(user1.address, minLockAmount, 30 * 24 * 60 * 60); // 30 days

//         const lockInfo = await investorPanel.getLockedTokens(user1.address);
//         expect(lockInfo[0]).to.equal(minLockAmount); // Amount
//       });

//       it("should revert if amount is below the minimum lock threshold", async function () {
//         //   const lowAmount = ethers.utils.parseUnits("500000", 18); // 0.5 million SUSU+
//           const lowAmount=convertWithDecimal(500000,10**18);
//         await susu
//           .connect(user1)
//           .approve(investorPanel, lowAmount);

//         await expect(
//           investorPanel.connect(user1).lockTokens(lowAmount, 1)
//         ).to.be.revertedWith("Amount below minimum lock threshold");
//       });

//       it("should revert if the lock period is invalid", async function () {
//         await susu
//           .connect(user1)
//           .approve(investorPanel, minLockAmount);

//         await expect(
//           investorPanel.connect(user1).lockTokens(minLockAmount, 6)
//         ).to.be.revertedWith("Invalid lock period");
//       });
//     });

//     // describe.only("Earnings Distribution", function () {
//     //   beforeEach(async function () {
//     //     // Lock tokens for user1 and user2
//     //     await susu
//     //       .connect(user1)
//     //       .approve(investorPanel, minLockAmount);
//     //     await investorPanel.connect(user1).lockTokens(minLockAmount, 1); // Tier 1

//     //     await susu
//     //       .connect(user2)
//     //       .approve(investorPanel, minLockAmount);
//     //     await investorPanel.connect(user2).lockTokens(minLockAmount, 3); // Tier 3

//     //     // Transfer USDT to the contract for distribution
//     //     await usdt.connect(owner).transfer(
//     //       investorPanel,
//     //       convertWithDecimal(1000000,10**6)
//     //     ); // 1 million USDT
//     //   });

//     //   it("should distribute earnings after a cycle is completed", async function () {
//     //     // Fast forward time to complete a cycle
//     //     await ethers.provider.send("evm_increaseTime", [30 * 24 * 60 * 60]); // 30 days
//     //     await ethers.provider.send("evm_mine", []);

//     //     await expect(investorPanel.connect(owner).distributeEarnings()).to.emit(
//     //       investorPanel,
//     //       "EarningsDistributed"
//     //     );

//     //     // Check USDT balance after distribution
//     //     const user1Balance = await usdt.balanceOf(user1.address);
//     //     const user2Balance = await usdt.balanceOf(user2.address);
//     //     expect(user1Balance).to.be.gt(0);
//     //     expect(user2Balance).to.be.gt(0);
//     //   });

//     //   it("should revert if the cycle is not yet complete", async function () {
//     //     await expect(
//     //       investorPanel.connect(owner).distributeEarnings()
//     //     ).to.be.revertedWith("Cycle not yet complete");
//     //   });
//     // });



// });
