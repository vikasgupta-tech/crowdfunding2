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
} from "../typechain";
import { ethers } from "hardhat";
import { mineBlocks, convertWithDecimal } from "./utilities/utilities";
import { expect } from "chai";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
var BigNumber = require("big-number");

describe("Basic suusfund Test>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>", async () => {
  let centralRegistry: CentralRegistry;
  let susumiPlusToken: SusumiPlusToken;
  let basicSusuFundFactory: BasicSusuFundFactory;
  let investor: InvestorPanel;
  let basicSusuFund: BasicSusuFund;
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
  let fundCreator: SignerWithAddress;
  let platformFeesReceiver: SignerWithAddress;

  let fundValue: any;
  let slotValue: any;
  let referencePrice: any;
  let initialStake: any;
  let tenor: any;
  let vestingDays: any;
  let platformFeePercentage: any;

  let slots: any;
  let expectedValues: number;
  let fundType: any;
  // const fundCreator = user1.getAddress();
  // const platformFeesReceiver = user1.getAddress();
  let uniqueId: any;
  let nftMetadata: any;
  let relaunchTimeDelay: any;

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
      fundCreator,
      platformFeesReceiver,
    ] = await ethers.getSigners();

    fundValue = convertWithDecimal(120, 10 ** 6); // ethers.utils.parseUnits("1000", 18); // 1000 USDT
    slotValue = convertWithDecimal(120, 10 ** 6); //ethers.utils.parseUnits("100", 18); // 100 USDT per slot
    referencePrice = 100000;
    initialStake = convertWithDecimal(1000, 10 ** 18);
    tenor = 60; //1 minutes( 30 days)
    vestingDays = 30; //1 minutes (30 days)
    platformFeePercentage = 500; // 5%

    slots = 12;
    expectedValues = fundValue / slots;

    fundType = 1;
    // const fundCreator = user1.getAddress();
    // const platformFeesReceiver = user1.getAddress();
    uniqueId = "0x";
    nftMetadata = "vikas";
    relaunchTimeDelay = 24 * 60 * 60; // 24 hours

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
      await centralRegistry.getAddress()
    );
    // console.log("susumiPlusToken",( await susumiPlusToken.getAddress()));

    //Deploy master basicsusufund
    basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
    //Deploy BASICSUSUFUND FACTORY CONTRACT
    basicSusuFundFactory = await new BasicSusuFundFactory__factory(
      owner
    ).deploy(
      await basicSusuFund.getAddress(),
      await susumiPlusToken.getAddress(),
      await centralRegistry.getAddress(),
      await usdt.getAddress()
    );

    //Deploy INVESTOR PANEL CONTRACT
    investor = await new InvestorPanel__factory(owner).deploy(
      await susumiPlusToken.getAddress(),
      await usdt.getAddress()
    );

    //Lets register factory contract

    await centralRegistry.registerFactoryContract(
      1,
      (await basicSusuFundFactory.getAddress())
    );
    
    // //Lets whitelist basissusufnd
    // await centralRegistry.

    await basicSusuFund.initialize(await usdt.getAddress(), {
      fundValue: fundValue,
      referencePrice: referencePrice,
      initialStake: initialStake,
      tenor: tenor,
      vestingDays: vestingDays,
      platformFeePercentage: platformFeePercentage,
      slots: slots,
      fundType: fundType,
      susumiPlusToken: await susumiPlusToken.getAddress(),
      centralRegistry: await centralRegistry.getAddress(),
      fundCreator: fundCreator,
      platformFeesReceiver: platformFeesReceiver,
      uniqueId: uniqueId,
      nftMetadata: nftMetadata,
    });
    // //For the testing purpose lets add factory contract
    // await centralRegistry.registerFactoryContract(owner.address)
    // //For the testing lets whitelist owner
    // await centralRegistry.whitelistContract(owner.address);
    // //Lets mint some susumi plus token on owner address so that he can create susu fund

    // await susumiPlusToken.connect(owner).mint((await owner.getAddress()),convertWithDecimal(100000,10**18),owner.getAddress())
  });
  describe("Lets write test cases of scenerio", async () => {
    beforeEach(async () => {
      //If user does't have USDT balances then its reverted
      await expect(
        basicSusuFund.connect(user14).donate(await basicSusuFund.slotValue())
      ).to.be.revertedWith("User doesn't has enough balances.");

      //If user1 does't given allowences and try to donate then its reverted
      await expect(
        basicSusuFund.connect(user1).donate(await basicSusuFund.slotValue())
      ).to.be.revertedWith("Allowance provided is low.");

      // lest user1 approve usdt to basisc susu fund
      await usdt
        .connect(user1)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user2 approve usdt to basisc susu fund
      await usdt
        .connect(user2)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user3 approve usdt to basisc susu fund
      await usdt
        .connect(user3)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user4 approve usdt to basisc susu fund
      await usdt
        .connect(user4)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user5 approve usdt to basisc susu fund
      await usdt
        .connect(user5)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user6 approve usdt to basisc susu fund
      await usdt
        .connect(user6)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user7 approve usdt to basisc susu fund
      await usdt
        .connect(user7)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user8 approve usdt to basisc susu fund
      await usdt
        .connect(user8)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user9 approve usdt to basisc susu fund
      await usdt
        .connect(user9)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user10 approve usdt to basisc susu fund
      await usdt
        .connect(user10)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user11 approve usdt to basisc susu fund
      await usdt
        .connect(user11)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );
      // lest user12 approve usdt to basisc susu fund
      await usdt
        .connect(user12)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );

      // lest user13 approve usdt to basisc susu fund
      await usdt
        .connect(user13)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );

      //Contract susufund balances before donation
      expect(
        await usdt.balanceOf(await basicSusuFund.getAddress())
      ).to.be.equal(0);
      //If donation amount not equal to slot values then its reverted

      await expect(
        basicSusuFund.connect(user1).donate(convertWithDecimal(10000, 10 ** 6))
      ).to.be.revertedWith("Donation amount equal the fund slot value");

      //User 1 will donated usdt
      await basicSusuFund
        .connect(user1)
        .donate(await basicSusuFund.slotValue());

      //Again user1 will try to donated then its reverted
      await expect(
        basicSusuFund.connect(user1).donate(await basicSusuFund.slotValue())
      ).to.be.revertedWith("You have already donate");

      //User 1 will donated usdt
      await basicSusuFund
        .connect(user2)
        .donate(await basicSusuFund.slotValue());

      //User 1 will donated usdt
      await basicSusuFund
        .connect(user3)
        .donate(await basicSusuFund.slotValue());
    });
    it("fund creator can not be able to donate fund its reverted" , async () => {
      // lest user13 approve usdt to basisc susu fund
      await usdt
        .connect(fundCreator)
        .approve(
          await basicSusuFund.getAddress(),
          convertWithDecimal(10000, 10 ** 6)
        );

        //User 1 will donated usdt
      await expect(
        basicSusuFund
          .connect(fundCreator)
          .donate(await basicSusuFund.slotValue())
      ).to.be.revertedWith("Fund creator can't donate these fund");
    })
    it("Donate ::: -->if fund has been expired and donator try to doante on fund then its reverted", async () => {
      await mineBlocks(ethers.provider, 120);
      // user4 donate usdt
      await expect(
        basicSusuFund.connect(user4).donate(await basicSusuFund.slotValue())
      ).to.be.revertedWith("Fund has been expired! Lets wait for relaunch");
    });

    it("terminateFund ::::--> fund creator try to terminated fund but its reverted bcz fund is live", async () => {
      await expect(
        basicSusuFund.connect(fundCreator).terminateFund()
      ).to.be.revertedWith("Fund is active !You can't terminate fund");
    });
    it("terminateFund ::::--> Non-fundCreator try to terminate fund", async () => {
      await expect(
        basicSusuFund.connect(user1).terminateFund()
      ).to.be.revertedWith(
        "Only fund creator has been access to terminate fund"
      );
    });

    it("terminateFund ::::--> Lets expired time and terminated fund", async () => {
      //Increase the time by 60 seconds
      await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
      await ethers.provider.send("evm_mine");
      // await mineBlocks(ethers.provider, 40)

      //lets terminate fund bcz fund has been expired

      await basicSusuFund.connect(fundCreator).terminateFund();

      //Again try to terminate fund then its rverted

      await expect(
        basicSusuFund.connect(fundCreator).terminateFund()
      ).to.revertedWith("Fund already terminated");
    });

    it("reLaunchFund ::: --> Non-fundCreator try to relaunch fund but its reverted ", async () => {
      await expect(
        basicSusuFund.connect(user1).reLaunchFund()
      ).to.be.revertedWith(
        "Only fund creator has been access to terminate fund"
      );
    });

    it("reLaunchFund ::: --> If fund is terminated try to relaunch then its reverted", async () => {
      //Increase the time by 60 seconds
      await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
      await ethers.provider.send("evm_mine");

      //Lets terminated fund
      await basicSusuFund.connect(fundCreator).terminateFund();

      //Lets try to relaunch fund but its reverted
      await expect(
        basicSusuFund.connect(fundCreator).reLaunchFund()
      ).to.be.revertedWith(
        "Fund is already terminated !You can't relaunch Fund"
      );
    });

    it("reLaunchFund ::: --> If fund is active then thne you can't relaunch fund", async () => {
      //FundCreator is try to relaunch fund before expired  then its reverted

      await expect(
        basicSusuFund.connect(fundCreator).reLaunchFund()
      ).to.be.revertedWith("Fund is active !You can't relaunch.");
    });

    it("reLaunchFund ::: --->If fund is expred and before 24 hours try to relaunch but its reverted", async () => {
      await expect(
        basicSusuFund.connect(fundCreator).reLaunchFund()
      ).to.be.revertedWith("Fund is active !You can't relaunch.");
      await mineBlocks(ethers.provider, 160);
      //You can't relaunch fund its reverted
      await expect(
        basicSusuFund.connect(fundCreator).reLaunchFund()
      ).to.be.revertedWith("You cant' relaunch fund ! wait 24 hours");
      await mineBlocks(ethers.provider, 400);

      //Again try to relauch fund
      await basicSusuFund.connect(fundCreator).reLaunchFund();

      //Again try to relaunch then its reverted
      await expect(
        basicSusuFund.connect(fundCreator).reLaunchFund()
      ).to.be.revertedWith("Fund is active !You can't relaunch.");

      //Again try to terminate but its reverted

      await expect(
        basicSusuFund.connect(fundCreator).terminateFund()
      ).to.be.revertedWith("Fund is active !You can't terminate fund");
    });
    describe("If fund has been expired and user claim there usdt ", async () => {
      it("//Lets chekc how many user donated amount", async () => {
        //Increase the time by 60 seconds
        await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
        await ethers.provider.send("evm_mine");
        // await mineBlocks(ethers.provider, 40)

        //Now fund has been expired lets donator claim usdt token

        await basicSusuFund.connect(user1).donatorWithdrawUSDT();
        console.log("donor count --33->", await basicSusuFund.donatorCount());
        expect(await basicSusuFund.totalReceivedDonations()).to.be.equal(
          convertWithDecimal(20, 10 ** 6)
        );

        //fund creator relaunch fund again after 5 minuts
        //Increase the time by 60 seconds
        await ethers.provider.send("evm_increaseTime", [600]); // mine block is working 21 second before
        await ethers.provider.send("evm_mine");
        await basicSusuFund.connect(fundCreator).reLaunchFund();

        //Again user2 try to calim USDT then its reverted
        await expect(
          basicSusuFund.connect(user2).donatorWithdrawUSDT()
        ).to.be.revertedWith("Fund is live!You can't claim USDT");
      });
    });
    describe("Admin will terminate fund and all donator claimUSDT", async () => {
      it("Sorry if your'are donator and try to claim", async () => {
        //Increase the time by 60 seconds
        await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
        await ethers.provider.send("evm_mine");
        // await mineBlocks(ethers.provider, 40)

        //lets terminate fund bcz fund has been expired

        await basicSusuFund.connect(fundCreator).terminateFund();
        expect(await basicSusuFund.totalReceivedDonations()).to.be.equal(
          convertWithDecimal(30, 10 ** 6)
        );
        console.log("donor count --->", await basicSusuFund.donatorCount());
        //Lets fire user claimUSDT

        await expect(
          basicSusuFund.connect(user14).donatorWithdrawUSDT()
        ).to.be.revertedWith("Sorry!You are not donor .You can't claim USDT");

        await basicSusuFund.connect(user1).donatorWithdrawUSDT();
        console.log("donor count --33->", await basicSusuFund.donatorCount());
        expect(await basicSusuFund.totalReceivedDonations()).to.be.equal(
          convertWithDecimal(20, 10 ** 6)
        );

        //Agaain try to claim donator then its reverted
        await expect(
          basicSusuFund.connect(user1).donatorWithdrawUSDT()
        ).to.be.revertedWith("Sorry!You are not donor .You can't claim USDT");
      });

      it("If fund is expire and creator terminated fund then creator claim susu token", async () => {
        //Increase the time by 60 seconds
        await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
        await ethers.provider.send("evm_mine");
        // await mineBlocks(ethers.provider, 40)

        //lets terminate fund bcz fund has been expired

        await basicSusuFund.connect(fundCreator).terminateFund();

        //Lets mint some token on basic susufund address
        await susumiPlusToken.transfer(
          basicSusuFund,
          convertWithDecimal(1000000, 10 ** 18)
        );
        expect(await susumiPlusToken.balanceOf(basicSusuFund)).to.be.eq(
          convertWithDecimal(1000000, 10 ** 18)
        );

        //Lets creator claim susu+ token
        await basicSusuFund.connect(fundCreator).creatorWithdrawSUSUToken();

        expect(await susumiPlusToken.balanceOf(basicSusuFund)).to.be.eq(0);
      });

      it("If fund terminateand user try to donate then its reverted", async () => {
        //Increase the time by 60 seconds
        await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
        await ethers.provider.send("evm_mine");
        // await mineBlocks(ethers.provider, 40)

        //lets terminate fund bcz fund has been expired

        await basicSusuFund.connect(fundCreator).terminateFund();

        await expect(
          basicSusuFund.connect(user6).donate(await basicSusuFund.slotValue())
        ).to.be.revertedWith("Fund has been terminated !You can't donate");
      });
    });
  });
  it("should initialize the contract correctly", async function () {
    expect(await basicSusuFund.fundCreator()).to.equal(fundCreator);
    expect(await basicSusuFund.susumiPlusToken()).to.equal(
      await susumiPlusToken.getAddress()
    );
    expect(await basicSusuFund.centralRegistry()).to.equal(
      await centralRegistry.getAddress()
    );
    expect(await basicSusuFund.platformFeesReceiver()).to.equal(
      await platformFeesReceiver.getAddress()
    );
    expect(await basicSusuFund.platformFeePercentage()).to.equal(
      platformFeePercentage
    );
    expect(await basicSusuFund.initialStake()).to.equal(initialStake);
    expect(await basicSusuFund.referencePrice()).to.equal(referencePrice);
    
    expect(await basicSusuFund.fundId()).to.equal(uniqueId);
    expect(await basicSusuFund.nftMetadata()).to.equal(nftMetadata);
    console.log("expectedValues", Math.floor(expectedValues));
    console.log("slotValue", await basicSusuFund.slotValue());
    expect(await basicSusuFund.slotValue()).to.equal(
      Math.floor(expectedValues)
    );
  });

  it.only("Lets all user donate on fund ", async () => {
    //If user does't have USDT balances then its reverted
    await expect(
      basicSusuFund.connect(user14).donate(await basicSusuFund.slotValue())
    ).to.be.revertedWith("User doesn't has enough balances.");

    //If user1 does't given allowences and try to donate then its reverted
    await expect(
      basicSusuFund.connect(user1).donate(await basicSusuFund.slotValue())
    ).to.be.revertedWith("Allowance provided is low.");

    // lest user1 approve usdt to basisc susu fund
    await usdt
      .connect(user1)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user2 approve usdt to basisc susu fund
    await usdt
      .connect(user2)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user3 approve usdt to basisc susu fund
    await usdt
      .connect(user3)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user4 approve usdt to basisc susu fund
    await usdt
      .connect(user4)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user5 approve usdt to basisc susu fund
    await usdt
      .connect(user5)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user6 approve usdt to basisc susu fund
    await usdt
      .connect(user6)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user7 approve usdt to basisc susu fund
    await usdt
      .connect(user7)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user8 approve usdt to basisc susu fund
    await usdt
      .connect(user8)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user9 approve usdt to basisc susu fund
    await usdt
      .connect(user9)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user10 approve usdt to basisc susu fund
    await usdt
      .connect(user10)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user11 approve usdt to basisc susu fund
    await usdt
      .connect(user11)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );
    // lest user12 approve usdt to basisc susu fund
    await usdt
      .connect(user12)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );

    // lest user13 approve usdt to basisc susu fund
    await usdt
      .connect(user13)
      .approve(
        await basicSusuFund.getAddress(),
        convertWithDecimal(10000, 10 ** 6)
      );

    //Contract susufund balances before donation
    expect(await usdt.balanceOf(await basicSusuFund.getAddress())).to.be.equal(
      0
    );
    //If donation amount not equal to slot values then its reverted

    await expect(
      basicSusuFund.connect(user1).donate(convertWithDecimal(10000, 10 ** 6))
    ).to.be.revertedWith("Donation amount equal the fund slot value");

    //User 1 will donated usdt
    await basicSusuFund.connect(user1).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(
      await basicSusuFund.slotValue()
    );
    console.log("slot values", await basicSusuFund.slotValue());
    //Again user1 will try to donated then its reverted
    await expect(
      basicSusuFund.connect(user1).donate(await basicSusuFund.slotValue())
    ).to.be.revertedWith("You have already donate");

    //User 1 will donated usdt
    await basicSusuFund.connect(user2).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(20000000);

    //User 1 will donated usdt
    await basicSusuFund.connect(user3).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(30000000);

    //User 1 will donated usdt
    await basicSusuFund.connect(user4).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(40000000);

    //In the middle of donation creator try claimUsdt but its reverted

    await expect(
      basicSusuFund.connect(fundCreator).creatorClaimUSDT()
    ).to.be.revertedWith("Fund is not matured, can't claim USDT");

    //In the middle of donation creator try to claimSUSU +token then its reverted

    await expect(
      basicSusuFund.connect(fundCreator).creatorWithdrawSUSUToken()
    ).to.be.revertedWith("Fund is not terminated!You can't claim SUSU+ token");

    //User 1 will donated usdt
    await basicSusuFund.connect(user5).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(50000000);

    //User 1 will donated usdt
    await basicSusuFund.connect(user6).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(60000000);

    //User 1 will donated usdt
    await basicSusuFund.connect(user7).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(70000000);
    //User 1 will donated usdt
    await basicSusuFund.connect(user8).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(80000000);
    //User 1 will donated usdt
    await basicSusuFund.connect(user9).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(90000000);
    //User 1 will donated usdt
    await basicSusuFund.connect(user10).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(100000000);
    //User 1 will donated usdt
    await basicSusuFund.connect(user11).donate(await basicSusuFund.slotValue());

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(110000000);
    //Lets check event

    //User 1 will donated usdt
    await expect(
      basicSusuFund.connect(user12).donate(await basicSusuFund.slotValue())
    )
      .to.emit(basicSusuFund, "DonationReceived")
      .withArgs(
        user12.address,
        await basicSusuFund.getAddress(),
        await basicSusuFund.slotValue(),
        await basicSusuFund.fundType()
      );

    expect(await basicSusuFund.totalReceivedDonations()).to.be.eq(120000000);

    //User13 try to doanted but its reverted fund already mature
    await expect(
      basicSusuFund.connect(user13).donate(await basicSusuFund.slotValue())
    ).to.be.revertedWith("Fund has already matured");

    //After donation susufund contract balances
    expect(await usdt.balanceOf(await basicSusuFund.getAddress())).to.be.equal(
      await basicSusuFund.fundValue()
    );
    //Now fund is mature non-creator try to claim USDT but its reverted

    await expect(
      basicSusuFund.connect(user1).creatorClaimUSDT()
    ).to.be.revertedWith("Only fund creator has access to claim USDT.");

    //If fund is mature and donator try to claim USDT then its reverted
    await expect(
      basicSusuFund.connect(user1).donatorWithdrawUSDT()
    ).to.be.revertedWith("Fund is mature!You can't claim USDT");

    //Now fund is mature creator wiil claim USDT
    await basicSusuFund.connect(fundCreator).creatorClaimUSDT();
    console.log("fund creator balnces ", await usdt.balanceOf(fundCreator));
    console.log(
      "platform recierver balances",
      await usdt.balanceOf(platformFeesReceiver)
    );
    console.log("fund values", await basicSusuFund.fundValue());
    let platformReceiverBalances = await usdt.balanceOf(platformFeesReceiver);
    let fundCreatorBalances = await usdt.balanceOf(fundCreator);
    expect(await basicSusuFund.fundValue()).to.be.equal(
      platformReceiverBalances + fundCreatorBalances
    );

    //Creator try to Claim susu token but its reverted because fund is mature
    await expect(
      basicSusuFund.connect(fundCreator).creatorWithdrawSUSUToken()
    ).to.be.revertedWith("Fund is mature !You can't claim SUSU+ token");

    //Fund is mature fund creator try to terminate fund but its reverted

    await expect(
      basicSusuFund.connect(fundCreator).terminateFund()
    ).to.be.revertedWith("Fund is mature !You can't terminate fund");

    //FUnd is mature fund creator try to relaunch fund then reverted

    await expect(
      basicSusuFund.connect(fundCreator).reLaunchFund()
    ).to.be.revertedWith("Fund is mature !You can't relaunch fund");
  });
});
