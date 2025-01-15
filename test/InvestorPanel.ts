// import {
//   CentralRegistry,
//   CentralRegistry__factory,
//   SusumiPlusToken,
//   SusumiPlusToken__factory,
//   BasicSusuFundFactory,
//   BasicSusuFundFactory__factory,
//   InvestorPanel,
//   InvestorPanel__factory,
//   BasicSusuFund,
//   BasicSusuFund__factory,
//   TOKEN,
//   TOKEN__factory,
//   OwnedUpgradeabilityProxy,
//   OwnedUpgradeabilityProxy__factory,
// } from "../typechain";
// import { ethers } from "hardhat";
// import {
//   mineBlocks,
//   convertWithDecimal,
//   zeroAddress,
// } from "./utilities/utilities";
// import { expect } from "chai";
// import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
// var BigNumber = require("big-number");
// const { time } = require("@nomicfoundation/hardhat-network-helpers");

// describe.only("Investor panel Test", async () => {
   

//   let centralRegistry: CentralRegistry;
//   let susumiPlusToken: SusumiPlusToken;
//   let basicSusuFundFactory: BasicSusuFundFactory;
//   let factories: BasicSusuFundFactory;
//   let proxy: OwnedUpgradeabilityProxy;
//   let investorPanel: InvestorPanel;
//   let proxy2: OwnedUpgradeabilityProxy;
//   let investorProxy: InvestorPanel;
//   let basicSusuFund: BasicSusuFund;
//   let susu1: BasicSusuFund;
//   let susu2: BasicSusuFund;
//   let usdt: TOKEN;
//   let owner: SignerWithAddress;
//   let user1: SignerWithAddress;
//   let user2: SignerWithAddress;
//   let user3: SignerWithAddress;
//   let user4: SignerWithAddress;
//   let user5: SignerWithAddress;
//   let user6: SignerWithAddress;
//   let user7: SignerWithAddress;
//   let user8: SignerWithAddress;
//   let user9: SignerWithAddress;
//   let user10: SignerWithAddress;
//   let user11: SignerWithAddress;
//   let user12: SignerWithAddress;
//   let user13: SignerWithAddress;
//   let user14: SignerWithAddress;
//   let nonce: any;
//   let data: any;
  

//   // const ADMIN_ROLE = ethers.utils.keccak256(
//   //   ethers.utils.toUtf8Bytes("ADMIN_ROLE")
//   // );
//   const CYCLE_DURATION = 10 * 60; // 10 minutes
//   const FIRST_CYCLE_DELAY = 5 * 60; // 5 minutes
//   function setCreationDetails(data: any) {
//     return [
//       data.fundValue,
//       data.numSlots,
//       data.nftMetadata,
//       data.uniqueId,
//       data.basicSusuFundAddress,
//     ];
//   }

//   const createSignature = async (
//     _creator: any,
//     _chainId: any,
//     _fundId: any
//   ) => {
//     try {
//       nonce = await owner.getNonce();
//       let message = ethers.solidityPackedKeccak256(
//         ["address", "uint256", "bytes"],
//         [_creator, _chainId, _fundId]
//       );

