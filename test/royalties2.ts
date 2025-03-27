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
  SusumiNFT,
  SusumiNFT__factory,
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
let susumiNft: SusumiNFT;
let susu1: BasicSusuFund;
let susu2: BasicSusuFund;
let susu3: BasicSusuFund;
let susu4: BasicSusuFund;
let susu5: BasicSusuFund;
let susu6: BasicSusuFund;
let susu7: BasicSusuFund;
let susu8: BasicSusuFund;
let susu9: BasicSusuFund;
let susu10: BasicSusuFund;
let susu11: BasicSusuFund;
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

const createSignature = async (_creator: any, _chainId: any, _fundId: any) => {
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

  //Deploy susmi nft contract
  susumiNft = await new SusumiNFT__factory(owner).deploy(
    "ipfs://QmSampleImageHash"
  );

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

  //Update nft contrat in factory contract
  await proxy1Facotry2.updateSusumiNftAddress(await susumiNft.getAddress());
});

describe("Lets write test cases of create susufund based on Documents-------->", async () => {
  describe("Lets start testing", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 1,
        maxSlots: 12,
        tenor: 600, // 1 minutes
        vestingDays: 3600, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 830, // 5%
        isNftRequired: true,
        isEnable: true,
      };
      //For fixing fund values and slot you have to do fund values 4 and slots 1
      const fundDetails = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-1"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: "0x0000000000000000000000000000000000000000",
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

      await proxy1Facotry2.setSigner(await owner.getAddress());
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
      expect(await susu2.nftMetadata()).to.be.eq("");

      // lest user1 approve usdt to basisc susu fund
      await usdt
        .connect(user1)
        .approve(
          await susu2.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );
    });
    it("Lets write test cases of create funds using Nfts and Non-Nfts", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());

      const fundId = await susu2.fundId();

      let signature1: any = await createSignature(
        await owner.getAddress(),
        1337,
        fundId
      );

      await susu2.connect(owner).creatorClaimUSDT(signature1);
      //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(49302, 10 ** 1));

      //Lets check  fees distribution in gass tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
      ).to.be.eql(convertWithDecimal(498, 10 ** 1));

      //Lets check  fees distribution in reserveWallet tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
      ).to.be.eql(convertWithDecimal(996, 10 ** 2));

      //Lets check  fees distribution in investor tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
      ).to.be.eql(convertWithDecimal(3984, 10 ** 2));

      //Before fund creation check user1 allocation in susu ufnd
      let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
        .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user1SusuTokenAllocated).to.be.eq(
        convertWithDecimal(12000000, 10 ** 15)
      );

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -2 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // ********* Now first doantor will create susu fund with attached nfts using parent funds(No-Nft)  ******************* //

      const fundDetails1 = {
        fundValue: convertWithDecimal(12, 10 ** 8),
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: ethers.encodeBytes32String("unique-id-2"), // Pad to 32 bytes
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

      await susumiNft.mint(await user1.getAddress(), 1, 1);

      console.log(
        "nft balances before fund creation",
        await susumiNft.balanceOf(await user1.getAddress(), 1)
      );

      await susumiNft
        .connect(user1)
        .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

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

      expect(updatedSusuTokenAllocated).to.equal(0);
      expect(totalSusuTokenStakeInFund).to.equal(
        convertWithDecimal(12000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets).to.equal(0);
      console.log("$$$$$$$$$$$$$$-------FUND2----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx1 = await proxy1Facotry2
        .connect(user1)
        .donatorCreateSusuFund(fundDetailsParams1);

      //After fund creation check user1 allocation in susu fund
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

      expect(await susu3.platformFeePercentage()).to.be.eq(830);
      expect((await susu3.fundValue()).toString()).to.be.eql(
        convertWithDecimal(12, 10 ** 6)
      );
      expect(await susu3.referencePrice()).to.be.eq(100000);

      //Lets give  user2 approval to susu3 fund to donate on funds
      await usdt
        .connect(user2)
        .approve(await susu3.getAddress(), await susu3.slotValue());

      await susu3.connect(user2).donate(await susu3.slotValue());

      const fundId1 = await susu3.fundId();
      let signature2: any = await createSignature(
        await user1.getAddress(),
        1337,
        fundId1
      );
      // before claim parent total used
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(11004, 10 ** 3));
      //Now user1 will claim funds

      //Before claim owner rank 1 nft balances
      expect(
        (await susumiNft.balanceOf(await user1.getAddress(), 1)).toString()
      ).to.be.eql("0");
      await susu3.connect(user1).creatorClaimUSDT(signature2);
      //After claim  owner rank 1 nft balances
      expect(
        (await susumiNft.balanceOf(await user1.getAddress(), 1)).toString()
      ).to.be.eql("1");

      //Now lets again check fees distribuitons

      //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(98604, 10 ** 1));

      // Lets check  fees distribution in gass tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
      ).to.be.eql(convertWithDecimal(996, 10 ** 1));

      //Lets check  fees distribution in reserveWallet tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
      ).to.be.eql(convertWithDecimal(1992, 10 ** 2));

      //Lets check  fees distribution in investor tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
      ).to.be.eql(convertWithDecimal(7968, 10 ** 2));

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -3 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user2 will create Nftssusufund using user1 funds *****************//

      const fundDetails2 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-3"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu3.getAddress(),
      };

      const fundDetailsParams2: any = setCreationDetails(fundDetails2);

      //Lets get totoal stake amount to create fund
      const result2 = await proxy1Facotry2
        .connect(user2)
        .getDonatorStakeAmountToCreateFund(
          fundDetails2.fundValue,
          fundDetails2.numSlots,
          1,
          fundDetails2.basicSusuFundAddress,
          await user2.getAddress()
        );

      const [
        updatedSusuTokenAllocated2,
        totalSusuTokenStakeInFund2,
        extraSusuTokenToStakeFromWallets2,
      ] = result2;

      expect(updatedSusuTokenAllocated2).to.equal(0);
      expect(totalSusuTokenStakeInFund2).to.equal(
        convertWithDecimal(12000, 10 ** 18)
      );
      console.log("$$$$$$$$$$$$$$-------FUND3----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx2 = await proxy1Facotry2
        .connect(user2)
        .donatorCreateSusuFund(fundDetailsParams2);

      //After fund creation check user1 allocation in susu ufnd
      let user2SusuTokenAllocatedAfter = (
        await susu3.isDonator(user1.getAddress())
      ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
      expect(user2SusuTokenAllocatedAfter).to.be.eq(
        convertWithDecimal(0, 10 ** 18)
      );
      ///  Lets check all details of created funds

      let receipt2: any = await tx2.wait();

      // console.log("Reciepent event ", receipt);
      let transaction2 = receipt2.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event2 = transaction2[0].args;

      let neFund1 = event2[0];
      susu4 = await new BasicSusuFund__factory(user2).attach(neFund1);

      await usdt
        .connect(user3)
        .approve(await susu4.getAddress(), await susu4.lastSlotValue());

      //Now third(user3) donator will donate in fund
      await susu4.connect(user3).donate(await susu4.lastSlotValue());

      const fundId3 = await susu4.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature3: any = await createSignature(
        await user2.getAddress(),
        1337,
        fundId3
      );
      //   console.log("signature1", signature1);
      //Lets check owner(P), user1(d1) usdt balances

      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(99999004, 10 ** 3)
      );

      await susu4.connect(user2).creatorClaimUSDT(signature3);

      //   //Now lets again check fees distribuitons

      //   //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(142428, 10 ** 1));

      // //Lets check  fees distribution in gass tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
      ).to.be.eql(convertWithDecimal(1494, 10 ** 1));

      //Lets check  fees distribution in reserveWallet tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
      ).to.be.eql(convertWithDecimal(2988, 10 ** 2));

      //Lets check  fees distribution in investor tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
      ).to.be.eql(convertWithDecimal(11952, 10 ** 2));

      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(9999905878, 10 ** 1)
      );

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -4 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user3 will create  nft susufund using user2 funds *****************//

      const fundDetails3 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: ethers.encodeBytes32String("unique-id-4"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu4.getAddress(),
      };

      const fundDetailsParams3: any = setCreationDetails(fundDetails3);

      await susumiNft.mint(await user3.getAddress(), 1, 1);

      console.log(
        "nft balances before fund creation",
        await susumiNft.balanceOf(await user2.getAddress(), 1)
      );

      await susumiNft
        .connect(user3)
        .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

      //Lets get totoal stake amount to create fund
      const result3 = await proxy1Facotry2
        .connect(user3)
        .getDonatorStakeAmountToCreateFund(
          fundDetails3.fundValue,
          fundDetails3.numSlots,
          1,
          fundDetails3.basicSusuFundAddress,
          await user3.getAddress()
        );

      const [
        updatedSusuTokenAllocated3,
        totalSusuTokenStakeInFund3,
        extraSusuTokenToStakeFromWallets3,
      ] = result3;
      console.log("$$$$$$$$$$$$$$-------FUND4----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx3 = await proxy1Facotry2
        .connect(user3)
        .donatorCreateSusuFund(fundDetailsParams3);

      ///  Lets check all details of created funds

      let receipt3: any = await tx3.wait();

      // console.log("Reciepent event ", receipt);
      let transaction3 = receipt3.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event3 = transaction3[0].args;

      let neFund2 = event3[0];
      susu5 = await new BasicSusuFund__factory(user3).attach(neFund2);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user4)
        .approve(await susu5.getAddress(), await susu5.lastSlotValue());

      await susu5.connect(user4).donate(await susu5.lastSlotValue());

      const fundId4 = await susu5.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature4: any = await createSignature(
        await user3.getAddress(),
        1337,
        fundId4
      );
      //Before claim user2 Usdt balances
      expect((await usdt.balanceOf(user2.getAddress())).toString()).to.be.eql(
        convertWithDecimal(199999004, 10 ** 3)
      );

      //Now user3 will claim
      await susu5.connect(user3).creatorClaimUSDT(signature4);

      //   console.log("signature1", signature1);

      //   //Now lets again check fees distribuitons

      //   //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(19173, 10 ** 2));

      //Lets check  fees distribution in gass tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
      ).to.be.eql(convertWithDecimal(1992, 10 ** 1));

      //Lets check  fees distribution in reserveWallet tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
      ).to.be.eql(convertWithDecimal(3984, 10 ** 2));

      //Lets check  fees distribution in investor tank wallets

      expect(
        (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
      ).to.be.eql(convertWithDecimal(15936, 10 ** 2));

      //******************* LEVEL -5 But user4 will create fund  attached nfts using user3 funds   *********************************** */

      const fundDetails4 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: ethers.encodeBytes32String("unique-id-5"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu5.getAddress(),
      };

      const fundDetailsParams4: any = setCreationDetails(fundDetails4);

      //Lets get totoal stake amount to create fund
      const result4 = await proxy1Facotry2
        .connect(user4)
        .getDonatorStakeAmountToCreateFund(
          fundDetails4.fundValue,
          fundDetails4.numSlots,
          1,
          fundDetails4.basicSusuFundAddress,
          await user4.getAddress()
        );

      await susumiNft.mint(await user4.getAddress(), 1, 1);

      console.log(
        "nft balances before fund creation",
        await susumiNft.balanceOf(await user2.getAddress(), 1)
      );

      await susumiNft
        .connect(user4)
        .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

      const [
        updatedSusuTokenAllocated4,
        totalSusuTokenStakeInFund4,
        extraSusuTokenToStakeFromWallets4,
      ] = result4;
      console.log("$$$$$$$$$$$$$$-------FUND5----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx4 = await proxy1Facotry2
        .connect(user4)
        .donatorCreateSusuFund(fundDetailsParams4);

      ///  Lets check all details of created funds

      let receipt4: any = await tx4.wait();

      // console.log("Reciepent event ", receipt);
      let transaction4 = receipt4.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event4 = transaction4[0].args;

      let neFund3 = event4[0];
      susu6 = await new BasicSusuFund__factory(user3).attach(neFund3);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user5)
        .approve(await susu6.getAddress(), await susu6.lastSlotValue());

      //User5 will donate on susu on these funds
      await susu6.connect(user5).donate(await susu6.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId5 = await susu6.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature5: any = await createSignature(
        await user4.getAddress(),
        1337,
        fundId5
      );
      expect(
        (await usdt.balanceOf(await user3.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(99999004, 10 ** 3));
      //Now user3 will claim
      await susu6.connect(user4).creatorClaimUSDT(signature5);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(235554, 10 ** 1));

      expect(
        (await usdt.balanceOf(await user3.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(9999905878, 10 ** 1));

      //******************* LEVEL -6 But user5 will create fund  attached nfts using user4funds   *********************************** */

      const fundDetails5 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: ethers.encodeBytes32String("unique-id-6"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu6.getAddress(),
      };

      const fundDetailsParams5: any = setCreationDetails(fundDetails5);

      await susumiNft.mint(await user5.getAddress(), 1, 1);

      console.log(
        "nft balances before fund creation",
        await susumiNft.balanceOf(await user2.getAddress(), 1)
      );

      await susumiNft
        .connect(user5)
        .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

      //Lets get total stake amount to create fund
      const result5 = await proxy1Facotry2
        .connect(user5)
        .getDonatorStakeAmountToCreateFund(
          fundDetails5.fundValue,
          fundDetails5.numSlots,
          1,
          fundDetails5.basicSusuFundAddress,
          await user5.getAddress()
        );

      const [
        updatedSusuTokenAllocated5,
        totalSusuTokenStakeInFund5,
        extraSusuTokenToStakeFromWallets5,
      ] = result5;
      console.log("$$$$$$$$$$$$$$-------FUND6----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx5 = await proxy1Facotry2
        .connect(user5)
        .donatorCreateSusuFund(fundDetailsParams5);

      ///  Lets check all details of created funds

      let receipt5: any = await tx5.wait();

      // console.log("Reciepent event ", receipt);
      let transaction5 = receipt5.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event5 = transaction5[0].args;

      let neFund4 = event5[0];
      susu7 = await new BasicSusuFund__factory(user5).attach(neFund4);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user6)
        .approve(await susu7.getAddress(), await susu7.lastSlotValue());

      //User5 will donate on susu on these funds
      await susu7.connect(user6).donate(await susu7.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId6 = await susu7.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature6: any = await createSignature(
        await user5.getAddress(),
        1337,
        fundId6
      );
      expect(
        (await usdt.balanceOf(await user4.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(99999004, 10 ** 3));
      //Now user3 will claim
      await susu7.connect(user5).creatorClaimUSDT(signature6);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(279378, 10 ** 1));

      expect(
        (await usdt.balanceOf(await user4.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(9999905878, 10 ** 1));

      //******************* LEVEL -7 But user6 will create fund without attached nfts using user5 funds   *********************************** */

      const fundDetails6 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-7"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu7.getAddress(),
      };

      const fundDetailsParams6: any = setCreationDetails(fundDetails6);

      //Lets get total stake amount to create fund
      const result6 = await proxy1Facotry2
        .connect(user6)
        .getDonatorStakeAmountToCreateFund(
          fundDetails6.fundValue,
          fundDetails6.numSlots,
          1,
          fundDetails6.basicSusuFundAddress,
          await user6.getAddress()
        );

      const [
        updatedSusuTokenAllocated6,
        totalSusuTokenStakeInFund6,
        extraSusuTokenToStakeFromWallets6,
      ] = result6;
      console.log("$$$$$$$$$$$$$$-------FUND7----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx6 = await proxy1Facotry2
        .connect(user6)
        .donatorCreateSusuFund(fundDetailsParams6);

      ///  Lets check all details of created funds

      let receipt6: any = await tx6.wait();

      // console.log("Reciepent event ", receipt);
      let transaction6 = receipt6.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event6 = transaction6[0].args;

      let neFund5 = event6[0];
      susu8 = await new BasicSusuFund__factory(user5).attach(neFund5);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user7)
        .approve(await susu8.getAddress(), await susu8.lastSlotValue());

      //User5 will donate on susu on these funds
      await susu8.connect(user7).donate(await susu8.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId7 = await susu8.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature7: any = await createSignature(
        await user6.getAddress(),
        1337,
        fundId7
      );
      //Lets check user5 balances
      expect(
        (await usdt.balanceOf(await user5.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(99999004, 10 ** 3));

      //Now user3 will claim
      await susu8.connect(user6).creatorClaimUSDT(signature7);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(323202, 10 ** 1));

      expect(
        (await usdt.balanceOf(await user5.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(9999905878, 10 ** 1));

      //******************* LEVEL -8 But user7 will create fund without attached nfts using user6 funds   *********************************** */

      const fundDetails7 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-7"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu8.getAddress(),
      };

      const fundDetailsParams7: any = setCreationDetails(fundDetails7);

      //Lets get total stake amount to create fund
      const result7 = await proxy1Facotry2
        .connect(user7)
        .getDonatorStakeAmountToCreateFund(
          fundDetails7.fundValue,
          fundDetails7.numSlots,
          1,
          fundDetails7.basicSusuFundAddress,
          await user7.getAddress()
        );

      const [
        updatedSusuTokenAllocated7,
        totalSusuTokenStakeInFund7,
        extraSusuTokenToStakeFromWallets7,
      ] = result7;
      console.log("$$$$$$$$$$$$$$-------FUND8----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx7 = await proxy1Facotry2
        .connect(user7)
        .donatorCreateSusuFund(fundDetailsParams7);

      ///  Lets check all details of created funds

      let receipt7: any = await tx7.wait();

      // console.log("Reciepent event ", receipt);
      let transaction7 = receipt7.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event7 = transaction7[0].args;

      let neFund6 = event7[0];
      susu9 = await new BasicSusuFund__factory(user7).attach(neFund6);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user8)
        .approve(await susu9.getAddress(), await susu9.lastSlotValue());

      //User5 will donate on susu on these funds
      await susu9.connect(user8).donate(await susu9.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId8 = await susu9.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature8: any = await createSignature(
        await user7.getAddress(),
        1337,
        fundId8
      );

      //Now user3 will claim
      await susu9.connect(user7).creatorClaimUSDT(signature8);

      //   All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(372504, 10 ** 1));

      //******************* LEVEL -9 But user8 will create fund without attached nfts using user7 funds   *********************************** */

      const fundDetails8 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-7"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu9.getAddress(),
      };

      const fundDetailsParams8: any = setCreationDetails(fundDetails8);

      //Lets get total stake amount to create fund
      const result8 = await proxy1Facotry2
        .connect(user8)
        .getDonatorStakeAmountToCreateFund(
          fundDetails8.fundValue,
          fundDetails8.numSlots,
          1,
          fundDetails8.basicSusuFundAddress,
          await user8.getAddress()
        );

      const [
        updatedSusuTokenAllocated8,
        totalSusuTokenStakeInFund8,
        extraSusuTokenToStakeFromWallets8,
      ] = result8;
      console.log("$$$$$$$$$$$$$$-------FUND8----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx8 = await proxy1Facotry2
        .connect(user8)
        .donatorCreateSusuFund(fundDetailsParams8);

      ///  Lets check all details of created funds

      let receipt8: any = await tx8.wait();

      // console.log("Reciepent event ", receipt);
      let transaction8 = receipt8.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event8 = transaction8[0].args;

      let neFund7 = event8[0];
      susu10 = await new BasicSusuFund__factory(user8).attach(neFund7);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user9)
        .approve(await susu10.getAddress(), await susu10.lastSlotValue());

      //User5 will donate on susu on these funds
      await susu10.connect(user9).donate(await susu10.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId9 = await susu10.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature9: any = await createSignature(
        await user8.getAddress(),
        1337,
        fundId9
      );

      //Now user3 will claim
      await susu10.connect(user8).creatorClaimUSDT(signature9);

      //   All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(421806, 10 ** 1));

      //******************* LEVEL -10 But user9 will create fund without attached nfts using user8 funds   *********************************** */

      const fundDetails9 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-7"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu10.getAddress(),
      };

      const fundDetailsParams9: any = setCreationDetails(fundDetails9);

      //Lets get total stake amount to create fund
      const result9 = await proxy1Facotry2
        .connect(user9)
        .getDonatorStakeAmountToCreateFund(
          fundDetails9.fundValue,
          fundDetails9.numSlots,
          1,
          fundDetails9.basicSusuFundAddress,
          await user9.getAddress()
        );

      const [
        updatedSusuTokenAllocated9,
        totalSusuTokenStakeInFund9,
        extraSusuTokenToStakeFromWallets9,
      ] = result9;
      console.log("$$$$$$$$$$$$$$-------FUND10----------$$$$$$$$$$$$$$$$$$$");
      //User1 will create susu fund using the parant(owner) funds
      let tx9 = await proxy1Facotry2
        .connect(user9)
        .donatorCreateSusuFund(fundDetailsParams9);

      ///  Lets check all details of created funds

      let receipt9: any = await tx9.wait();

      // console.log("Reciepent event ", receipt);
      let transaction9 = receipt9.logs?.filter((x: any) => {
        // console.log("x :>> ", x.eventName);
        return x.eventName === "FundCreated";
      });

      // console.log("transaction:::: :>> ", transaction);
      let event9 = transaction9[0].args;

      let neFund8 = event9[0];
      susu11 = await new BasicSusuFund__factory(user9).attach(neFund8);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user10)
        .approve(await susu11.getAddress(), await susu11.lastSlotValue());

      //User5 will donate on susu on these funds
      await susu11.connect(user10).donate(await susu11.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId10 = await susu11.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature10: any = await createSignature(
        await user9.getAddress(),
        1337,
        fundId10
      );

      //Now user3 will claim
      await susu11.connect(user9).creatorClaimUSDT(signature10);

      //   All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(471108, 10 ** 1));
    });
  });
});
