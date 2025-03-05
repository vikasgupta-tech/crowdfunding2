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
  OwnedUpgradeabilityProxy,
  OwnedUpgradeabilityProxy__factory,
  TOKEN,
  TOKEN__factory,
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

let centralRegistry: CentralRegistry;
let susumiPlusToken: SusumiPlusToken;
let basicSusuFundFactory: BasicSusuFundFactory;
let basicSusuFundFactory2: BasicSusuFundFactory;
let proxy1: OwnedUpgradeabilityProxy;
let proxy2: OwnedUpgradeabilityProxy;
let investorPanel: InvestorPanel;
let investorProxy: InvestorPanel;
let proxy1Facotry2: BasicSusuFundFactory;
let basicSusuFund: BasicSusuFund;
let susu1: BasicSusuFund;
let susu2: BasicSusuFund;
let susu3: BasicSusuFund;
let susu4: BasicSusuFund;
let susu5: BasicSusuFund;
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

  //Deploy investor panel contract -------->
  investorPanel = await new InvestorPanel__factory(owner).deploy();

  //Deploy investor proxy contract
  proxy2 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();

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

  // console.log("susumiPlusToken",( await susumiPlusToken.getAddress()));

  //Deploy master basicsusufund
  basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
  //Deploy BASICSUSUFUND FACTORY CONTRACT

  //proxy1 factory  contract  deployed
  // proxy1 = await new OwnedUpgradeabilityProxy__factory(owner).attach(
  //   "0xbE76A54A690a75024d87BB1e2c07E6A95b0C0130"
  // );
  proxy1 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
  //   console.log("Proxy portfolio deployed", proxy1.address);
  basicSusuFundFactory2 = await new BasicSusuFundFactory__factory(
    owner
  ).deploy();

  const InitializeData1 =
    new BasicSusuFundFactory__factory().interface.encodeFunctionData(
      "initialize",
      [
        await basicSusuFund.getAddress(),
        await susumiPlusToken.getAddress(),
        await centralRegistry.getAddress(),
        await investorProxy.getAddress(),
        await usdt.getAddress(),
        await owner.getAddress(),
      ]
    );

  //   await proxy1.upgradeTo(await basicSusuFundFactory2.getAddress());
  await proxy1.upgradeToAndCall(
    await basicSusuFundFactory2.getAddress(),
    InitializeData1
  );

  proxy1Facotry2 = await new BasicSusuFundFactory__factory(owner).attach(
    await proxy1.getAddress()
  );
  //update gacotry contract address in investor panel
  await investorProxy.setFacotryContract(await proxy1.getAddress());

  // const createSignature = async (
  //   _factory: any,
  //   _donor: any,
  //   _amount: any,
  //   _transactionId: any
  // ) => {
  //   try {
  //     nonce = await owner.getNonce();

  //     let message = ethers.keccak256(
  //       ["address", "address", "uint256", "bytes"],
  //       [_factory, _donor, _amount, _transactionId]
  //     );

  //     let arrayfiedResult = ethers.utils.arrayify(message);
  //     let sig = await owner.signMessage(arrayfiedResult);

  //     return sig;
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };
});

