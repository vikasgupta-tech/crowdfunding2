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

describe("Investor panel Test", async () => {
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
      it("should correctly handle multiple stakes and partial unstake", async function () {
        // Start first cycle
        await time.increase(FIRST_CYCLE_DELAY);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(1);

        // Setup initial stakes exactly as specified
        // Stake 100 tokens for Cycle 1
        await investorProxy.connect(user1).stake(
          convertWithDecimal(100, 10 ** 18),
          1 // Will be eligible to unstake after 1 cycle
        );

        // Move to next cycle and stake 150 tokens for Cycle 2
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(2);

        await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(150, 10 ** 18), 2);

        // Move to next cycle and stake 200 tokens for Cycle 3
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(3);
        await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(200, 10 ** 18), 3);

        // Verify initial state
        const initialStake = await investorProxy.userStakeMapping(
          user1.address
        );
        expect(initialStake.totalStaked).to.equal(
          convertWithDecimal(450, 10 ** 18)
        );

        // Move forward enough cycles to make first two stakes eligible for unstaking
        await time.increase(CYCLE_DURATION * 2);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(4);

        // Verify eligible unstake amount
        const eligibleAmount =
          await investorProxy.calculateEligibleUnstakeAmount(user1.address);
        console.log("Eligible amount", eligibleAmount);
        expect(eligibleAmount).to.equal(convertWithDecimal(100, 10 ** 18)); // 100

        // Perform the unstake of 175 tokens
        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(100, 10 ** 18));

        // Get final state
        const finalStake = await investorProxy.userStakeMapping(user1.address);

        // Verify final total staked amount
        expect(finalStake.totalStaked).to.equal(
          convertWithDecimal(350, 10 ** 18)
        );

        //Again try to unstaked then its reverted
        // Perform the unstake of 175 tokens
        await expect(
          investorProxy
            .connect(user1)
            .unstake(convertWithDecimal(100, 10 ** 18))
        ).to.be.revertedWith("Insufficient eligible amount for unstaking");

        // Verify remaining unstaking cycles and amounts
        const user: any = await investorProxy.userStakeMapping(user1.address);

          await time.increase(CYCLE_DURATION * 2);
          await investorProxy.performUpkeep("0x");
          expect(await investorProxy.currentCycle()).to.be.eq(5);

           await time.increase(CYCLE_DURATION * 2);
           await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(6);
        
         await time.increase(CYCLE_DURATION * 2);
         await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(7);
        
         investorProxy
           .connect(user1)
           .unstake(convertWithDecimal(350, 10 ** 18));
        // // Helper function to find amount for specific unstaking cycle
        // const getAmountForCycle = async (cycleNumber:any) => {
        //   for (let i = 0; i < user.unStakingCycle.length; i++) {
        //     if (user.unStakingCycle[i].eq(cycleNumber)) {
        //       return await investorProxy.unStakingCycleAmount(
        //         user1.address,
        //         cycleNumber
        //       );
        //     }
        //   }
        //   return ethers.BigNumber.from(0);
        // };

        // // Verify Cycle 2 remaining amount (should be 75 tokens)
        // const cycle2Amount = await getAmountForCycle(2);
        // expect(cycle2Amount).to.equal(ethers.utils.parseEther("75"));

        // // Verify Cycle 3 amount (should remain unchanged at 200 tokens)
        // const cycle3Amount = await getAmountForCycle(3);
        // expect(cycle3Amount).to.equal(ethers.utils.parseEther("200"));
      });
      it("Lets user will stake susu token in multpile times", async () => {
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

        let eleibleAmount = await investorProxy.calculateEligibleUnstakeAmount(
          await user1.getAddress()
        );

        console.log("Before keepepers eleibleAmount", eleibleAmount);
        await time.increase(FIRST_CYCLE_DELAY);
        await investorProxy.performUpkeep("0x");

        let eleibleAmount1 = await investorProxy.calculateEligibleUnstakeAmount(
          await user1.getAddress()
        );

        console.log("After first keepepers eleibleAmount", eleibleAmount1);

        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");

        let eleibleAmount2 = await investorProxy.calculateEligibleUnstakeAmount(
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
        const finalStake = await investorProxy.userStakeMapping(user1.address);
        expect(finalStake.totalStaked).to.equal(
          convertWithDecimal(200, 10 ** 18)
        ); // Only Cycle 3 stake remains
      });
    });

    it("Should revert if stake amount is zero", async function () {
      await expect(investorProxy.connect(user1).stake(0, 1)).to.be.revertedWith(
        "Amount must be greater than 0"
      );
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

    describe("Staking Before First Cycle", function () {
      it("Should stake correctly before first cycle starts", async function () {
        const noOfCycles = 2;
        await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        const userStake = await investorProxy.userStakeMapping(user1.address);
        expect(userStake.totalStaked).to.equal(
          convertWithDecimal(100, 10 ** 18)
        );

        const cycle1 = await investorProxy.stakingCyclesMapping(1);
        expect(cycle1.totalStaked).to.equal(convertWithDecimal(100, 10 ** 18));
      });

      it("Should set correct unstaking cycle when staking before first cycle", async function () {
        const noOfCycles = 2;
        expect(await investorProxy.currentCycle()).to.equal(0);
        const tx = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        //Lest check user1 total stake amount
        expect(
          (await investorProxy.userStakeMapping(user1.getAddress())).totalStaked
        ).to.be.equal(convertWithDecimal(100, 10 ** 18));

        //Again user will stake amount

        const tx1 = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), 1);

        //Lest cehck user1 total stake amount
        expect(
          (await investorProxy.userStakeMapping(user1.getAddress())).totalStaked
        ).to.be.equal(convertWithDecimal(200, 10 ** 18));

        //User1 will try to unstake amount greater than staked amount then its reverted
        await expect(
          investorProxy
            .connect(user1)
            .unstake(convertWithDecimal(201, 10 ** 18))
        ).to.be.revertedWith("Unstake amount exceeds total staked amount");

        //If unAthorized user try to unstake token
        await expect(
          investorProxy
            .connect(user7)
            .unstake(convertWithDecimal(201, 10 ** 18))
        ).to.be.revertedWith("You are't an active user");

        //User will try to unstake amount before unStakingCycle
        await expect(
          investorProxy
            .connect(user1)
            .unstake(convertWithDecimal(100, 10 ** 18))
        ).to.be.revertedWith("Insufficient eligible amount for unstaking");

        //Lets increase cycle

        const initialCycle = Number(await investorProxy.currentCycle());
        console.log("initialCycle", initialCycle);
        // Fast forward past cycle end
        await time.increase(FIRST_CYCLE_DELAY);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(1);
        //Now lets user try to unstake thier stake amount but its reverted user1 stake 100 and thier unstaking cycle is 100 its reverted
        await expect(
          investorProxy
            .connect(user1)
            .unstake(convertWithDecimal(101, 10 ** 18))
        ).to.be.revertedWith("Insufficient eligible amount for unstaking");
        //Lets again  hit keerpers
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.equal(2);
        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(10, 10 ** 18));

        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(90, 10 ** 18));

        await expect(
          investorProxy.connect(user1).unstake(convertWithDecimal(1, 10 ** 18))
        ).to.be.revertedWith("Insufficient eligible amount for unstaking");

        let getEligilbeAmount =
          await investorProxy.getUnstakeAmountPendingRewardsTotalEarning(
            await user1.getAddress()
          );

        console.log(
          "getEligilbeAmount$$$$$$$$$$$$ --------------->",
          getEligilbeAmount
        );

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(3);

        //Lets calcualte eligible amount for unstaking

        let getEligilbeAmount1 =
          await investorProxy.getUnstakeAmountPendingRewardsTotalEarning(
            await user1.getAddress()
          );

        console.log("getEligilbeAmount --------------->", getEligilbeAmount1);

        //Lets user1 unstaked amount again because cycle 3 has been started

        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(100, 10 ** 18));

        //Lest cehck user1 total stake amount
        expect(
          (await investorProxy.userStakeMapping(user1.getAddress())).totalStaked
        ).to.be.equal(0);
      });

      it("Lets check  stake unstake and claim rewards", async () => {
        const noOfCycles = 2;

        //User1 will stake 100 susu token in buffer time cycle -0
        const tx = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        expect(
          (await investorProxy.userStakeMapping(user1.getAddress()))
            .previousRewards
        ).to.be.equal(0);

        //User2 will stake 200 susu token in buffer time cycle -0
        const tx2 = await investorProxy
          .connect(user2)
          .stake(convertWithDecimal(200, 10 ** 18), noOfCycles);

        expect(
          (await investorProxy.userStakeMapping(user2.getAddress()))
            .previousRewards
        ).to.be.equal(0);

        expect(await investorProxy.currentCycle()).to.be.eq(0);

        //Lest increased second cycle
        const initialCycle = Number(await investorProxy.currentCycle());

        // Fast forward past cycle end
        await time.increase(FIRST_CYCLE_DELAY);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.be.eq(1);

        //Add rewards in cycle --1
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        //Lets check cycle rewards

        const cycleInfo = await investorProxy.getCurrentCycleInfo();

        // console.log("cycleInfo", cycleInfo.);
        expect(cycleInfo.cycleTotalRewards).to.equal(
          convertWithDecimal(300, 10 ** 6)
        );

        //Before claim user1 usdt token balances
        let user1beforebal1 = await usdt.balanceOf(await user1.getAddress());
        expect(user1beforebal1.toString()).to.be.eql(
          convertWithDecimal(100000, 10 ** 6)
        );

        //User1 claim Usdt for cycle -1
        //Now lets user 1  claim Usdt token but its reverted cycle-2 not started yet
        await expect(
          investorProxy.connect(user1).claimRewards()
        ).to.be.revertedWith("No rewards to claim.");

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.be.eq(2);

        await investorProxy.connect(user1).claimRewards();

        //After claim user1 usdt balances
        let user1Afterbal1 = await usdt.balanceOf(await user1.getAddress());
        expect(user1Afterbal1.toString()).to.be.eql(
          convertWithDecimal(100100, 10 ** 6)
        );

        //Again user1 try to claim then its reverted
        await expect(
          investorProxy.connect(user1).claimRewards()
        ).to.be.revertedWith("No rewards to claim.");

        //Now user2 try to claim usdt token

        //Before claim user2 usdt token balances
        let user2beforebal1 = await usdt.balanceOf(await user2.getAddress());
        expect(user2beforebal1.toString()).to.be.eql(
          convertWithDecimal(200000, 10 ** 6)
        );

        //User1 claim Usdt for cycle -1
        //Now lets user2  claim Usdt token
        await investorProxy.connect(user2).claimRewards();

        //After claim user2 usdt balances
        let user2Afterbal1 = await usdt.balanceOf(await user2.getAddress());
        expect(user2Afterbal1.toString()).to.be.eql(
          convertWithDecimal(200200, 10 ** 6)
        );

        //Again user2 try to claim then its reverted
        await expect(
          investorProxy.connect(user2).claimRewards()
        ).to.be.revertedWith("No rewards to claim.");

        //Add rewards in cycle --2
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(600, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        //Lets check cycle rewards

        const cycleInfo1 = await investorProxy.getCurrentCycleInfo();

        // console.log("cycleInfo", cycleInfo.);
        expect(cycleInfo1.cycleTotalRewards).to.equal(
          convertWithDecimal(600, 10 ** 6)
        );

        //Lets increase cycle then user w rewards will alos increased

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.be.eq(3);

        //Now lets again user1  claim Usdt token for cycle-2
        await investorProxy.connect(user1).claimRewards();
        //Now lets check user1 balances after claim usdt for cycle2
        //After claim user1 usdt balances
        let user1Afterbal2 = await usdt.balanceOf(await user1.getAddress());
        expect(user1Afterbal2.toString()).to.be.eql(
          convertWithDecimal(100300, 10 ** 6)
        );

        //Now lets user2 claim usdt token for cycle-2
        await investorProxy.connect(user2).claimRewards();

        //Now lets check user2 balances after claim usdt for cycle2
        //After claim user2usdt balances
        let user2Afterbal2 = await usdt.balanceOf(await user2.getAddress());
        expect(user2Afterbal2.toString()).to.be.eql(
          convertWithDecimal(200600, 10 ** 6)
        );

        //Add rewards in cycle --3
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(600, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        //Lets increase time so that rewald can be increased  Cycle4

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.be.eq(4);

        //User1 and user2 pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(200, 10 ** 6));
        expect(
          await investorProxy.calculateTokenRewards(await user2.getAddress())
        ).to.be.eq(convertWithDecimal(400, 10 ** 6));

        //Add rewards in cycle --4
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(600, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );
        //Lets increase time so that rewald can be increased  Cycle4

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");
        //User1 and User2 total pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(400, 10 ** 6));
        expect(
          await investorProxy.calculateTokenRewards(await user2.getAddress())
        ).to.be.eq(convertWithDecimal(800, 10 ** 6));

        //Lets user1 and user2 claim thier pending usdt
        await investorProxy.connect(user1).claimRewards();
        await investorProxy.connect(user2).claimRewards();
        //After claim user1 usdt balances
        let user1Afterbal3 = await usdt.balanceOf(await user1.getAddress());
        expect(user1Afterbal3.toString()).to.be.eql(
          convertWithDecimal(100700, 10 ** 6)
        );

        let user2Afterbal3 = await usdt.balanceOf(await user2.getAddress());
        expect(user2Afterbal3.toString()).to.be.eql(
          convertWithDecimal(201400, 10 ** 6)
        );

        //User1 and User2 total pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(0);
        expect(
          await investorProxy.calculateTokenRewards(await user2.getAddress())
        ).to.be.eq(0);

        // //User3 will stake 1000 susu token
        // const tx3 = await investorProxy
        //   .connect(user3)
        //   .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        //Add rewards in cycle --4
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(600, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );
        //Lets increase time so that rewald can be increased  Cycle4

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(200, 10 ** 6));
        expect(
          await investorProxy.calculateTokenRewards(await user2.getAddress())
        ).to.be.eq(convertWithDecimal(400, 10 ** 6));

        //Add rewards in cycle --4
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(600, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );
        //Lets increase time so that rewald can be increased  Cycle4

        // Fast forward past cycle end
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(400, 10 ** 6));
        expect(
          await investorProxy.calculateTokenRewards(await user2.getAddress())
        ).to.be.eq(convertWithDecimal(800, 10 ** 6));
      });

      it("User will stake token in middle of cycle and and claim rewrds", async () => {
        // Fast forward past cycle end
        await time.increase(FIRST_CYCLE_DELAY);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(1);

        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(2);

        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(3);

        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(4);

        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(5);

        //User1 will stake 1200 susu+ token in cycle-5 and thier rewards will start from cycle 7
        await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(120, 10 ** 18), 1);

        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(6);
        //Add rewards in cycle --6
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(7);

        //Lets chek user1 rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.equal(convertWithDecimal(300, 10 ** 6));

        //Again lets hit agai  keepre
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(8);

        //Lets chek user1 rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.equal(convertWithDecimal(300, 10 ** 6));

        //Again user wiil stake
        //User1 will stake 1200 susu+ token in cycle-5 and thier rewards will start from cycle 7
        await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(120, 10 ** 18), 1);

        //Again lets hit agai  keepre
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(9);

        //Lets chek user1 rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.equal(convertWithDecimal(300, 10 ** 6));

        //Add rewards in cycle --9
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.equal(10);
        //Lets chek user1 rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.equal(convertWithDecimal(600, 10 ** 6));

        //Lets user2 will stake in current 10 cycle and he will get rewards in cycle 12

        // await investorProxy
        //   .connect(user2)
        //   .stake(convertWithDecimal(120, 10 ** 18), 1);

        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.equal(11);

        //Add rewards in cycle --11
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.equal(12);
        // //Lets chek user2 rewards
        // expect(
        //   await investorProxy.calculateTokenRewards(await user2.getAddress())
        // ).to.equal(convertWithDecimal(600, 10 ** 6));
        //Lets chek user1 rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.equal(convertWithDecimal(900, 10 ** 6));
      });

      it("Lets check random stake and claim rewards", async () => {
        const noOfCycles = 2;
        //current cycle 0
        expect(await investorProxy.currentCycle()).to.be.eq(0);
        //User1 will stake 100 susu token in buffer time(cycle-0) rewards will be elgigble if current cycle 2 start
        const tx = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);
        console.log("current cycle -----", await investorProxy.currentCycle());
        expect(await investorProxy.currentCycle()).to.be.eq(0);
        //Add rewards in cycle --0
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(FIRST_CYCLE_DELAY); //Increasing buffer time and 1 months cycle

        await investorProxy.performUpkeep("0x");
        //Cycle 1 started
        //currenct cycle 1
        expect(await investorProxy.currentCycle()).to.be.eq(1);

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(0);

        //Again user1 wiil stake current cycle-1 but rewards will be eligible if current cycle 3 will start
        //User1 will stake 100 susu token
        const tx1 = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        //Add rewards in cycle --1
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increased cycle
        await time.increase(CYCLE_DURATION);

        await investorProxy.performUpkeep("0x");
        //Cycle 2 started
        //currenct cycle 2
        expect(await investorProxy.currentCycle()).to.be.eq(2);

        // User1  pending rewards
        let user1PreviosRewards = await investorProxy.userStakeMapping(
          await user1.getAddress()
        );
        console.log("user1PreviosRewards", user1PreviosRewards);
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(600, 10 ** 6));

        // //Lets user claim
        // await investorProxy.connect(user1).claimRewards();

        // //After claim user1 usdt token balances
        // let user1Afterbal1 = await usdt.balanceOf(await user1.getAddress());
        // expect(user1Afterbal1.toString()).to.be.eql(
        //   convertWithDecimal(100600, 10 ** 6)
        // );

        // //Again try to claim but its reverted
        // await expect(
        //   investorProxy.connect(user1).claimRewards()
        // ).to.be.revertedWith("No rewards to claim.");

        // // //Now user2 stake token in current cycle3 then he will get rewards in at when cycle5 started and cycle 4end
        // // console.log("1212121212121212 :>> ", 1212121212121212);
        // // const tx2 = await investorProxy
        // //   .connect(user2)
        // //   .stake(convertWithDecimal(400, 10 ** 18), noOfCycles);

        // //Add rewards in cycle --3
        // await investorProxy
        //   .connect(user13)
        //   .earningRewardsInCycles(
        //     convertWithDecimal(300, 10 ** 6),
        //     1,
        //     ethers.toUtf8Bytes("fundId"),
        //     await user13.getAddress()
        //   );

        // // Lets increase cycle
        // await time.increase(CYCLE_DURATION + 1);

        // await investorProxy.performUpkeep("0x");
        // //Cycle 4 started
        // //currenct cycle 4
        // expect(await investorProxy.currentCycle()).to.be.eq(3);
        // console.log(
        //   "current cycle -----",
        //   await investorPanel.currentCycle()
        // );
        // //User1  pending rewards
        // expect(
        //   await investorProxy.calculateTokenRewards(await user1.getAddress())
        // ).to.be.eq(convertWithDecimal(300, 10 ** 6));
        // //User2  pending rewards
        // expect(
        //   await investorProxy.calculateTokenRewards(await user2.getAddress())
        // ).to.be.eq(0);

        // //Add rewards in cycle --4
        // await investorProxy
        //   .connect(user13)
        //   .earningRewardsInCycles(
        //     convertWithDecimal(600, 10 ** 6),
        //     1,
        //     ethers.toUtf8Bytes("fundId"),
        //     await user13.getAddress()
        //   );

        // // Fast forward past cycle end
        // await time.increase(CYCLE_DURATION + 1);

        // await investorProxy.performUpkeep("0x");
        // //Cycle 5 started
        // //currenct cycle 5
        // expect(await investorProxy.currentCycle()).to.be.eq(4);
        // console.log(
        //   "current cycle -----",
        //   await investorProxy.currentCycle()
        // );
        // //User1  pending rewards
        // expect(
        //   await investorProxy.calculateTokenRewards(await user1.getAddress())
        // ).to.be.eq(convertWithDecimal(500, 10 ** 6));
        // await investorProxy.connect(user1).claimRewards();
        // // User2  pending rewards
        // expect(
        //   await investorProxy.calculateTokenRewards(await user2.getAddress())
        // ).to.be.eq(convertWithDecimal(400, 10 ** 6));

        // //Add rewards in cycle --5
        // await investorProxy
        //   .connect(user13)
        //   .earningRewardsInCycles(
        //     convertWithDecimal(600, 10 ** 6),
        //     1,
        //     ethers.toUtf8Bytes("fundId"),
        //     await user13.getAddress()
        //   );

        // // Fast forward past cycle end
        // await time.increase(CYCLE_DURATION + 1);

        // await investorProxy.performUpkeep("0x");
        // //Cycle 5 started
        // //currenct cycle 5
        // expect(await investorProxy.currentCycle()).to.be.eq(6);
        // console.log(
        //   "current cycle -----",
        //   await investorProxy.currentCycle()
        // );

        // //User1  pending rewards
        // expect(
        //   await investorProxy.calculateTokenRewards(await user1.getAddress())
        // ).to.be.eq(convertWithDecimal(200, 10 ** 6));
        // await investorProxy.connect(user1).claimRewards();
        // //User2  pending rewards
        // expect(
        //   await investorProxy.calculateTokenRewards(await user2.getAddress())
        // ).to.be.eq(convertWithDecimal(800, 10 ** 6));
      });

      it("If multiple user will staked and claim rewards", async () => {
        
      });
      it("If  user will staked multiples times  and thier rewards", async () => {
        const noOfCycles = 2;

        //currenct cycle 0
        expect(await investorProxy.currentCycle()).to.be.eq(0);
        // Lets increased cycle
        await time.increase(FIRST_CYCLE_DELAY);

        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(1);
        //User1 will stake 100 susu token in  current cycle 1 start rewards will elgible in current cycle2
        const tx = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        //Add rewards in cycle --1
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        //Cycle 2 started
        //currenct cycle 2
        expect(await investorProxy.currentCycle()).to.be.eq(2);

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(0, 10 ** 6));

        //Again user1 wiil stake current cycle-2 but rewards will be eligible if current cycle 4 will start
        //User1 will stake 100 susu token
        const tx1 = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        //Add rewards in cycle --2
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increased cycle
        await time.increase(CYCLE_DURATION + 1);

        await investorProxy.performUpkeep("0x");
        //Cycle 3 started
        //currenct cycle 3
        expect(await investorProxy.currentCycle()).to.be.eq(3);

        //User1  pending rewards

        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(300, 10 ** 6));

        //Add rewards in cycle --3
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increased cycle
        await time.increase(CYCLE_DURATION + 1);

        await investorProxy.performUpkeep("0x");
        //Cycle 4 started
        //currenct cycle 4
        expect(await investorProxy.currentCycle()).to.be.eq(4);

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(600, 10 ** 6));

        //Now  again user1 will came stake token in cycle 4
        await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(900, 10 ** 6));

        //Now user1 will claim amount then check

        await investorProxy.connect(user1).claimRewards();

        //After claim lets check user1 rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(0);

        //Again lets add rewards then check rewards

        //Add rewards in cycle --3
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increased cycle
        await time.increase(CYCLE_DURATION + 1);

        await investorProxy.performUpkeep("0x");
        //Cycle 4 started
        //currenct cycle 4
        expect(await investorProxy.currentCycle()).to.be.eq(5);

        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(300, 10 ** 6));
      });
      it("Lets check if user will stake one by one in cycel", async () => {
        const noOfCycles = 2;

        //currenct cycle 0
        expect(await investorProxy.currentCycle()).to.be.eq(0);
        // Lets increased cycle
        await time.increase(FIRST_CYCLE_DELAY);

        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(1);
        //User1 will stake 100 susu token in  current cycle 1 start rewards will elgible in current cycle2
        const tx = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);
        console.log("current cycle -----", await investorProxy.currentCycle());
        //Add rewards in cycle --1
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(CYCLE_DURATION + 1); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        //Cycle 2 started
        //currenct cycle 2
        expect(await investorProxy.currentCycle()).to.be.eq(2);
        console.log("current cycle -----", await investorProxy.currentCycle());
        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(0, 10 ** 6));

        //Again user1 wiil stake current cycle-2 but rewards will be eligible if current cycle 4 will start
        //User1 will stake 100 susu token
        const tx1 = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);

        //Add rewards in cycle --2
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increased cycle
        await time.increase(CYCLE_DURATION + 1);

        await investorProxy.performUpkeep("0x");
        //Cycle 3 started
        //currenct cycle 3
        expect(await investorProxy.currentCycle()).to.be.eq(3);

        console.log("current cycle -----", await investorProxy.currentCycle());
        //User1  pending rewards

        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(300, 10 ** 6));

        //Add rewards in cycle --3
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increased cycle
        await time.increase(CYCLE_DURATION + 1);

        await investorProxy.performUpkeep("0x");
        //Cycle 4 started
        //currenct cycle 4
        expect(await investorProxy.currentCycle()).to.be.eq(4);

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(600, 10 ** 6));

        await investorProxy.connect(user1).claimRewards();

        //Add rewards in cycle --3
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increased cycle
        await time.increase(CYCLE_DURATION + 1);

        await investorProxy.performUpkeep("0x");
        //Cycle 4 started
        //currenct cycle 4
        expect(await investorProxy.currentCycle()).to.be.eq(5);

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(300, 10 ** 6));
      });

      it("Let user1 will staked and and unstaked some partial amount and check rewards", async () => {
        const noOfCycles = 2;

        //currenct cycle 0
        expect(await investorProxy.currentCycle()).to.be.eq(0);
        // Lets increased cycle
        await time.increase(FIRST_CYCLE_DELAY);

        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(1);
        //User1 will stake 100 susu token in  current cycle 1 start rewards will elgible in current cycle2
        const tx = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(100, 10 ** 18), noOfCycles);
        console.log("current cycle -----", await investorProxy.currentCycle());
        //Add rewards in cycle --1
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(CYCLE_DURATION + 1); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        //Cycle 2 started
        //currenct cycle 2
        expect(await investorProxy.currentCycle()).to.be.eq(2);
        console.log("current cycle -----", await investorProxy.currentCycle());
        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(0, 10 ** 6));

        // Lets increase cycle
        await time.increase(CYCLE_DURATION + 1); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        //Cycle 2 started
        //currenct cycle 2
        expect(await investorProxy.currentCycle()).to.be.eq(3);
        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(0, 10 ** 6));

        //Add rewards in cycle --3
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        //Cycle 2 started
        //currenct cycle 2
        expect(await investorProxy.currentCycle()).to.be.eq(4);

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(300, 10 ** 6));

        //now lets user will unstaked partial amount

        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(50, 10 ** 18));
        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(0);

        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(0);

        //Lets again add rewards in current cycle-4
        //Add rewards in cycle --4
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(300, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");

        expect(await investorProxy.currentCycle()).to.be.eq(6);

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(convertWithDecimal(300, 10 ** 6));

        //now lets user will unstaked partial amount

        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(49, 10 ** 18));

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(0);

        // User try to claim but its reverted because token already claim

        await expect(
          investorProxy.connect(user1).claimRewards()
        ).to.be.revertedWith("No rewards to claim.");

        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");

        //User1  pending rewards
        expect(
          await investorProxy.calculateTokenRewards(await user1.getAddress())
        ).to.be.eq(0);

        //now lets user will unstaked partial amount
        console.log(
          "total rewards",
          await usdt.balanceOf(await user1.getAddress())
        );
        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(1, 10 ** 18));

        console.log(
          "total rewards--3",
          await usdt.balanceOf(await user1.getAddress())
        );

        //Again try to claim but its reverted

        await expect(
          investorProxy.connect(user1).claimRewards()
        ).to.be.revertedWith("You aren't an active user");
      });

      it("Lest user1 ,user2 and user3 will stakedn rewards 83 came into funds", async () => {
        const noOfCycles = 2;

        //currenct cycle 0
        expect(await investorProxy.currentCycle()).to.be.eq(0);
        // Lets increased cycle
        await time.increase(FIRST_CYCLE_DELAY);

        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(1);
        //User1 will stake 400 susu token in  current cycle 1 start rewards will elgible in current cycle2
        const tx = await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(400, 10 ** 18), 1); //3QA
        //User2 staked 350
        await investorProxy
          .connect(user2)
          .stake(convertWithDecimal(350, 10 ** 18), 1); //6QA

        //user3
        await investorProxy
          .connect(user3)
          .stake(convertWithDecimal(400, 10 ** 18), 1); //9QA

        // Lets increased cycle
        await time.increase(CYCLE_DURATION);
        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(2);

        //Add rewards in cycle --1
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(83, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(3);

        let user1Rewards = await investorProxy.calculateTokenRewards(
          await user1.getAddress()
        );

        let user2Rewards = await investorProxy.calculateTokenRewards(
          await user2.getAddress()
        );

        let user3Rewards = await investorProxy.calculateTokenRewards(
          await user3.getAddress()
        );

        // expect(user1Rewards.toString()).to.be.closeTo(28869565, 100);
        // expect(user2Rewards.toString()).to.be.closeTo(25260869, 100);
        // expect(user3Rewards.toString()).to.be.closeTo(28869565, 100);

        console.log(
          "user1Rewards  user2Rewards user3Rewards",
          user1Rewards,
          user2Rewards,
          user3Rewards
        );

        //Now lets all user unstake their amount
        await investorProxy
          .connect(user1)
          .unstake(convertWithDecimal(400, 10 ** 18));

        await investorProxy
          .connect(user2)
          .unstake(convertWithDecimal(350, 10 ** 18));

        await investorProxy
          .connect(user3)
          .unstake(convertWithDecimal(400, 10 ** 18));

        let user1AfterUnstakeRewards =
          await investorProxy.calculateTokenRewards(await user1.getAddress());

        let user2AfterUnstakeRewards =
          await investorProxy.calculateTokenRewards(await user2.getAddress());

        let user3AfterUnstakeRewards =
          await investorProxy.calculateTokenRewards(await user3.getAddress());
        console.log(
          "user1AfterUnstakeRewards  user2AfterUnstakeRewards user3AfterUnstakeRewards",
          user1AfterUnstakeRewards,
          user2AfterUnstakeRewards,
          user3AfterUnstakeRewards
        );

        //Now again all user will stake token
        await investorProxy
          .connect(user1)
          .stake(convertWithDecimal(400, 10 ** 18), 1); //3QA
        //User2 staked 350
        await investorProxy
          .connect(user2)
          .stake(convertWithDecimal(350, 10 ** 18), 1); //6QA

        //user3
        await investorProxy
          .connect(user3)
          .stake(convertWithDecimal(400, 10 ** 18), 1); //9QA
        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(4);

        //Add rewards in cycle --4
        await investorProxy
          .connect(user13)
          .earningRewardsInCycles(
            convertWithDecimal(83, 10 ** 6),
            1,
            ethers.toUtf8Bytes("fundId"),
            await user13.getAddress()
          );

        // Lets increase cycle
        await time.increase(CYCLE_DURATION); //Increasing and 1 months cycle

        await investorProxy.performUpkeep("0x");
        expect(await investorProxy.currentCycle()).to.be.eq(5);

        let user11Rewards = await investorProxy.calculateTokenRewards(
          await user1.getAddress()
        );

        let user21Rewards = await investorProxy.calculateTokenRewards(
          await user2.getAddress()
        );

        let user31Rewards = await investorProxy.calculateTokenRewards(
          await user3.getAddress()
        );

        console.log(
          "user1Rewards  user2Rewards user3Rewards",
          user11Rewards,
          user21Rewards,
          user31Rewards
        );

        console.log(
          "token price ",
          await basicSusuFundFactory.getSusumiTokenPrice()
        );
        console.log(
          "getTotalLockTokenAndDistributionInUsd",
          await investorProxy.getTotalLockTokenAndDistributionInUsd()
        );
      });
    });
  });
});