//       let arrayfiedResult = ethers.getBytes(message);
//       let sig = await owner.signMessage(arrayfiedResult);
//       return sig;
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const createSignatureForClaimReward = async (
//     _user: any,
//     _reward: any,
//     _chainId: any,
//     _transactionId: any
//   ) => {
//     try {
//       nonce = await owner.getNonce();
//       let message = ethers.solidityPackedKeccak256(
//         ["address", "uint256", "uint256", "bytes"],
//         [_user, _reward, _chainId, _transactionId]
//       );

//       let arrayfiedResult = ethers.getBytes(message);
//       let sig = await owner.signMessage(arrayfiedResult);
//       return sig;
//     } catch (error) {
//       console.log(error);
//     }
//   };
  
//   const DonatorCreateSignature = async (
//     _basicFund: any,
//     _user: any,
//     _chainId: any,
//     _amount: any,
//     _transactionId: any
//   ) => {
//     try {
//       nonce = await owner.getNonce();
//       let message = ethers.solidityPackedKeccak256(
//         ["address", "address", "uint256", "uint256", "bytes"],
//         [_basicFund, _user, _chainId, _amount, _transactionId]
//       );

//       let arrayfiedResult = ethers.getBytes(message);
//       let sig = await owner.signMessage(arrayfiedResult);
//       return sig;
//     } catch (error) {
//       console.log(error);
//     }
//   };
  
//   beforeEach(async () => {
//     [
//       owner,
//       user1,
//       user2,
//       user3,
//       user4,
//       user5,
//       user6,
//       user7,
//       user8,
//       user9,
//       user10,
//       user11,
//       user12,
//       user13,
//       user14,
//     ] = await ethers.getSigners();
    
//     // Deploy USDT token
//     usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
//     //Lets mint token on different-2 user
//      console.log("33333333333333333333");
//     await usdt.mint(user1.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user2.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user2.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user3.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user4.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user5.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user6.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user7.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user8.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user9.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user10.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user11.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user12.address, convertWithDecimal(100000, 10 ** 6));
//     await usdt.mint(user13.address, convertWithDecimal(100000, 10 ** 6));
//     // await usdt.mint(user14.address, convertWithDecimal(100000, 10 ** 6));

//     //Deploy central registory contract
//     centralRegistry = await new CentralRegistry__factory(owner).deploy();

//     //Deploy SUSUMI PLUS Token
//     susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
//       await usdt.getAddress(),
//       await centralRegistry.getAddress(),
//       await owner.getAddress()
//     );

//     console.log("33333333333333333333");
//     //Deploy investor proxy contract
//     proxy2 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();

//     //Deploy investor panel contract -------->
//     investorPanel = await new InvestorPanel__factory(owner).deploy();

//    const InitializeData =
//      new InvestorPanel__factory().interface.encodeFunctionData("initialize", [
//        await usdt.getAddress(),
//        await centralRegistry.getAddress(),
//        await owner.getAddress(),
//      ]);
    
    

//     await proxy2.upgradeToAndCall(
//       await investorPanel.getAddress(),
//       InitializeData
//     );
    
//     investorProxy = await new InvestorPanel__factory(owner).attach(await proxy2.getAddress());
    
//     //****************** ****************8 */
    

//     //Deploy master basicsusufund
//     basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
//     //Deploy BASICSUSUFUND FACTORY CONTRACT
//     proxy = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
//     factories = await new BasicSusuFundFactory__factory(owner).deploy();

//     const InitializeData1 =
//       new BasicSusuFundFactory__factory().interface.encodeFunctionData(
//         "initialize",
//         [
//           await basicSusuFund.getAddress(),
//           await susumiPlusToken.getAddress(),
//           await centralRegistry.getAddress(),
//           await proxy2.getAddress(),
//           await usdt.getAddress(),
//           await owner.getAddress(),
//         ]
//       );

//     await proxy.upgradeToAndCall(await factories.getAddress(), InitializeData1);

//     basicSusuFundFactory = await new BasicSusuFundFactory__factory(
//       owner
//     ).attach(await proxy.getAddress());
//     //update facotry contract address in investor panel

//     await investorProxy.setFacotryContract(await proxy.getAddress());
//   });

//   describe("Write test cases of staking ", async () => {
//     it("Should set the correct admin role", async function () {
//       expect(
//         await investorProxy.hasRole(
//           await investorProxy.ADMIN_ROLE(),
//           owner.address
//         )
//       ).to.be.true;
//     });

//     it("Should set the correct USDT token address", async function () {
//       console.log("usdt address", await usdt.getAddress());
//       expect(await investorProxy.usdtToken()).to.equal(await usdt.getAddress());
//     });

//     it("Should create the first cycle correctly", async function () {
//       const currentTime = await time.latest();
//       const cycleInfo = await investorProxy.getCurrentCycleInfo();
       
//       // expect(cycleInfo.startDate).to.be.eq(currentTime+FIRST_CYCLE_DELAY)
//       expect(cycleInfo.startDate).to.be.closeTo(
//         currentTime + FIRST_CYCLE_DELAY,
//         5
//       );
//       expect(cycleInfo.endDate).to.be.closeTo(currentTime +FIRST_CYCLE_DELAY+ CYCLE_DURATION, 5);
//     });

//     describe("Staking", function () {
//       const stakeAmount = convertWithDecimal(100, 10 ** 18);
//       const noOfCycles = 2;

//       beforeEach(async function () {
//         await susumiPlusToken
//           .connect(user1)
//           .approve(await investorProxy.getAddress(), stakeAmount);
//       });

//       it("Should allow staking before first cycle starts", async function () {
//         await susumiPlusToken
//           .connect(owner)
//           .transfer(user1.getAddress(), stakeAmount);
        
//         await investorProxy.connect(user1).stake(stakeAmount, noOfCycles);
         
//         const cycleInfo = await investorProxy.getCurrentCycleInfo();
//         expect(cycleInfo.totalStaked).to.equal(stakeAmount);
//       });

//       it("Should fail if stake amount is zero", async function () {
//         await expect(
//           investorProxy.connect(user1).stake(0, noOfCycles)
//         ).to.be.revertedWith("Amount must be greater than 0");
//       });

//       it("Should fail if user has insufficient balance", async function () {
//         const largeAmount = convertWithDecimal(2000, 10 ** 18);
//         await expect(
//           investorProxy.connect(user1).stake(largeAmount, noOfCycles)
//         ).to.be.revertedWith("User doesn't has enough balances.");
//       });
//     });
//     describe("Cycle Management", function () {
//       it("Should create next cycle after current cycle ends", async function () {
//         const initialCycle = Number(await investorProxy.currentCycle());

//         // Fast forward past cycle end
//         await time.increase(CYCLE_DURATION +FIRST_CYCLE_DELAY+ 1);

//         await investorProxy.performUpkeep("0x");

//         expect(await investorProxy.currentCycle()).to.equal(initialCycle + 1);
//       });

//       it("Should correctly check upkeep needed", async function () {
//         // Fast forward past cycle end
//         await time.increase(CYCLE_DURATION +FIRST_CYCLE_DELAY+ 1);

//         const [upkeepNeeded] = await investorProxy.checkUpkeep("0x");
//         expect(upkeepNeeded).to.be.true;
//       });
//     });

//     describe("Earning Rewards", function () {
//       const rewardAmount = ethers.parseEther("10");

//       beforeEach(async function () {
//         await susumiPlusToken
//           .connect(owner)
//           .approve(await investorProxy.getAddress(), rewardAmount);
//       });

//       it("Should allow earning rewards from whitelisted contract", async function () {
//         await centralRegistry.registerFactoryContract(
//           1,
//           await owner.getAddress()
//         );
//         await centralRegistry.whitelistContract(1, await owner.getAddress());
//         await expect(
//           investorProxy
//             .connect(owner)
//             .earningRewardsInCycles(
//               rewardAmount,
//               1,
//               ethers.toUtf8Bytes("fundId"),
//               await owner.getAddress()
//             )
//         ).to.not.be.reverted;

//         const cycleInfo = await investorProxy.getCurrentCycleInfo();
//         expect(cycleInfo.totalRewards).to.equal(rewardAmount);
//       });

//       it("Should fail earning rewards from non-whitelisted contract", async function () {
//         // await centralRegistry.whitelistContract(1, await owner.getAddress());

//         await expect(
//           investorProxy
//             .connect(owner)
//             .earningRewardsInCycles(
//               rewardAmount,
//               1,
//               ethers.toUtf8Bytes("fundId"),
//               await basicSusuFund.getAddress()
//             )
//         ).to.be.revertedWith("Contract is not whitelisted");
//       });
//     });

//     describe("Lets write test cases of staking and unstaking", async () => {
//       beforeEach("", async () => {
//         await susumiPlusToken.transfer(
//           await user1.getAddress(),
//           convertWithDecimal(1000, 10 ** 18)
//         );
//         await susumiPlusToken.transfer(
//           await user2.getAddress(),
//           convertWithDecimal(1000, 10 ** 18)
//         );
//         await susumiPlusToken.transfer(
//           await user3.getAddress(),
//           convertWithDecimal(1000, 10 ** 18)
//         );

//         await susumiPlusToken.transfer(
//           await user4.getAddress(),
//           convertWithDecimal(1000, 10 ** 18)
//         );

//         await susumiPlusToken.transfer(
//           await user5.getAddress(),
//           convertWithDecimal(1000, 10 ** 18)
//         );

//         await susumiPlusToken
//           .connect(user1)
//           .approve(
//             await investorProxy.getAddress(),
//             convertWithDecimal(10000000, 10 ** 18)
//           );

//         await susumiPlusToken
//           .connect(user2)
//           .approve(
//             await investorProxy.getAddress(),
//             convertWithDecimal(10000000, 10 ** 18)
//           );

//         await susumiPlusToken
//           .connect(user3)
//           .approve(
//             await investorProxy.getAddress(),
//             convertWithDecimal(10000000, 10 ** 18)
//           );
//       });

//       it("Should revert if stake amount is zero", async function () {
//         await expect(
//           investorProxy.connect(user1).stake(0, 1)
//         ).to.be.revertedWith("Amount must be greater than 0");
//       });
//       it("Allowance provided is low.", async () => {
//         await expect(
//           investorProxy.connect(user5).stake(100, 1)
//         ).to.be.revertedWith("Allowance provided is low.");
//       });
//       it("User doesn't has enough balances. then its reverted", async () => {
//         await expect(
//           investorProxy.connect(user6).stake(100, 1)
//         ).to.be.revertedWith("User doesn't has enough balances.");
//       });
//       it("Should revert if number of cycles is zero", async function () {
//         await expect(
//           investorProxy.connect(user1).stake(10, 0)
//         ).to.be.revertedWith("Number of cycles must be greater than zero");
//       });

//       describe("Staking Before First Cycle", function () {
//         it("Should stake correctly before first cycle starts", async function () {
//           const noOfCycles = 2;
//           await investorProxy
//             .connect(user1)
//             .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

//           const userStake = await investorProxy.userStakeMapping(user1.address);
//           expect(userStake.totalStaked).to.equal(
//             convertWithDecimal(100, 10 ** 18)
//           );
//           expect(userStake.isActive).to.be.true;

//           const cycle1 = await investorProxy.stakingCyclesMapping(1);
//           expect(cycle1.totalStaked).to.equal(
//             convertWithDecimal(100, 10 ** 18)
//           );
//         });

//         it("Should set correct unstaking cycle when staking before first cycle", async function () {
//           const noOfCycles = 2;
//           const tx = await investorProxy
//             .connect(user1)
//             .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

//           // Verify the Staked event
//           await expect(tx)
//             .to.emit(investorProxy, "Staked")
//             .withArgs(
//               user1.address,
//               convertWithDecimal(100, 10 ** 18),
//               convertWithDecimal(100, 10 ** 18),
//               noOfCycles + 1,
//               1
//             );
//           //Lest cehck user1 total stake amount
//           expect(
//             (await investorProxy.userStakeMapping(user1.getAddress()))
//               .totalStaked
//           ).to.be.equal(convertWithDecimal(100, 10 ** 18));

//           //Again user will stake amount

//           const tx1 = await investorProxy
//             .connect(user1)
//             .stake(convertWithDecimal(100, 10 ** 18), 1);

//           // Verify the Staked event
//           await expect(tx1)
//             .to.emit(investorProxy, "Staked")
//             .withArgs(user1.address, convertWithDecimal(100, 10 ** 18),convertWithDecimal(200, 10 ** 18), 2, 1);

//           //Lest cehck user1 total stake amount
//           expect(
//             (await investorProxy.userStakeMapping(user1.getAddress()))
//               .totalStaked
//           ).to.be.equal(convertWithDecimal(200, 10 ** 18));

//           //User1 will try to unstake amount greater than staked amount then its reverted
//           await expect(
//             investorProxy
//               .connect(user1)
//               .unStake(convertWithDecimal(201, 10 ** 18))
//           ).to.be.revertedWith("Unstake amount exceeds total staked amount");

//           //If unAthorized user try to unstake token
//           await expect(
//             investorProxy
//               .connect(user7)
//               .unStake(convertWithDecimal(201, 10 ** 18))
//           ).to.be.revertedWith("You are't active user");

//           //User will try to unstake amount before unStakingCycle
//           await expect(
//             investorProxy
//               .connect(user1)
//               .unStake(convertWithDecimal(100, 10 ** 18))
//           ).to.be.revertedWith("Insufficient eligible amount for unstaking");

//           //Lets increase cycle

//           const initialCycle = Number(await investorProxy.currentCycle());
//           console.log("initialCycle", initialCycle);
//           // Fast forward past cycle end
//           await time.increase(CYCLE_DURATION +FIRST_CYCLE_DELAY+ 1);

//           await investorProxy.performUpkeep("0x");

//           expect(await investorProxy.currentCycle()).to.equal(initialCycle + 1);
//           //Now lets user try to unstake thier stake amount but its reverted user1 stake 100 and thier unstaking cycle is 100 its reverted
//           await expect(
//             investorProxy
//               .connect(user1)
//               .unStake(convertWithDecimal(101, 10 ** 18))
//           ).to.be.revertedWith("Insufficient eligible amount for unstaking");

//           await investorProxy
//             .connect(user1)
//             .unStake(convertWithDecimal(10, 10 ** 18));

//           await investorProxy
//             .connect(user1)
//             .unStake(convertWithDecimal(90, 10 ** 18));

//           await expect(
//             investorProxy
//               .connect(user1)
//               .unStake(convertWithDecimal(1, 10 ** 18))
//           ).to.be.revertedWith("Insufficient eligible amount for unstaking");

//           //Lets increase cycle

//           const initialCycle2 = Number(await investorProxy.currentCycle());
//           console.log("initialCycle", initialCycle);
//           // Fast forward past cycle end
//           await time.increase(CYCLE_DURATION + 2);

//           await investorProxy.performUpkeep("0x");

//           expect(await investorProxy.currentCycle()).to.equal(initialCycle + 2);

//           //Lets user1 unstaked amount again because cycle 3 has been started

//           await investorProxy
//             .connect(user1)
//             .unStake(convertWithDecimal(100, 10 ** 18));

//           //Lest cehck user1 total stake amount
//           expect(
//             (await investorProxy.userStakeMapping(user1.getAddress()))
//               .totalStaked
//           ).to.be.equal(0);
//         });
//       });

//       describe("Lets check claim rewards functionality", async () => {
//         beforeEach("", async () => {
//           await basicSusuFundFactory.setSigner(await owner.getAddress());
//         });
//         it("user1 will claim rewrds", async () => {
//           const noOfCycles = 2;
//           await investorProxy
//             .connect(user1)
//             .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

//           const userStake = await investorProxy.userStakeMapping(user1.address);
//           expect(userStake.totalStaked).to.equal(
//             convertWithDecimal(100, 10 ** 18)
//           );
//           expect(userStake.isActive).to.be.true;

//           let signature1: any = await createSignatureForClaimReward(
//             await user2.getAddress(),
//             convertWithDecimal(100, 10 ** 6),
//             1337,
//             "0x"
//           );
//           console.log("signature1", signature1);
//           //Its reverted because user has't stake susu+ token
//           await expect(
//             investorProxy
//               .connect(user2)
//               .claimReward(convertWithDecimal(100, 10 ** 6), "0x", signature1)
//           ).to.be.revertedWith("You are't active user");

//           //Lets make again signature
//           let signature2: any = await createSignatureForClaimReward(
//             await user1.getAddress(),
//             convertWithDecimal(100, 10 ** 6),
//             1337,
//             "0x"
//           );
//           // if signature is invalid then its reverted invalid signer
//           await expect(
//             investorProxy
//               .connect(user1)
//               .claimReward(convertWithDecimal(100, 10 ** 6), "0x", signature1)
//           ).to.be.revertedWith("INVALID SIGNER !");
//           // if contract does't have enough  usdt then its reverted

//           await expect(
//             investorProxy
//               .connect(user1)
//               .claimReward(convertWithDecimal(100, 10 ** 6), "0x", signature2)
//           ).to.be.revertedWith("Contract does't have enoguh balances.");

//           //Lets user1 will claim rewards.

//           await usdt.mint(
//             await investorProxy.getAddress(),
//             convertWithDecimal(10000, 10 ** 6)
//           );
//             //Before  calim let check user1 usdt blances
//             expect(await usdt.balanceOf(user1.getAddress())).to.be.equal(
//               convertWithDecimal(100000, 10 ** 6)
//             );
//           await investorProxy
//              .connect(user1)
//              .claimReward(convertWithDecimal(100, 10 ** 6), "0x", signature2);

//            //After  calim let check user1 usdt blances
//             expect(await usdt.balanceOf(user1.getAddress())).to.be.equal(
//               convertWithDecimal(100100, 10 ** 6)
//             );
//           //Again try to claim rewards then its reverted

//           await expect(
//             investorProxy
//               .connect(user1)
//               .claimReward(convertWithDecimal(100, 10 ** 6), "0x", signature1)
//           ).to.be.revertedWith("Rewards already claim");
//         });
//       });
//     });
//   });
// });