describe("Lets write test cases of create susufund-------->", async () => {
  describe("Lets write test cases of donator to create susu fund", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 3,
        maxSlots: 12,
        tenor: 600, // 1 minutes
        vestingDays: 3600, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 830, // 5%
        isNftRequired: true,
        isEnable: true,
      };
      const fundDetails = {
        fundValue: convertWithDecimal(13, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await basicSusuFund.getAddress(),
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake = await proxy1Facotry2.getStakeAmountToCreateFund(
        fundDetails.fundValue,
        fundDetails.numSlots,
        newParams.susuValueMultiplier
      );

      //Lets update newParams
      // await basicSusuFundFactory2.setKeyFundParmas(newParams);
      await proxy1Facotry2.setKeyFundParmas(newParams);
      expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
        true
      );
      //Lets transfer ownership and and try to set key funds params
      await proxy1Facotry2.transferOwnership(await user1.getAddress());
      expect(await proxy1Facotry2.isOwner(await user1.getAddress())).to.be.eql(
        true
      );

      await proxy1Facotry2
        .connect(user1)
        .transferOwnership(await owner.getAddress());
      expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
        true
      );
      // //Again owner try to update then its reverted
      // await expect(proxy1Facotry2.setKeyFundParmas(newParams)).to.be.reverted;

      //Lets set values of keyFunds params
      await proxy1Facotry2.connect(owner).setKeyFundParmas(newParams);

      await susumiPlusToken.approve(
        await proxy1Facotry2.getAddress(),
        initialStake
      );

      const fundDetailsParams: any = setCreationDetails(fundDetails);

      // Create the fund
      let tx = await proxy1Facotry2.createSusuFund(fundDetailsParams);

      let receipt: any = await tx.wait();

      // console.log("receipt :>> ", receipt.logs);

      // console.log("Reciepent event ", receipt);
      let transaction = receipt.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event = transaction[0].args;

      let neFund = event[0];
      susu2 = await new BasicSusuFund__factory(owner).attach(neFund);
      // lest user1 approve usdt to basisc susu fund
      await usdt
        .connect(user1)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );
      // lest user2 approve usdt to basisc susu fund
      await usdt
        .connect(user2)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );

      await usdt
        .connect(user3)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );

      await usdt
        .connect(user4)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );
    });
    it("Lets donator will donate and donator will create susu fund-2", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());
      console.log("inital stake", await susu2.initialStake());
      const fundDetails1 = {
        fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

      //Now third donator will donate in fund
      await susu2.connect(user3).donate(await susu2.lastSlotValue());

      //Before fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
        .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated).to.be.eq(
        convertWithDecimal(4333333, 10 ** 15)
      );
      console.log(
        "donation amount",
        (await susu2.isDonator(user1.getAddress())).donationAmount
      );
      // ********* Now first doantor will create susu fund at partial ways ******************* //

      //Lets get totoal stake amount to create fund
      const result = await proxy1Facotry2
        .connect(user1)
        .getDonatorStakeAmountToCreateFund(
          fundDetails1.fundValue,
          fundDetails1.numSlots,
          1,
          fundDetails1.basicSusuFundAddress,
          await user1.getAddress()
        );

      const [
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets,
      ] = result;
      console.log(
        "updatedSusuTokenAllocated1,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets
      );
      expect(updatedSusuTokenAllocated).to.equal(0);
      expect(totalSusuTokenStakeInFund).to.equal(
        convertWithDecimal(5000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets).to.equal(
        convertWithDecimal(666667, 10 ** 15)
      );

      //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user1.getAddress(),
        extraSusuTokenToStakeFromWallets
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user1)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets
        );

      let tx1 = await proxy1Facotry2
        .connect(user1)
        .donatorCreateSusuFund(fundDetailsParams1);

      //After fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocatedAfter = (
        await susu2.isDonator(user1.getAddress())
      ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocatedAfter).to.be.eq(
        convertWithDecimal(0, 10 ** 18)
      );
      //Lets check all details of created funds

      let receipt1: any = await tx1.wait();

      // console.log("receipt :>> ", receipt.logs);

      // console.log("Reciepent event ", receipt);
      let transaction1 = receipt1.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event1 = transaction1[0].args;

      let neFund = event1[0];
      susu3 = await new BasicSusuFund__factory(user1).attach(neFund);
      //Lets get all details of user1 which create susu fund

      expect(await susu3.fundCreator()).to.be.equal(await user1.getAddress());
      // expect(await susu3.platformFeesReceiver()).to.be.eq(
      //   "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
      // );
      expect(await susu3.platformFeePercentage()).to.be.eq(830);
      expect((await susu3.fundValue()).toString()).to.be.eql(
        convertWithDecimal(15, 10 ** 6)
      );
      expect(await susu3.referencePrice()).to.be.eq(100000);

      //   let initialStake = await proxy1Facotry2.getDonatorStakeAmountToCreateFund(
      //     convertWithDecimal(40, 10 ** 8),
      //     3,
      //     1,
      //     await susu3.getAddress()
      //     await user1.getAddress(),
      //   );

      //   // expect(await susu3.initialStake()).to.be.eq(13333000000000000000000);
      //   expect(await susu3.slotValue()).to.be.eq(convertWithDecimal(20, 10 ** 6));
      //   //Lets check user1 stake balance amount  in new susu fund
      //   expect(
      //     await susumiPlusToken.balanceOf(await susu3.getAddress())
      //   ).to.be.eq(convertWithDecimal(20000, 10 ** 18));

      //   //Lets check user1 allocated amount on fund where he created after create susu fund
      //   let user1SusuTokenAllocated1 = (await susu2.isDonator(user1.getAddress()))
      //     .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user1SusuTokenAllocated1).to.be.eq(
      //     convertWithDecimal(20000, 10 ** 18)
      //   );
      //   expect(await susu3.initialStake()).to.be.eq(
      //     convertWithDecimal(20000, 10 ** 18)
      //   );

      //   //   //User1 will terminate fund and all funds will transfer on thier previous fund
      //   await mineBlocks(ethers.provider, 600);
      //   await susu3.connect(user1).terminateFund();

      //   let user1SusuTokenAllocated1AfterTermination = (
      //     await susu2.isDonator(user1.getAddress())
      //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user1SusuTokenAllocated1AfterTermination).to.be.eq(
      //     convertWithDecimal(40000, 10 ** 18)
      //   );
      //   expect(await susu3.initialStake()).to.be.eq(
      //     convertWithDecimal(0, 10 ** 18)
      //   );
      //   expect(
      //     await susumiPlusToken.balanceOf(await susu3.getAddress())
      //   ).to.be.eq(0);
      //   // Multiple user will donated on these fund ------->

      //   //************** ***************************************************************** */
      //   /***Now second donator will create susu fund in complete susu token ways *******/

      //   const fundDetails2 = {
      //     fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
      //     numSlots: 3,
      //     nftMetadata: "ipfs://sample-nft",
      //     uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
      //     basicSusuFundAddress: await susu2.getAddress(),
      //   };

      //   const fundDetailsParams2: any = setCreationDetails(fundDetails2);

      //   //Before fund creation check user1 allocation in susu ufnd
      //   let user2SusuTokenAllocatedbefore = (
      //     await susu2.isDonator(user2.getAddress())
      //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user2SusuTokenAllocatedbefore).to.be.eq(
      //     convertWithDecimal(40000, 10 ** 18)
      //   );

      //   //Lets get totoal stake amount of user2 to create fund
      //   const result1 = await proxy1Facotry2
      //     .connect(user2)
      //     .getDonatorStakeAmountToCreateFund(
      //       fundDetails2.fundValue,
      //       fundDetails2.numSlots,
      //       1,
      //       fundDetails1.basicSusuFundAddress
      //  await user2.getAddress(),
      //     );

      //   const [
      //     updatedSusuTokenAllocated1,
      //     totalSusuTokenStakeInFund1,
      //     extraSusuTokenToStakeFromWallets1,
      //   ] = result1;

      //   expect(updatedSusuTokenAllocated1).to.equal(0);
      //   expect(totalSusuTokenStakeInFund1).to.equal(
      //     convertWithDecimal(40000, 10 ** 18)
      //   );
      //   expect(extraSusuTokenToStakeFromWallets1).to.equal(0);

      //   let tx2 = await proxy1Facotry2
      //     .connect(user2)
      //     .donatorCreateSusuFund(fundDetailsParams2);

      //   //After fund creation check user1 allocation in susu ufnd
      //   let user2SusuTokenAllocatedAfter = (
      //     await susu2.isDonator(user2.getAddress())
      //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user2SusuTokenAllocatedAfter).to.be.eq(0);
      //   //Lets check all details of created funds

      //   let receipt2: any = await tx2.wait();

      //   // console.log("receipt :>> ", receipt.logs);

      //   // console.log("Reciepent event ", receipt);
      //   let transaction2.only = receipt2.logs?.filter((x: any) => {
      //     // console.log("x :>> ", x.eventName);
      //     return x.eventName === "FundCreated";
      //   });

      //   // console.log("transaction:::: :>> ", transaction);
      //   let event2 = transaction2[0].args;

      //   let newFund = event2[0];
      //   susu4 = await new BasicSusuFund__factory(user2).attach(newFund);
      //   //Lets get all details of user2 which create susu fund

      //   expect(await susu4.fundCreator()).to.be.equal(await user2.getAddress());
      //   // expect(await susu4.platformFeesReceiver()).to.be.eq(
      //   //   "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
      //   // );
      //   expect(await susu4.platformFeePercentage()).to.be.eq(830);
      //   expect((await susu4.fundValue()).toString()).to.be.eql(
      //     convertWithDecimal(120, 10 ** 6)
      //   );
      //   expect(await susu4.referencePrice()).to.be.eq(100000);
      //   expect(await susu4.initialStake()).to.be.eq(
      //     convertWithDecimal(40000, 10 ** 18)
      //   );

      //   //User1 will terminate fund and all funds will transfer on thier previous fund
      //   await mineBlocks(ethers.provider, 600);
      //   await susu4.connect(user2).terminateFund();

      //   let user2SusuTokenAllocated1AfterTermination = (
      //     await susu2.isDonator(user1.getAddress())
      //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user2SusuTokenAllocated1AfterTermination).to.be.eq(
      //     convertWithDecimal(40000, 10 ** 18)
      //   );
      //   expect(await susu4.initialStake()).to.be.eq(
      //     convertWithDecimal(0, 10 ** 18)
      //   );
      //   expect(
      //     await susumiPlusToken.balanceOf(await susu4.getAddress())
      //   ).to.be.eq(0);

      //   //User 3 will create susu fund with complete stake and extra token from wallets

      //   // if user does'not enough susu token in fund and wallets and try to create susu fund then its reverted
      //   const fundDetails3 = {
      //     fundValue: convertWithDecimal(180, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
      //     numSlots: 3,
      //     nftMetadata: "ipfs://sample-nft",
      //     uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
      //     basicSusuFundAddress: await susu2.getAddress(),
      //   };

      //   const fundDetailsParams3: any = setCreationDetails(fundDetails3);

      //   //before fund creation  user3 total allocation in susu fund
      //   let user3SusuTokenAllocatedbefore = (
      //     await susu2.isDonator(user3.getAddress())
      //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user3SusuTokenAllocatedbefore).to.be.eq(
      //     convertWithDecimal(40000, 10 ** 18)
      //   );

      //   //Lets get totoal stake amount of user3 to create fund
      //   const result2 = await proxy1Facotry2
      //     .connect(user3)
      //     .getDonatorStakeAmountToCreateFund(
      //  await user3.getAddress(),
      //       fundDetails3.fundValue,
      //       fundDetails3.numSlots,
      //       1,
      //       fundDetails3.basicSusuFundAddress
      //     );

      //   const [
      //     updatedSusuTokenAllocated3,
      //     totalSusuTokenStakeInFund3,
      //     extraSusuTokenToStakeFromWallets3,
      //   ] = result2;

      //   expect(updatedSusuTokenAllocated3).to.equal(0);
      //   expect(totalSusuTokenStakeInFund3).to.equal(
      //     convertWithDecimal(60000, 10 ** 18)
      //   );
      //   expect(extraSusuTokenToStakeFromWallets3).to.equal(
      //     convertWithDecimal(20000, 10 ** 18)
      //   );

      //   //You have not allownece its reverted
      //   await expect(
      //     proxy1Facotry2.connect(user3).donatorCreateSusuFund(fundDetailsParams3)
      //   ).to.be.revertedWith("User doesn't provide allowences.");

      //   //Lets approve to to factory contract
      //   // console.log(
      //   //   "--------------------",
      //   //   await proxy1Facotry2.getAddress()
      //   // );

      //   await susumiPlusToken.transfer(
      //     user3.getAddress(),
      //     convertWithDecimal(20000, 10 ** 18)
      //   );
      //   await susumiPlusToken
      //     .connect(user3)
      //     .approve(
      //       await proxy1Facotry2.getAddress(),
      //       extraSusuTokenToStakeFromWallets3
      //     );

      //   //Now user3(donate on fund)

      //   let tx3 = await proxy1Facotry2
      //     .connect(user3)
      //     .donatorCreateSusuFund(fundDetailsParams3);

      //   //After user3 create susu fund user3 total stake in susu2 funds

      //   let user3SusuTokenAllocatedAfter = (
      //     await susu2.isDonator(user3.getAddress())
      //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user3SusuTokenAllocatedAfter).to.be.eq(
      //     convertWithDecimal(0, 10 ** 18)
      //   );

      //   //Lets check all details of created funds

      //   let receipt3: any = await tx3.wait();

      //   // console.log("receipt :>> ", receipt.logs);

      //   // console.log("Reciepent event ", receipt);
      //   let transaction3 = receipt3.logs?.filter((x: any) => {
      //     // console.log("x :>> ", x.eventName);
      //     return x.eventName === "FundCreated";
      //   });

      //   // console.log("transaction:::: :>> ", transaction);
      //   let event3 = transaction3[0].args;

      //   let newFund3 = event3[0];
      //   susu5 = await new BasicSusuFund__factory(user3).attach(newFund3);
      //   //Lets get all details of user2 which create susu fund

      //   expect(await susu5.fundCreator()).to.be.equal(await user3.getAddress());
      //   // expect(await susu5.platformFeesReceiver()).to.be.eq(
      //   //   "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
      //   // );
      //   expect(await susu5.platformFeePercentage()).to.be.eq(830);
      //   expect((await susu5.fundValue()).toString()).to.be.eql(
      //     convertWithDecimal(180, 10 ** 6)
      //   );
      //   expect(await susu5.referencePrice()).to.be.eq(100000);

      //   let initialStake1 =
      //     await proxy1Facotry2.getDonatorStakeAmountToCreateFund(
      //       convertWithDecimal(180, 10 ** 8),
      //       3,
      //       1,
      //       await susu5.getAddress()
      //  await owner.getAddress(),
      //     );

      //   // expect(await susu3.initialStake()).to.be.eq(13333000000000000000000);
      //   expect(await susu5.slotValue()).to.be.eq(convertWithDecimal(60, 10 ** 6));
      //   //Lets check user1 stake balance amount  in new susu fund
      //   expect(
      //     await susumiPlusToken.balanceOf(await susu5.getAddress())
      //   ).to.be.eq(convertWithDecimal(60000, 10 ** 18));
      //   expect(await susu5.initialStake()).to.be.eq(
      //     convertWithDecimal(60000, 10 ** 18)
      //   );

      //   //NowFund has been expired user1 will terminate fund all suus token will come thier accounts
      //   //user1 try to terminated funds but its reverted
      //   await expect(susu5.connect(user3).terminateFund()).to.be.revertedWith(
      //     "Fund is active !You can't terminate fund"
      //   );
      //   //Lets increase time
      //   await mineBlocks(ethers.provider, 600);
      //   console.log("suus2 mature days", await susu2.fundMatureVestingDays());

      //   //Before termination user3 SUSU balances
      //   console.log(
      //     "user suus balnces before termination",
      //     await susumiPlusToken.balanceOf(await user3.getAddress())
      //   );
      //   expect(
      //     await susumiPlusToken.balanceOf(await user3.getAddress())
      //   ).to.be.eq(0);
      //   await susu5.connect(user3).terminateFund();

      //   //   After termination lets check  user3 create susu fund user3 total stake in susu2 funds
      //   console.log(
      //     "user suus balnces After termination",
      //     await susumiPlusToken.balanceOf(await user3.getAddress())
      //   );
      //   expect(
      //     await susumiPlusToken.balanceOf(await user3.getAddress())
      //   ).to.be.eq(convertWithDecimal(20000, 10 ** 18));
      //   let user3SusuTokenAllocatedAfterTerminate = (
      //     await susu2.isDonator(user3.getAddress())
      //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      //   expect(user3SusuTokenAllocatedAfterTerminate).to.be.eq(
      //     convertWithDecimal(40000, 10 ** 18)
      //   );

      //   //   //User2  will try to terminate fund all funds will goes on their walletsand lets check user allocated token on funds ***********

      //   //   await susu4.connect(user2).terminateFund();
    });

    it("Termination :: Lets donator will donate on fund but prevoios funds has been expired ans all susu token will came on thier account", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());
      await susu2.connect(user3).donate(await susu2.lastSlotValue());
      console.log("await susu2.slotValue()", await susu2.slotValue());
      console.log("await susu2.lastSlotValue()", await susu2.lastSlotValue());
      //Lets check all if vestin periods is over then all funds will transfer on thier account if you create susu funds

      // ********* Now first doantor will create susu fund at partial ways ******************* //

      const fundDetails1 = {
        fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

      //Before fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
        .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated).to.be.eq(
        convertWithDecimal(4333333, 10 ** 15)
      );

      //Lets get totoal stake amount to create fund
      const result = await proxy1Facotry2
        .connect(user1)
        .getDonatorStakeAmountToCreateFund(
          fundDetails1.fundValue,
          fundDetails1.numSlots,
          1,
          fundDetails1.basicSusuFundAddress,
          await user1.getAddress()
        );

      const [
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets,
      ] = result;
      console.log(
        "updatedSusuTokenAllocated,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets
      );
      expect(updatedSusuTokenAllocated).to.equal(0);
      expect(totalSusuTokenStakeInFund).to.equal(
        convertWithDecimal(5000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets).to.equal(
        convertWithDecimal(666667, 10 ** 15)
      );

      //Non-donator will try create susu fund but its reverted
      await expect(
        proxy1Facotry2.connect(user4).donatorCreateSusuFund(fundDetailsParams1)
      ).to.be.revertedWith(
        "You are not donator of these fund !You can't create fund"
      );
      await susumiPlusToken
        .connect(user1)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets
        );

      await susumiPlusToken.transfer(
        await user1.getAddress(),
        extraSusuTokenToStakeFromWallets
      );
      let tx1 = await proxy1Facotry2
        .connect(user1)
        .donatorCreateSusuFund(fundDetailsParams1);

      //After fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocatedAfter = (
        await susu2.isDonator(user1.getAddress())
      ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocatedAfter).to.be.eq(0);
      //Lets check all details of created funds

      let receipt1: any = await tx1.wait();

      // console.log("receipt :>> ", receipt.logs);

      // console.log("Reciepent event ", receipt);
      let transaction1 = receipt1.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event1 = transaction1[0].args;

      let neFund = event1[0];
      susu3 = await new BasicSusuFund__factory(user1).attach(neFund);
      //Lets get all details of user1 which create susu fund

      expect(await susu3.fundCreator()).to.be.equal(await user1.getAddress());
      // expect(await susu3.platformFeesReceiver()).to.be.eq(
      //   "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
      // );
      expect(await susu3.platformFeePercentage()).to.be.eq(830);
      expect((await susu3.fundValue()).toString()).to.be.eql(
        convertWithDecimal(15, 10 ** 6)
      );
      expect(await susu3.referencePrice()).to.be.eq(100000);

      let initialStake = await proxy1Facotry2.getDonatorStakeAmountToCreateFund(
        convertWithDecimal(40, 10 ** 8),
        3,
        1,
        await susu3.getAddress(),
        await owner.getAddress()
      );

      // expect(await susu3.initialStake()).to.be.eq(13333000000000000000000);
      expect(await susu3.slotValue()).to.be.eq(convertWithDecimal(5, 10 ** 6));
      //Lets check user1 stake balance amount  in new susu fund
      expect(
        await susumiPlusToken.balanceOf(await susu3.getAddress())
      ).to.be.eq(convertWithDecimal(5000, 10 ** 18));

      //Lets check user1 allocated amount on fund where he created after create susu fund
      let user1SusuTokenAllocated1 = (await susu2.isDonator(user1.getAddress()))
        .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated1).to.be.eq(0);
      expect(await susu3.initialStake()).to.be.eq(
        convertWithDecimal(5000, 10 ** 18)
      );
      //Before termination lets check user1 balances on thier wallets
      console.log(
        "Before termination User1 balances",
        await susumiPlusToken.balanceOf(await user1.getAddress())
      );
      expect(
        await susumiPlusToken.balanceOf(await user1.getAddress())
      ).to.be.eq(0);

      //   //User1 will terminate fund and all funds will transfer on thier previous fund
      await mineBlocks(ethers.provider, 6000);
      await susu3.connect(user1).terminateFund();
      //After  termination lets check user1 balances on thier wallets
      console.log(
        "After termination User1 balances",
        await susumiPlusToken.balanceOf(await user1.getAddress())
      );
      expect(
        await susumiPlusToken.balanceOf(await user1.getAddress())
      ).to.be.eq(convertWithDecimal(5000, 10 ** 18));
      let user1SusuTokenAllocated1AfterTermination = (
        await susu2.isDonator(user1.getAddress())
      ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated1AfterTermination).to.be.eq(0);
      expect(await susu3.initialStake()).to.be.eq(
        convertWithDecimal(0, 10 ** 18)
      );
      expect(
        await susumiPlusToken.balanceOf(await susu3.getAddress())
      ).to.be.eq(0);

      //Vesting periods is over and user2(donator) to try to create funds but its reverted

      const fundDetails2 = {
        fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId:0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams2: any = setCreationDetails(fundDetails2);

      //Before fund creation check user1 allocation in susu ufnd
      let user2SusuTokenAllocatedbefore = (
        await susu2.isDonator(user2.getAddress())
      ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user2SusuTokenAllocatedbefore).to.be.eq(
        convertWithDecimal(4333333, 10 ** 15)
      );

      //Lets get totoal stake amount of user2 to create fund
      const result1 = await proxy1Facotry2
        .connect(user2)
        .getDonatorStakeAmountToCreateFund(
          fundDetails2.fundValue,
          fundDetails2.numSlots,
          1,
          fundDetails1.basicSusuFundAddress,
          await user2.getAddress()
        );

      const [
        updatedSusuTokenAllocated1,
        totalSusuTokenStakeInFund1,
        extraSusuTokenToStakeFromWallets1,
      ] = result1;
      console.log(
        "updatedSusuTokenAllocated1 ,totalSusuTokenStakeInFund1,extraSusuTokenToStakeFromWallets1",
        updatedSusuTokenAllocated1,
        totalSusuTokenStakeInFund1,
        extraSusuTokenToStakeFromWallets1
      );
      expect(updatedSusuTokenAllocated1).to.equal(0);
      expect(totalSusuTokenStakeInFund1).to.equal(
        convertWithDecimal(40000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets1).to.equal(
        convertWithDecimal(35666667, 10 ** 15)
      );
      await expect(
        proxy1Facotry2.connect(user2).donatorCreateSusuFund(fundDetailsParams2)
      ).to.be.revertedWith("Vesting days started!You can't create fund");
    });
  });
  // describe.only("Lets write test cases of 800 $", async () => {
  //   it.only("Lets create funds of 800 $ and dfirst donator create funds completly all bonus will goes on second donator", async () => {
  //     await centralRegistry
  //       .connect(owner)
  //       .registerFactoryContract(1, await proxy1Facotry2.getAddress());
  //     const newParams = {
  //       signer: user1.getAddress(),
  //       minFundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("20", 6),
  //       maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
  //       minSlots: 1,
  //       maxSlots: 12,
  //       tenor: 60, // 1 minutes
  //       vestingDays: 360, // 30 days
  //       susuValueMultiplier: 1,
  //       platformFeePercentage: 830, // 5%
  //       isNftRequired: true,
  //       isEnable: true,
  //     };
  //     //Lets update susumiplus token price 

  //     await susumiPlusToken.setPrice(100003);
  //     const fundDetails = {
  //       fundValue: convertWithDecimal(800, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
  //       numSlots: 2,
  //       nftId: 0,
  //       nftMetadata: "",
  //       uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
  //       basicSusuFundAddress: await basicSusuFund.getAddress(),
  //     };
  //     // Approve SUSU+ tokens for the fund creation
  //     const initialStake = await proxy1Facotry2.getStakeAmountToCreateFund(
  //       fundDetails.fundValue,
  //       fundDetails.numSlots,
  //       newParams.susuValueMultiplier
  //     );

  //     //Lets update newParams
  //     // await basicSusuFundFactory2.setKeyFundParmas(newParams);
  //     await proxy1Facotry2.setKeyFundParmas(newParams);
  //     expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
  //       true
  //     );
  //     //Lets transfer ownership and and try to set key funds params
  //     await proxy1Facotry2.transferOwnership(await user1.getAddress());
  //     expect(await proxy1Facotry2.isOwner(await user1.getAddress())).to.be.eql(
  //       true
  //     );

  //     //Again owner try to update then its reverted
  //     await expect(proxy1Facotry2.setKeyFundParmas(newParams)).to.be.reverted;

  //     //Lets set values of keyFunds params
  //     await proxy1Facotry2.connect(user1).setKeyFundParmas(newParams);

  //     await susumiPlusToken.approve(
  //       await proxy1Facotry2.getAddress(),
  //       initialStake
  //     );

  //     const fundDetailsParams: any = setCreationDetails(fundDetails);

  //     // Create the fund
  //     let tx = await proxy1Facotry2.createSusuFund(fundDetailsParams);

  //     let receipt: any = await tx.wait();

  //     // console.log("receipt :>> ", receipt.logs);

  //     // console.log("Reciepent event ", receipt);
  //     let transaction = receipt.logs?.filter((x: any) => {
  //       // console.log("x :>> ", x.eventName);
  //       return x.eventName === "FundCreated";
  //     });

  //     // console.log("transaction:::: :>> ", transaction);
  //     let event = transaction[0].args;

  //     let neFund = event[0];
  //     susu2 = await new BasicSusuFund__factory(owner).attach(neFund);
  //     // lest user1 approve usdt to basisc susu fund
  //     await usdt
  //       .connect(user1)
  //       .approve(
  //         await susu2.getAddress(),
  //         convertWithDecimal(100000000, 10 ** 6)
  //       );
  //     // lest user2 approve usdt to basisc susu fund
  //     await usdt
  //       .connect(user2)
  //       .approve(
  //         await susu2.getAddress(),
  //         convertWithDecimal(100000000, 10 ** 6)
  //       );

  //     await susu2.connect(user1).donate(await susu2.slotValue());
  //     await susu2.connect(user2).donate(await susu2.slotValue());
  //      await susumiPlusToken.setPrice(100003);
  //     //Before fund creation check user1 allocation in susu ufnd
  //     let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
  //       .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;

  //     console.log("user1SusuTokenAllocated", user1SusuTokenAllocated);
  //     expect(user1SusuTokenAllocated.toString()).to.be.eq(
  //       "399988000359989200323990"
  //     );

  //     //Lets get totoal stake amount to create fund
  //     const result = await proxy1Facotry2
  //       .connect(user1)
  //       .getDonatorStakeAmountToCreateFund(
  //         fundDetails.fundValue,
  //         fundDetails.numSlots,
  //         1,
  //         await susu2.getAddress(),
  //         await user2.getAddress()
  //       );

  //     const [
  //       updatedSusuTokenAllocated,
  //       totalSusuTokenStakeInFund,
  //       extraSusuTokenToStakeFromWallets,
  //     ] = result;
  //     console.log(
  //       "updatedSusuTokenAllocated1,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
  //       updatedSusuTokenAllocated,
  //       totalSusuTokenStakeInFund,
  //       extraSusuTokenToStakeFromWallets
  //     );
  //   });
  // })
  describe("Lets write test--2 cases of donator to create susu fund", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 3,
        maxSlots: 12,
        tenor: 600, // 1 minutes
        vestingDays: 3600, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 830, // 5%
        isNftRequired: true,
        isEnable: true,
      };

      const fundDetails = {
        fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await basicSusuFund.getAddress(),
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake = await proxy1Facotry2.getStakeAmountToCreateFund(
        fundDetails.fundValue,
        fundDetails.numSlots,
        newParams.susuValueMultiplier
      );

      //Lets update newParams
      // await basicSusuFundFactory2.setKeyFundParmas(newParams);
      await proxy1Facotry2.setKeyFundParmas(newParams);
      expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
        true
      );
      //Lets transfer ownership and and try to set key funds params
      await proxy1Facotry2.transferOwnership(await user1.getAddress());
      expect(await proxy1Facotry2.isOwner(await user1.getAddress())).to.be.eql(
        true
      );

      //Again owner try to update then its reverted
      await expect(proxy1Facotry2.setKeyFundParmas(newParams)).to.be.reverted;

      //Lets set values of keyFunds params
      await proxy1Facotry2.connect(user1).setKeyFundParmas(newParams);

      await susumiPlusToken.approve(
        await proxy1Facotry2.getAddress(),
        initialStake
      );

      const fundDetailsParams: any = setCreationDetails(fundDetails);

      // Create the fund
      let tx = await proxy1Facotry2.createSusuFund(fundDetailsParams);

      let receipt: any = await tx.wait();

      // console.log("receipt :>> ", receipt.logs);

      // console.log("Reciepent event ", receipt);
      let transaction = receipt.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event = transaction[0].args;

      let neFund = event[0];
      susu2 = await new BasicSusuFund__factory(owner).attach(neFund);
      // lest user1 approve usdt to basisc susu fund
      await usdt
        .connect(user1)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );
      // lest user2 approve usdt to basisc susu fund
      await usdt
        .connect(user2)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );

      await usdt
        .connect(user3)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );

      await usdt
        .connect(user4)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );

    });

    it("Lets donator will donate and donator will create susu fund-3", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());

      const fundDetails1 = {
        fundValue: convertWithDecimal(18, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

      //Now third donator will donate in fund
      await susu2.connect(user3).donate(await susu2.lastSlotValue());

      //Before fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
        .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated).to.be.eq(
        convertWithDecimal(5000, 10 ** 18)
      );
      // ********* Now first doantor will create susu fund at partial ways ******************* //

      //Lets get totoal stake amount to create fund
      const result = await proxy1Facotry2
        .connect(user2)
        .getDonatorStakeAmountToCreateFund(
          fundDetails1.fundValue,
          fundDetails1.numSlots,
          1,
          fundDetails1.basicSusuFundAddress,
          await user2.getAddress()
        );

      const [
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets,
      ] = result;
      console.log(
        "updatedSusuTokenAllocated1,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets
      );
      expect(updatedSusuTokenAllocated).to.equal(0);
      expect(totalSusuTokenStakeInFund).to.equal(
        convertWithDecimal(6000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets).to.equal(
        convertWithDecimal(1000, 10 ** 18)
      );

      //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user1.getAddress(),
        extraSusuTokenToStakeFromWallets
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user1)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets
        );

      let tx1 = await proxy1Facotry2
        .connect(user1)
        .donatorCreateSusuFund(fundDetailsParams1);

      //After fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocatedAfter = (
        await susu2.isDonator(user1.getAddress())
      ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocatedAfter).to.be.eq(
        convertWithDecimal(0, 10 ** 18)
      );
      //Lets check all details of created funds

      let receipt1: any = await tx1.wait();

      // console.log("receipt :>> ", receipt.logs);

      // console.log("Reciepent event ", receipt);
      let transaction1 = receipt1.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event1 = transaction1[0].args;

      let neFund = event1[0];
      susu3 = await new BasicSusuFund__factory(user1).attach(neFund);
      //Lets get all details of user1 which create susu fund

      expect(await susu3.fundCreator()).to.be.equal(await user1.getAddress());
      // expect(await susu3.platformFeesReceiver()).to.be.eq(
      //   "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
      // );
      expect(await susu3.platformFeePercentage()).to.be.eq(830);
      expect((await susu3.fundValue()).toString()).to.be.eql(
        convertWithDecimal(18, 10 ** 6)
      );
      expect(await susu3.referencePrice()).to.be.eq(100000);
    });

    it("Burn functionality ::::Lets all donator will create susu fund admin will burn token", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());

      const fundDetails1 = {
        fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId:0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

      //Now third donator will donate in fund
      await susu2.connect(user3).donate(await susu2.lastSlotValue());

      //Before fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
        .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated).to.be.eq(
        convertWithDecimal(5000, 10 ** 18)
      );
      // ********* Now first doantor will create susu fund at partial ways ******************* //

      //Lets get totoal stake amount to create fund
      const result = await proxy1Facotry2
        .connect(user2)
        .getDonatorStakeAmountToCreateFund(
          fundDetails1.fundValue,
          fundDetails1.numSlots,
          1,
          fundDetails1.basicSusuFundAddress,
          await user2.getAddress()
        );

      const [
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets,
      ] = result;
      console.log(
        "updatedSusuTokenAllocated1,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets
      );
      expect(updatedSusuTokenAllocated).to.equal(0);
      expect(totalSusuTokenStakeInFund).to.equal(
        convertWithDecimal(5000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets).to.equal(0);

      let tx1 = await proxy1Facotry2
        .connect(user1)
        .donatorCreateSusuFund(fundDetailsParams1);

      expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(1);

      let tx2 = await proxy1Facotry2
        .connect(user2)
        .donatorCreateSusuFund(fundDetailsParams1);

      expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(2);

      // //If single user is persent then its reverted
      // await expect(
      //   proxy1Facotry2
      //     .connect(owner)
      //     .BurnFundRewardsToken(await susu2.getAddress())
      // ).to.be.revertedWith(
      //   "Error: Tokens cannot be burned during the fund's vesting period."
      // );

      let tx3 = await proxy1Facotry2
        .connect(user3)
        .donatorCreateSusuFund(fundDetailsParams1);

      expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(3);

      //Lets check susu2 balances

      expect(
        await susumiPlusToken.balanceOf(await susu2.getAddress())
      ).to.be.equal(await susu2.initialStake());

      //Lets transfer ownership and and try to set key funds params
      await proxy1Facotry2
        .connect(user1)
        .transferOwnership(await owner.getAddress());
      expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
        true
      );
      expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
        true
      );
      //Lets burn rewards token because all donator create complete funds
      await proxy1Facotry2.isOwner(await owner.getAddress());
      console.log(
        "Owner address",
        await proxy1Facotry2.isOwner(await owner.getAddress())
      );
      // //Update signer address
      // await proxy1Facotry2.connect(owner).setSigner(await user1.getAddress());
      //If vesting periods is not over then its reverted
      await expect(
        proxy1Facotry2
          .connect(owner)
          .BurnFundRewardsToken(await susu2.getAddress())
      ).to.be.revertedWith(
        "Error: Tokens cannot be burned during the fund's vesting period."
      );

      //Lets increased time so that vesting periods is over so that admin can burn susu token
      await mineBlocks(ethers.provider, 20000);

      await proxy1Facotry2
        .connect(owner)
        .BurnFundRewardsToken(await susu2.getAddress());

      // susu2 contract balances and inital stake must be zero

      expect(await susu2.initialStake()).to.be.eq(0);
      expect(
        await susumiPlusToken.balanceOf(await susu2.getAddress())
      ).to.be.eq(0);

      //Check donor complete fund creation count

      // expect(
      //   await proxy1Facotry2.donorCompleteFundCreationCount(
      //     await susu2.getAddress()
      //   ).to.be.equal(3)
      // );

      expect(
        await proxy1Facotry2.donorCompleteFundCreationCountInFund(
          await susu2.getAddress()
        )
      ).to.be.equal(3);
    });

    it("Lets check fund termination functionality that if funds has been expired that ", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());

      const fundDetails1 = {
        fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId:0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

      //Now third donator will donate in fund
      await susu2.connect(user3).donate(await susu2.lastSlotValue());

      //Lets update vesting periods and expiration time so that all token will be transfer on theire previous fund
      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 3,
        maxSlots: 12,
        tenor: 60, // 1 minutes
        vestingDays: 60, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 830, // 5%
        isNftRequired: true,
        isEnable: true,
      };

      await proxy1Facotry2.connect(user1).setKeyFundParmas(newParams);

      //Before fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
        .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated).to.be.eq(
        convertWithDecimal(5000, 10 ** 18)
      );
      // ********* Now first doantor will create susu fund at partial ways ******************* //

      //Lets get totoal stake amount to create fund
      const result = await proxy1Facotry2
        .connect(user2)
        .getDonatorStakeAmountToCreateFund(
          fundDetails1.fundValue,
          fundDetails1.numSlots,
          1,
          fundDetails1.basicSusuFundAddress,
          await user2.getAddress()
        );

      const [
        updatedSusuTokenAllocated,
        totalSusuTokenStakeInFund,
        extraSusuTokenToStakeFromWallets,
      ] = result;
      expect(updatedSusuTokenAllocated).to.equal(0);
      expect(totalSusuTokenStakeInFund).to.equal(
        convertWithDecimal(5000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets).to.equal(0);

      let tx1 = await proxy1Facotry2
        .connect(user1)
        .donatorCreateSusuFund(fundDetailsParams1);

      let receipt1: any = await tx1.wait();

      // console.log("receipt :>> ", receipt.logs);

      // console.log("Reciepent event ", receipt);
      let transaction1 = receipt1.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event1 = transaction1[0].args;

      let neFund = event1[0];
      susu3 = await new BasicSusuFund__factory(user1).attach(neFund);
      //Lets get all details of user1 which cr

      expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(1);

      let tx2 = await proxy1Facotry2
        .connect(user2)
        .donatorCreateSusuFund(fundDetailsParams1);

      expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(2);

      //Lets increase time so that fund donator which create fund can terminate fund

      // await mineBlocks(ethers.provider, 60);
      /// fund is active you can not terminated fund before fund expiration its reverted
      await expect(susu3.connect(user1).terminateFund()).to.be.revertedWith(
        "Fund is active !You can't terminate fund."
      );

      await mineBlocks(ethers.provider, 60);
      console.log(
        "csusu2 contract balances before termination",
        await susumiPlusToken.balanceOf(await susu2.getAddress())
      );
      await susu3.connect(user1).terminateFund();
      console.log(
        "csusu2 contract balances After termination",
        await susumiPlusToken.balanceOf(await susu2.getAddress())
      );

      //Now lets check again balances user1 balances
      console.log("User1 address", await user1.getAddress());
      let user1SusuTokenAllocatedAfterTermination = (
        await susu2.isDonator(user1.getAddress())
      ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      console.log("susu2 address", await susu2.getAddress());
      console.log(
        "user1SusuTokenAllocatedAfterTermination",
        user1SusuTokenAllocatedAfterTermination
      );
      expect(user1SusuTokenAllocatedAfterTermination).to.be.eq(
        convertWithDecimal(5000, 10 ** 18)
      );
    });
  });
});
