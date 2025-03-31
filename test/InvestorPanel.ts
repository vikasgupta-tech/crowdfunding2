import {
  CentralRegistry,
  CentralRegistry__factory,
  SusumiPlusToken,
  SusumiPlusToken__factory,
  BasicSusuFundFactory,
  BasicSusuFundFactory__factory,
  InvestorPanel,
  InvestorPanel__factory,
  BasicSusuFund,
  BasicSusuFund__factory,
  TOKEN,
  TOKEN__factory,
  OwnedUpgradeabilityProxy,
  OwnedUpgradeabilityProxy__factory,
} from "../typechain";
import { ethers } from "hardhat";
import {
  mineBlocks,
  convertWithDecimal,
  zeroAddress,
} from "./utilities/utilities";
import { expect } from "chai";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
var BigNumber = require("big-number");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Investor Cylce panel Test", async () => {
  let centralRegistry: CentralRegistry;
  let susumiPlusToken: SusumiPlusToken;
  let basicSusuFundFactory: BasicSusuFundFactory;
  let factories: BasicSusuFundFactory;
  let proxy: OwnedUpgradeabilityProxy;
  let investorPanel: InvestorPanel;
  let proxy2: OwnedUpgradeabilityProxy;
  let investorProxy: InvestorPanel;
  let basicSusuFund: BasicSusuFund;
  let susu1: BasicSusuFund;
  let susu2: BasicSusuFund;
  let usdt: TOKEN;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let user3: SignerWithAddress;
  let user4: SignerWithAddress;
  let user5: SignerWithAddress;
  let user6: SignerWithAddress;
  let user7: SignerWithAddress;
  let user8: SignerWithAddress;
  let user9: SignerWithAddress;
  let user10: SignerWithAddress;
  let user11: SignerWithAddress;
  let user12: SignerWithAddress;
  let user13: SignerWithAddress;
  let user14: SignerWithAddress;
  let nonce: any;
  let data: any;

  // const ADMIN_ROLE = ethers.utils.keccak256(
  //   ethers.utils.toUtf8Bytes("ADMIN_ROLE")
  // );
  const CYCLE_DURATION = 20 * 60; // 10 minutes
  const FIRST_CYCLE_DELAY = 10 * 60; // 5 minutes
  function setCreationDetails(data: any) {
    return [
      data.fundValue,
      data.numSlots,
      data.nftId,
      data.nftMetadata,
      data.uniqueId,
      data.basicSusuFundAddress,
    ];
  }

  const createSignature = async (
    _creator: any,
    _chainId: any,
    _fundId: any
  ) => {
    try {
      nonce = await owner.getNonce();
      let message = ethers.solidityPackedKeccak256(
        ["address", "uint256", "bytes"],
        [_creator, _chainId, _fundId]
      );

      let arrayfiedResult = ethers.getBytes(message);
      let sig = await owner.signMessage(arrayfiedResult);
      return sig;
    } catch (error) {
      console.log(error);
    }
  };

  const createSignatureForClaimReward = async (
    _user: any,
    _reward: any,
    _chainId: any,
    _transactionId: any
  ) => {
    try {
      nonce = await owner.getNonce();
      let message = ethers.solidityPackedKeccak256(
        ["address", "uint256", "uint256", "bytes"],
        [_user, _reward, _chainId, _transactionId]
      );

      let arrayfiedResult = ethers.getBytes(message);
      let sig = await owner.signMessage(arrayfiedResult);
      return sig;
    } catch (error) {
      console.log(error);
    }
  };

  const DonatorCreateSignature = async (
    _basicFund: any,
    _user: any,
    _chainId: any,
    _amount: any,
    _transactionId: any
  ) => {
    try {
      nonce = await owner.getNonce();
      let message = ethers.solidityPackedKeccak256(
        ["address", "address", "uint256", "uint256", "bytes"],
        [_basicFund, _user, _chainId, _amount, _transactionId]
      );

      let arrayfiedResult = ethers.getBytes(message);
      let sig = await owner.signMessage(arrayfiedResult);
      return sig;
    } catch (error) {
      console.log(error);
    }
  };

  beforeEach(async () => {
    [
      owner,
      user1,
      user2,
      user3,
      user4,
      user5,
      user6,
      user7,
      user8,
      user9,
      user10,
      user11,
      user12,
      user13,
      user14,
    ] = await ethers.getSigners();

    // Deploy USDT token
    usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
    //Lets mint token on different-2 user

    await usdt.mint(user1.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user2.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user2.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user3.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user4.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user5.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user6.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user7.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user8.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user9.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user10.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user11.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user12.address, convertWithDecimal(100000, 10 ** 6));
    await usdt.mint(user13.address, convertWithDecimal(100000, 10 ** 6));
    // await usdt.mint(user14.address, convertWithDecimal(100000, 10 ** 6));

    //Deploy central registory contract
    centralRegistry = await new CentralRegistry__factory(owner).deploy();

    //Deploy SUSUMI PLUS Token
    susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
      await usdt.getAddress(),
      await centralRegistry.getAddress(),
      await owner.getAddress()
    );

    //Deploy investor proxy contract
    proxy2 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();

    //Deploy investor panel contract -------->
    investorPanel = await new InvestorPanel__factory(owner).deploy();

    const InitializeData =
      new InvestorPanel__factory().interface.encodeFunctionData("initialize", [
        await usdt.getAddress(),
        await centralRegistry.getAddress(),
        await owner.getAddress(),
      ]);

    await proxy2.upgradeToAndCall(
      await investorPanel.getAddress(),
      InitializeData
    );

    investorProxy = await new InvestorPanel__factory(owner).attach(
      await proxy2.getAddress()
    );

    //****************** ****************8 */

    //Deploy master basicsusufund
    basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
    //Deploy BASICSUSUFUND FACTORY CONTRACT
    proxy = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
    factories = await new BasicSusuFundFactory__factory(owner).deploy();

    const InitializeData1 =
      new BasicSusuFundFactory__factory().interface.encodeFunctionData(
        "initialize",
        [
          await basicSusuFund.getAddress(),
          await susumiPlusToken.getAddress(),
          await centralRegistry.getAddress(),
          await proxy2.getAddress(),
          await usdt.getAddress(),
          await owner.getAddress(),
        ]
      );

    await proxy.upgradeToAndCall(await factories.getAddress(), InitializeData1);

    basicSusuFundFactory = await new BasicSusuFundFactory__factory(
      owner
    ).attach(await proxy.getAddress());
    //update facotry contract address in investor panel

    await investorProxy.setFacotryContract(await proxy.getAddress());
  });

  describe("Write test cases of cycle in staking contract ", async () => {
    it("Should set the correct admin role", async function () {
      expect(
        await investorProxy.hasRole(
          await investorProxy.ADMIN_ROLE(),
          owner.address
        )
      ).to.be.true;
    });

    it("Should set the correct USDT token address", async function () {
      console.log("usdt address", await usdt.getAddress());
      expect(await investorProxy.usdtToken()).to.equal(await usdt.getAddress());
    });

    // it.only("Should create the first cycle correctly", async function () {
    //   const currentTime = await time.latest();
    //   const cycleInfo = await investorProxy.getCurrentCycleInfo();
    //   // expect((cycleInfo.startDate).toString()).to.be.eql(0);
    //   // expect(cycleInfo.endDate.toString()).to.be.eql(0);
    //   // Fast forward past cycle end
    //   await time.increase(CYCLE_DURATION + FIRST_CYCLE_DELAY + 1);

    //   await investorProxy.performUpkeep("0x");
    //   // expect(cycleInfo.startDate).to.be.eq(currentTime+FIRST_CYCLE_DELAY)

    //   const cycleInfo1 = await investorProxy.getCurrentCycleInfo();
    //   expect(cycleInfo1.startDate).to.be.closeTo(
    //     currentTime + FIRST_CYCLE_DELAY,
    //     5
    //   );
    //   expect(cycleInfo1.endDate).to.be.closeTo(
    //     currentTime + FIRST_CYCLE_DELAY + CYCLE_DURATION,
    //     5
    //   );
    // });

    describe("Staking", function () {
      const stakeAmount = convertWithDecimal(100, 10 ** 18);
      const noOfCycles = 2;

      beforeEach(async function () {
        await susumiPlusToken
          .connect(user1)
          .approve(await investorProxy.getAddress(), stakeAmount);
      });

      it("Should allow staking before first cycle starts", async function () {
        await susumiPlusToken
          .connect(owner)
          .transfer(user1.getAddress(), stakeAmount);
        console.log("current cycle ", await investorProxy.currentCycle());
        expect(await investorProxy.currentCycle()).to.be.eq(0);
        await investorProxy.connect(user1).stake(stakeAmount, noOfCycles);

        // Fast forward past cycle end
        await time.increase(FIRST_CYCLE_DELAY + 1);

        await investorProxy.performUpkeep("0x");
        console.log("current cycle ", await investorProxy.currentCycle());
        expect(await investorProxy.currentCycle()).to.be.eq(1);
        const cycleInfo = await investorProxy.getCurrentCycleInfo();
        console.log("cycleInfo", cycleInfo);
        expect(
          (await investorProxy.userStakeMapping(await user1.getAddress()))
            .totalStaked
        ).to.equal(stakeAmount);
      });

      it("Should fail if stake amount is zero", async function () {
        await expect(
          investorProxy.connect(user1).stake(0, noOfCycles)
        ).to.be.revertedWith("Amount must be greater than 0");
      });

      it("Should fail if user has insufficient balance", async function () {
        const largeAmount = convertWithDecimal(2000, 10 ** 18);
        await expect(
          investorProxy.connect(user1).stake(largeAmount, noOfCycles)
        ).to.be.revertedWith("User doesn't has enough balances.");
      });
    });
    describe("Cycle Management", function () {
      it("Should create next cycle after current cycle ends", async function () {
        const initialCycle = Number(await investorProxy.currentCycle());

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION + FIRST_CYCLE_DELAY + 1);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(initialCycle + 1);
      });

      it("Should correctly check upkeep needed", async function () {
        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION + FIRST_CYCLE_DELAY + 1);

        const [upkeepNeeded] = await investorProxy.checkUpkeep("0x");
        expect(upkeepNeeded).to.be.true;
      });
    });

    describe("Earning Rewards", function () {
      const rewardAmount = ethers.parseEther("10");

      beforeEach(async function () {
        await susumiPlusToken
          .connect(owner)
          .approve(await investorProxy.getAddress(), rewardAmount);
      });

      it("Should allow earning rewards from whitelisted contract", async function () {
        await centralRegistry.registerFactoryContract(
          1,
          await owner.getAddress()
        );
        await centralRegistry.whitelistContract(1, await user1.getAddress());

        await usdt
          .connect(user1)
          .approve(
            await investorProxy.getAddress(),
            convertWithDecimal(1000000000, 10 ** 6)
          );

        await investorProxy
          .connect(user1)
          .earningRewardsInCycles(
            convertWithDecimal(1000, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user1.getAddress()
          );
        await time.increase(FIRST_CYCLE_DELAY);
        await investorProxy.performUpkeep("0x");
        const cycleInfo = await investorProxy.getCurrentCycleInfo();

        // console.log("cycleInfo", cycleInfo.);
        expect(cycleInfo.cycleTotalRewards).to.equal(
          convertWithDecimal(1000, 10 ** 6)
        );
      });

      it("Should fail earning rewards from non-whitelisted contract", async function () {
        // await centralRegistry.whitelistContract(1, await owner.getAddress());

        await expect(
          investorProxy
            .connect(owner)
            .earningRewardsInCycles(
              rewardAmount,
              1,
              ethers.toUtf8Bytes("fundId"),
              await basicSusuFund.getAddress()
            )
        ).to.be.revertedWith("Contract is not whitelisted");
      });
    });

    describe("Lets write test cases of staking and unstaking", async () => {
      beforeEach("", async () => {
        await susumiPlusToken.transfer(
          await user1.getAddress(),
          convertWithDecimal(1000, 10 ** 18)
        );
        await susumiPlusToken.transfer(
          await user2.getAddress(),
          convertWithDecimal(1000, 10 ** 18)
        );
        await susumiPlusToken.transfer(
          await user3.getAddress(),
          convertWithDecimal(1000, 10 ** 18)
        );

        await susumiPlusToken.transfer(
          await user4.getAddress(),
          convertWithDecimal(1000, 10 ** 18)
        );

        await susumiPlusToken.transfer(
          await user5.getAddress(),
          convertWithDecimal(1000, 10 ** 18)
        );

        await susumiPlusToken
          .connect(user1)
          .approve(
            await investorProxy.getAddress(),
            convertWithDecimal(10000000, 10 ** 18)
          );

        await susumiPlusToken
          .connect(user2)
          .approve(
            await investorProxy.getAddress(),
            convertWithDecimal(10000000, 10 ** 18)
          );

        await susumiPlusToken
          .connect(user3)
          .approve(
            await investorProxy.getAddress(),
            convertWithDecimal(10000000, 10 ** 18)
          );

        //Lets make owner as facotry contract as testing
        await centralRegistry.registerFactoryContract(
          1,
          await owner.getAddress()
        );
        //Lets make user1 as whitelisted so that user1 can add usdt in cycle
        await centralRegistry.whitelistContract(1, await user13.getAddress());

        //User1 will aprove usdt
        await usdt
          .connect(user13)
          .approve(
            await investorProxy.getAddress(),
            convertWithDecimal(30000000, 10 ** 6)
          );
      });

      describe("Multiple Stakes and Partial Unstake Scenario", function () {
        // it.only("should correctly handle multiple stakes and partial unstake", async function () {
        //   // Start first cycle
        //   await time.increase(FIRST_CYCLE_DELAY);
        //   await investorProxy.performUpkeep("0x");

        //   // Setup initial stakes exactly as specified
        //   // Stake 100 tokens for Cycle 1
        //   await investorProxy.connect(user1).stake(
        //     convertWithDecimal(100, 10 ** 6),
        //     1 // Will be eligible to unstake after 1 cycle
        //   );

        //   // Move to next cycle and stake 150 tokens for Cycle 2
        //   await time.increase(CYCLE_DURATION);
        //   await investorProxy.performUpkeep("0x");
        //   await investorProxy
        //     .connect(user1)
        //     .stake(convertWithDecimal(150, 10 ** 6), 2);

        //   // Move to next cycle and stake 200 tokens for Cycle 3
        //   await time.increase(CYCLE_DURATION);
        //   await investorProxy.performUpkeep("0x");
        //   await investorProxy
        //     .connect(user1)
        //     .stake(convertWithDecimal(200, 10 ** 6), 3);

        //   // Verify initial state
        //   const initialStake = await investorProxy.userStakeMapping(
        //     user1.address
        //   );
        //   expect(initialStake.totalStaked).to.equal(
        //     convertWithDecimal(450, 10 ** 6)
        //   );

        //   // Move forward enough cycles to make first two stakes eligible for unstaking
        //   await time.increase(CYCLE_DURATION * 2);
        //   await investorProxy.performUpkeep("0x");

        //   // Verify eligible unstake amount
        //   const eligibleAmount =
        //     await investorProxy.calculateEligibleUnstakeAmount(user1.address);
        //   expect(eligibleAmount).to.equal(convertWithDecimal(250, 10 ** 6)); // 100 + 150

        //   // Perform the unstake of 175 tokens
        //   await investorProxy
        //     .connect(user1)
        //     .unstake(convertWithDecimal(150, 10 ** 6));

        //   // Get final state
        //   const finalStake = await investorProxy.userStakeMapping(user1.address);

        //   // Verify final total staked amount
        //   expect(finalStake.totalStaked).to.equal(
        //     convertWithDecimal(275, 10 ** 6)
        //   );

        //   // Verify remaining unstaking cycles and amounts
        //   const user: any = await investorProxy.userStakeMapping(user1.address);

        //   // // Helper function to find amount for specific unstaking cycle
        //   // const getAmountForCycle = async (cycleNumber:any) => {
        //   //   for (let i = 0; i < user.unStakingCycle.length; i++) {
        //   //     if (user.unStakingCycle[i].eq(cycleNumber)) {
        //   //       return await investorProxy.unStakingCycleAmount(
        //   //         user1.address,
        //   //         cycleNumber
        //   //       );
        //   //     }
        //   //   }
        //   //   return ethers.BigNumber.from(0);
        //   // };

        //   // // Verify Cycle 2 remaining amount (should be 75 tokens)
        //   // const cycle2Amount = await getAmountForCycle(2);
        //   // expect(cycle2Amount).to.equal(ethers.utils.parseEther("75"));

        //   // // Verify Cycle 3 amount (should remain unchanged at 200 tokens)
        //   // const cycle3Amount = await getAmountForCycle(3);
        //   // expect(cycle3Amount).to.equal(ethers.utils.parseEther("200"));
        // });
        it("Lets user will stake susu token in multiple times", async () => {
          // Setup initial stakes

          await susumiPlusToken.transfer(
            await user1.getAddress(),
            convertWithDecimal(10000, 10 ** 18)
          );
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(1500, 10 ** 18), 1);

          // Setup initial stakes
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(1800, 10 ** 18), 1);

          // Setup initial stakes
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(3700, 10 ** 18), 1);

          let eleibleAmount =
            await investorProxy.calculateEligibleUnstakeAmount(
              await user1.getAddress()
            );
          
          console.log("getTotalLockTokenAndDistributionInUsd", (await investorProxy.getTotalLockTokenAndDistributionInUsd()));

          console.log("Before keepepers eleibleAmount", eleibleAmount);
          await time.increase(FIRST_CYCLE_DELAY);
          await investorProxy.performUpkeep("0x");

          let eleibleAmount1 =
            await investorProxy.calculateEligibleUnstakeAmount(
              await user1.getAddress()
            );

          console.log("After first keepepers eleibleAmount", eleibleAmount1);

          await time.increase(CYCLE_DURATION);
          await investorProxy.performUpkeep("0x");

          let eleibleAmount2 =
            await investorProxy.calculateEligibleUnstakeAmount(
              await user1.getAddress()
            );

          console.log("After second keepepers eleibleAmount", eleibleAmount2);
        });
        it("should prevent unstaking more than eligible amount", async function () {
          // Start first cycle
          await time.increase(FIRST_CYCLE_DELAY);
          await investorProxy.performUpkeep("0x");

          console.log(
            "cycle info --1 ",
            await investorProxy.getCurrentCycleInfo()
          );

          // Setup same initial stakes
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(100, 10 ** 18), 1);

          await time.increase(CYCLE_DURATION);
          await investorProxy.performUpkeep("0x");

          console.log(
            "cycle info--2 ",
            await investorProxy.getCurrentCycleInfo()
          );

          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(150, 10 ** 18), 2);

          await time.increase(CYCLE_DURATION);
          await investorProxy.performUpkeep("0x");
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(200, 10 ** 18), 3);

          // Try to unstake more than eligible amount
          await time.increase(CYCLE_DURATION * 2);
          await investorPanel.performUpkeep("0x");

          // Try to unstake 300 tokens (should fail as only 250 are eligible)
          await expect(
            investorProxy
              .connect(user1)
              .unstake(convertWithDecimal(300, 10 ** 18))
          ).to.be.revertedWith("Insufficient eligible amount for unstaking");
        });

        it("should allow unstaking remaining eligible amount after partial unstake", async function () {
          // Start first cycle
          await time.increase(FIRST_CYCLE_DELAY);
          await investorProxy.performUpkeep("0x"); //Cycle-1

          // Setup initial stakes
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(100, 10 ** 18), 1);

          await time.increase(CYCLE_DURATION);
          await investorProxy.performUpkeep("0x"); //Cycle-2
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(150, 10 ** 18), 2);

          await time.increase(CYCLE_DURATION);
          await investorProxy.performUpkeep("0x"); //Cycle-3
          await investorProxy
            .connect(user1)
            .stake(convertWithDecimal(200, 10 ** 18), 3);

          // Move forward to make first two stakes eligible
          await time.increase(CYCLE_DURATION * 2);
          await investorProxy.performUpkeep("0x"); //Cycle-4

          // Move forward to make first two stakes eligible
          await time.increase(CYCLE_DURATION * 2);
          await investorProxy.performUpkeep("0x"); // cycle 5

          // First unstake of 175 tokens
          await investorProxy
            .connect(user1)
            .unstake(convertWithDecimal(175, 10 ** 18));

          // Should be able to unstake remaining 75 tokens from eligible amount
          await investorProxy
            .connect(user1)
            .unstake(convertWithDecimal(75, 10 ** 18));

          // Verify final state
          const finalStake = await investorProxy.userStakeMapping(
            user1.address
          );
          expect(finalStake.totalStaked).to.equal(
            convertWithDecimal(200, 10 ** 18)
          ); // Only Cycle 3 stake remains
        });
      });

      it("Should revert if stake amount is zero", async function () {
        await expect(
          investorProxy.connect(user1).stake(0, 1)
        ).to.be.revertedWith("Amount must be greater than 0");
      });
      it("Allowance provided is low.", async () => {
        await expect(
          investorProxy.connect(user5).stake(100, 1)
        ).to.be.revertedWith("Allowance provided is low.");
      });
      it("User doesn't has enough balances. then its reverted", async () => {
        await expect(
          investorProxy.connect(user6).stake(100, 1)
        ).to.be.revertedWith("User doesn't has enough balances.");
      });
      it("Should revert if number of cycles is zero", async function () {
        await expect(
          investorProxy.connect(user1).stake(10, 0)
        ).to.be.revertedWith("Number of cycles must be greater than zero");
      });


      
    });
  });
});
