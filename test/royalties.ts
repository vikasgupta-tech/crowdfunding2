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

describe.only("Lets write test cases of create susufund-------->", async () => {
  describe("Lets write test cases of donator to create susu fund with attached nft metadata", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      await susumiNft.mint(await owner.getAddress(), 1, 1);

      console.log(
        "nft balances",
        await susumiNft.balanceOf(await owner.getAddress(), 1)
      );

      await susumiNft.setApprovalForAll(
        await proxy1Facotry2.getAddress(),
        true
      );

      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(4, 10 ** 8), //ethers.utils.parseUnits("20", 6),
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
        numSlots: 3,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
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
      expect(await susu2.nftMetadata()).to.be.eq("ipfs://QmSampleImageHash");
      expect(await susu2.totalDistributer()).to.be.eq(1);
      expect(await susu2.royaltiesDistributors(0)).to.be.eq(
        await owner.getAddress()
      );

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

    it("Lets check user get nfts", async () => {
      console.log("nft address", await susumiNft.getAddress());
      console.log("factory address", await proxy1Facotry2.getAddress());
      await susumiNft.mint(await owner.getAddress(), 1, 1);
    });
    it("Lets donator will donate and donator will create susu fund-2", async () => {
      console.log("fundValueInUsd ", await susu2.fundValueInUsd());
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());
      console.log("inital stake", await susu2.initialStake());

      //Now third donator will donate in fund
      await susu2.connect(user3).donate(await susu2.lastSlotValue());

      const fundId = await susu2.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature1: any = await createSignature(
        await owner.getAddress(),
        1337,
        fundId
      );
      console.log("signature1", signature1);
      //Before claim owner rank 1 nft balances
      expect(
        (await susumiNft.balanceOf(await owner.getAddress(), 1)).toString()
      ).to.be.eql("0");
      await susu2.connect(owner).creatorClaimUSDT(signature1);
      //After claim  owner rank 1 nft balances
      expect(
        (await susumiNft.balanceOf(await owner.getAddress(), 1)).toString()
      ).to.be.eql("1");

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
        convertWithDecimal(4000000, 10 ** 15)
      );
      console.log(
        "donation amount",
        (await susu2.isDonator(user1.getAddress())).donationAmount
      );
      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -2 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // ********* Now first doantor will create susu fund at partial ways ******************* //

      const fundDetails1 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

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
      expect(extraSusuTokenToStakeFromWallets).to.equal(
        convertWithDecimal(8000000, 10 ** 15)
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

      //User1 will create susu fund using the parant(owner) funds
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

      expect(await susu3.platformFeePercentage()).to.be.eq(830);
      expect((await susu3.fundValue()).toString()).to.be.eql(
        convertWithDecimal(12, 10 ** 6)
      );
      expect(await susu3.referencePrice()).to.be.eq(100000);
      expect(await susu3.nftMetadata()).to.be.eq("ipfs://QmSampleImageHash");
      expect(await susu3.totalDistributer()).to.be.eq(2);
      expect(await susu3.royaltiesDistributors(0)).to.be.eq(
        await owner.getAddress()
      );
      expect(await susu3.royaltiesDistributors(1)).to.be.eq(
        await user1.getAddress()
      );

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
      await susu3.connect(user1).creatorClaimUSDT(signature2);

      //Now lets again check fees distribuitons

      //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(93126, 10 ** 1));

      //Lets check  fees distribution in gass tank wallets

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

      //Parent owner will get 25 % royalty beffore 11004000
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(1105878, 10 ** 1));

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -3 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user2 will create susufund using user1 funds *****************//

      const fundDetails2 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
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
      ] = result;

      expect(updatedSusuTokenAllocated2).to.equal(0);
      expect(totalSusuTokenStakeInFund2).to.equal(
        convertWithDecimal(12000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets2).to.equal(
        convertWithDecimal(8000000, 10 ** 15)
      );

      //   //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user2.getAddress(),
        extraSusuTokenToStakeFromWallets2
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user2)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets2
        );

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
      expect((await susu4.totalDistributer()).toString()).to.be.eql("3");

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
      expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
        convertWithDecimal(1105878, 10 ** 1)
      );

      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(100007004, 10 ** 3)
      );

      await susu4.connect(user2).creatorClaimUSDT(signature3);

      //   //Now lets again check fees distribuitons

      //   //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(13695, 10 ** 2));

      //Lets check  fees distribution in gass tank wallets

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

      //Parent owner will get 25 % royalty beffore 11004000
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(1105878, 10 ** 1));
      //Parent owner will get 25 % royalty Before claim USDT balances of user1 -- 100007004 now
      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(10000705878, 10 ** 1)
      );

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -4 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user3 will create susufund using user2 funds *****************//

      const fundDetails3 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu4.getAddress(),
      };

      const fundDetailsParams3: any = setCreationDetails(fundDetails3);

      //Lets get totoal stake amount to create fund
      const result3 = await proxy1Facotry2
        .connect(user3)
        .getDonatorStakeAmountToCreateFund(
          fundDetails3.fundValue,
          fundDetails3.numSlots,
          1,
          fundDetails3.basicSusuFundAddress,
          await user4.getAddress()
        );

      const [
        updatedSusuTokenAllocated3,
        totalSusuTokenStakeInFund3,
        extraSusuTokenToStakeFromWallets3,
      ] = result3;

      //   //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user3.getAddress(),
        extraSusuTokenToStakeFromWallets3
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user3)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets3
        );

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
      expect((await susu5.totalDistributer()).toString()).to.be.eql("4");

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
        convertWithDecimal(199995004, 10 ** 3)
      );

      //Now user3 will claim
      await susu5.connect(user3).creatorClaimUSDT(signature4);

      //   console.log("signature1", signature1);
      //Lets check owner(P), user1(d1) usdt balances
      expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
        convertWithDecimal(1105878, 10 ** 1)
      );
      //Before user1 balcnes 100007058780 But after roylties -- 100007080692   (21912)
      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(100007080692, 10 ** 0)
      );

      //Before user2 balacnes 199995004000 but after royaltiies  -- 199995069736 (65736)
      expect((await usdt.balanceOf(user2.getAddress())).toString()).to.be.eql(
        convertWithDecimal(199995069736, 10 ** 0)
      );

      //   //Now lets again check fees distribuitons

      //   //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(1774872, 10 ** 0));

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

      //Parent owner will get 25 % royalty beffore 11004000
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(1105878, 10 ** 1));

      //******************* LEVEL -5 But user will not get royalties   *********************************** */

      const fundDetails4 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu5.getAddress(),
      };

      const fundDetailsParams4: any = setCreationDetails(fundDetails4);

      //Lets get totoal stake amount to create fund
      const result4 = await proxy1Facotry2
        .connect(user3)
        .getDonatorStakeAmountToCreateFund(
          fundDetails4.fundValue,
          fundDetails4.numSlots,
          1,
          fundDetails4.basicSusuFundAddress,
          await user3.getAddress()
        );

      const [
        updatedSusuTokenAllocated4,
        totalSusuTokenStakeInFund4,
        extraSusuTokenToStakeFromWallets4,
      ] = result4;

      //   //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user4.getAddress(),
        extraSusuTokenToStakeFromWallets3
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user4)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets3
        );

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
      expect((await susu6.totalDistributer()).toString()).to.be.eql("5");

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

      //Now user3 will claim
      await susu6.connect(user4).creatorClaimUSDT(signature5);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(2267892, 10 ** 0));
    });

    it("If fund has been expired then at ther terminationation nft automatically transfer thier own account", async () => {
      await mineBlocks(ethers.provider, 1000);

      //Before termination owner rank 1 nft balances
      expect(
        (await susumiNft.balanceOf(await owner.getAddress(), 1)).toString()
      ).to.be.eql("0");
      //Owner will terminate funds
      await susu2.terminateFund();
      //After termination  owner rank 1 nft balances
      expect(
        (await susumiNft.balanceOf(await owner.getAddress(), 1)).toString()
      ).to.be.eql("1");
    });

    it("Let check ranke 1 nft level wise royality percentage", async () => {
      //Rank 1 nfts and levels 1 percentage;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 2, 0)).toString()
      ).to.be.eql("2500");

      //Rank 1 nfts and levels 2 percentage;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 3, 0)).toString()
      ).to.be.eql("2500");

      //Rank 1 nfts and levels 3 percentage ;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 4, 0)).toString()
      ).to.be.eql("1000");

      expect(
        (await susumiNft.nftRankLevelPercentage(1, 4, 1)).toString()
      ).to.be.eql("3000");

      //Lets update percenatage

      await susumiNft.setNftRankRoyaltyLevelPercentage(
        1,
        [4000],
        [3000],
        [2000, 3000]
      );

      //Now check percantage

      //Rank 1 nfts and levels 1 percentage;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 2, 0)).toString()
      ).to.be.eql("4000");

      //Rank 1 nfts and levels 2 percentage;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 3, 0)).toString()
      ).to.be.eql("3000");

      //Rank 1 nfts and levels 3 percentage ;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 4, 0)).toString()
      ).to.be.eql("2000");

      expect(
        (await susumiNft.nftRankLevelPercentage(1, 4, 1)).toString()
      ).to.be.eql("3000");
    });

    //   await susu2.connect(user1).donate(await susu2.slotValue());
    //   await susu2.connect(user2).donate(await susu2.slotValue());
    //   await susu2.connect(user3).donate(await susu2.lastSlotValue());
    //   console.log("await susu2.slotValue()", await susu2.slotValue());
    //   console.log("await susu2.lastSlotValue()", await susu2.lastSlotValue());
    //   //Lets check all if vestin periods is over then all funds will transfer on thier account if you create susu funds

    //   // ********* Now first doantor will create susu fund at partial ways ******************* //

    //   const fundDetails1 = {
    //     fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 3,
    //     nftId: 0,
    //     nftMetadata: "",
    //     uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu2.getAddress(),
    //   };

    //   const fundDetailsParams1: any = setCreationDetails(fundDetails1);

    //   //Before fund creation check user1 allocation in susu ufnd
    //   let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
    //     .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user1SusuTokenAllocated).to.be.eq(
    //     convertWithDecimal(4333333, 10 ** 15)
    //   );

    //   //Lets get totoal stake amount to create fund
    //   const result = await proxy1Facotry2
    //     .connect(user1)
    //     .getDonatorStakeAmountToCreateFund(
    //       fundDetails1.fundValue,
    //       fundDetails1.numSlots,
    //       1,
    //       fundDetails1.basicSusuFundAddress,
    //       await user1.getAddress()
    //     );

    //   const [
    //     updatedSusuTokenAllocated,
    //     totalSusuTokenStakeInFund,
    //     extraSusuTokenToStakeFromWallets,
    //   ] = result;
    //   console.log(
    //     "updatedSusuTokenAllocated,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
    //     updatedSusuTokenAllocated,
    //     totalSusuTokenStakeInFund,
    //     extraSusuTokenToStakeFromWallets
    //   );
    //   expect(updatedSusuTokenAllocated).to.equal(0);
    //   expect(totalSusuTokenStakeInFund).to.equal(
    //     convertWithDecimal(5000, 10 ** 18)
    //   );
    //   expect(extraSusuTokenToStakeFromWallets).to.equal(
    //     convertWithDecimal(666667, 10 ** 15)
    //   );

    //   //Non-donator will try create susu fund but its reverted
    //   await expect(
    //     proxy1Facotry2.connect(user4).donatorCreateSusuFund(fundDetailsParams1)
    //   ).to.be.revertedWith(
    //     "You are not donator of these fund !You can't create fund"
    //   );
    //   await susumiPlusToken
    //     .connect(user1)
    //     .approve(
    //       await proxy1Facotry2.getAddress(),
    //       extraSusuTokenToStakeFromWallets
    //     );

    //   await susumiPlusToken.transfer(
    //     await user1.getAddress(),
    //     extraSusuTokenToStakeFromWallets
    //   );
    //   let tx1 = await proxy1Facotry2
    //     .connect(user1)
    //     .donatorCreateSusuFund(fundDetailsParams1);

    //   //After fund creation check user1 allocation in susu ufnd
    //   let user1SusuTokenAllocatedAfter = (
    //     await susu2.isDonator(user1.getAddress())
    //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user1SusuTokenAllocatedAfter).to.be.eq(0);
    //   //Lets check all details of created funds

    //   let receipt1: any = await tx1.wait();

    //   // console.log("receipt :>> ", receipt.logs);

    //   // console.log("Reciepent event ", receipt);
    //   let transaction1 = receipt1.logs?.filter((x: any) => {
    //     // console.log("x :>> ", x.eventName);
    //     return x.eventName === "FundCreated";
    //   });

    //   // console.log("transaction:::: :>> ", transaction);
    //   let event1 = transaction1[0].args;

    //   let neFund = event1[0];
    //   susu3 = await new BasicSusuFund__factory(user1).attach(neFund);
    //   //Lets get all details of user1 which create susu fund

    //   expect(await susu3.fundCreator()).to.be.equal(await user1.getAddress());
    //   // expect(await susu3.platformFeesReceiver()).to.be.eq(
    //   //   "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
    //   // );
    //   expect(await susu3.platformFeePercentage()).to.be.eq(830);
    //   expect((await susu3.fundValue()).toString()).to.be.eql(
    //     convertWithDecimal(15, 10 ** 6)
    //   );
    //   expect(await susu3.referencePrice()).to.be.eq(100000);

    //   let initialStake = await proxy1Facotry2.getDonatorStakeAmountToCreateFund(
    //     convertWithDecimal(40, 10 ** 8),
    //     3,
    //     1,
    //     await susu3.getAddress(),
    //     await owner.getAddress()
    //   );

    //   // expect(await susu3.initialStake()).to.be.eq(13333000000000000000000);
    //   expect(await susu3.slotValue()).to.be.eq(convertWithDecimal(5, 10 ** 6));
    //   //Lets check user1 stake balance amount  in new susu fund
    //   expect(
    //     await susumiPlusToken.balanceOf(await susu3.getAddress())
    //   ).to.be.eq(convertWithDecimal(5000, 10 ** 18));

    //   //Lets check user1 allocated amount on fund where he created after create susu fund
    //   let user1SusuTokenAllocated1 = (await susu2.isDonator(user1.getAddress()))
    //     .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user1SusuTokenAllocated1).to.be.eq(0);
    //   expect(await susu3.initialStake()).to.be.eq(
    //     convertWithDecimal(5000, 10 ** 18)
    //   );
    //   //Before termination lets check user1 balances on thier wallets
    //   console.log(
    //     "Before termination User1 balances",
    //     await susumiPlusToken.balanceOf(await user1.getAddress())
    //   );
    //   expect(
    //     await susumiPlusToken.balanceOf(await user1.getAddress())
    //   ).to.be.eq(0);

    //   //   //User1 will terminate fund and all funds will transfer on thier previous fund
    //   await mineBlocks(ethers.provider, 6000);
    //   await susu3.connect(user1).terminateFund();
    //   //After  termination lets check user1 balances on thier wallets
    //   console.log(
    //     "After termination User1 balances",
    //     await susumiPlusToken.balanceOf(await user1.getAddress())
    //   );
    //   expect(
    //     await susumiPlusToken.balanceOf(await user1.getAddress())
    //   ).to.be.eq(convertWithDecimal(5000, 10 ** 18));
    //   let user1SusuTokenAllocated1AfterTermination = (
    //     await susu2.isDonator(user1.getAddress())
    //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user1SusuTokenAllocated1AfterTermination).to.be.eq(0);
    //   expect(await susu3.initialStake()).to.be.eq(
    //     convertWithDecimal(0, 10 ** 18)
    //   );
    //   expect(
    //     await susumiPlusToken.balanceOf(await susu3.getAddress())
    //   ).to.be.eq(0);

    //   //Vesting periods is over and user2(donator) to try to create funds but its reverted

    //   const fundDetails2 = {
    //     fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 3,
    //     nftId: 0,
    //     nftMetadata: "",
    //     uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu2.getAddress(),
    //   };

    //   const fundDetailsParams2: any = setCreationDetails(fundDetails2);

    //   //Before fund creation check user1 allocation in susu ufnd
    //   let user2SusuTokenAllocatedbefore = (
    //     await susu2.isDonator(user2.getAddress())
    //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user2SusuTokenAllocatedbefore).to.be.eq(
    //     convertWithDecimal(4333333, 10 ** 15)
    //   );

    //   //Lets get totoal stake amount of user2 to create fund
    //   const result1 = await proxy1Facotry2
    //     .connect(user2)
    //     .getDonatorStakeAmountToCreateFund(
    //       fundDetails2.fundValue,
    //       fundDetails2.numSlots,
    //       1,
    //       fundDetails1.basicSusuFundAddress,
    //       await user2.getAddress()
    //     );

    //   const [
    //     updatedSusuTokenAllocated1,
    //     totalSusuTokenStakeInFund1,
    //     extraSusuTokenToStakeFromWallets1,
    //   ] = result1;
    //   console.log(
    //     "updatedSusuTokenAllocated1 ,totalSusuTokenStakeInFund1,extraSusuTokenToStakeFromWallets1",
    //     updatedSusuTokenAllocated1,
    //     totalSusuTokenStakeInFund1,
    //     extraSusuTokenToStakeFromWallets1
    //   );
    //   expect(updatedSusuTokenAllocated1).to.equal(0);
    //   expect(totalSusuTokenStakeInFund1).to.equal(
    //     convertWithDecimal(40000, 10 ** 18)
    //   );
    //   expect(extraSusuTokenToStakeFromWallets1).to.equal(
    //     convertWithDecimal(35666667, 10 ** 15)
    //   );
    //   await expect(
    //     proxy1Facotry2.connect(user2).donatorCreateSusuFund(fundDetailsParams2)
    //   ).to.be.revertedWith("Vesting days started!You can't create fund");
    // });
  });

  describe("Parent will create susu funds in without attaching metada But donator will attached with metadata", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      await susumiNft.mint(await owner.getAddress(), 1, 1);

      console.log(
        "nft balances",
        await susumiNft.balanceOf(await owner.getAddress(), 1)
      );

      await susumiNft.setApprovalForAll(
        await proxy1Facotry2.getAddress(),
        true
      );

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
      const fundDetails = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId: 1,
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
      expect(await susu2.totalDistributer()).to.be.eq("0");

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
    it("Let write test caases donator attached nfts ", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());
      console.log("inital stake", await susu2.initialStake());

      //Now third donator will donate in fund
      await susu2.connect(user3).donate(await susu2.lastSlotValue());

      const fundId = await susu2.fundId();
      console.log("fundId -----------", fundId);
      // console.log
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
        convertWithDecimal(4000000, 10 ** 15)
      );
      console.log(
        "donation amount",
        (await susu2.isDonator(user1.getAddress())).donationAmount
      );
      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -1 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // ********* Now first doantor will create susu fund at attache nfts ways ******************* //

      const fundDetails1 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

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
      expect(extraSusuTokenToStakeFromWallets).to.equal(
        convertWithDecimal(8000000, 10 ** 15)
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

      //If user does'nt have nfts and try to to create ssu funds with metadara then its revertted
      await expect(
        proxy1Facotry2.connect(user1).donatorCreateSusuFund(fundDetailsParams1)
      ).to.be.revertedWith("User does't have Nfts");
      await susumiNft.mint(await user1.getAddress(), 1, 1);
      let user1Balances = susumiNft.balanceOf(await user1.getAddress(), 1);

      await susumiNft
        .connect(user1)
        .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

      //User1 will create susu fund using the parant(owner) funds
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

      expect(await susu3.platformFeePercentage()).to.be.eq(830);
      expect((await susu3.fundValue()).toString()).to.be.eql(
        convertWithDecimal(12, 10 ** 6)
      );
      expect(await susu3.referencePrice()).to.be.eq(100000);
      expect(await susu3.nftMetadata()).to.be.eq("ipfs://QmSampleImageHash");
      expect(await susu3.totalDistributer()).to.be.eq(1);
      expect(await susu3.royaltiesDistributors(0)).to.be.eq(
        await user1.getAddress()
      );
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

      //Before claim user1 nft balances
      let nftBlancesBeforeClaim = await susumiNft.balanceOf(
        await user1.getAddress(),
        1
      );
      expect(nftBlancesBeforeClaim.toString()).to.be.eql("0");
      //Now user1 will claim funds
      await susu3.connect(user1).creatorClaimUSDT(signature2);

      //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(98604, 10 ** 1));

      //Lets check  fees distribution in gass tank wallets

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

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -2 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user2 will create susufund using user1 funds *****************//

      const fundDetails2 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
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
      ] = result;

      expect(updatedSusuTokenAllocated2).to.equal(0);
      expect(totalSusuTokenStakeInFund2).to.equal(
        convertWithDecimal(12000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets2).to.equal(
        convertWithDecimal(8000000, 10 ** 15)
      );

      //   //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user2.getAddress(),
        extraSusuTokenToStakeFromWallets2
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user2)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets2
        );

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
      expect((await susu4.totalDistributer()).toString()).to.be.eql("2");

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
      expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
        convertWithDecimal(11004, 10 ** 3)
      );

      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(100007004, 10 ** 3)
      );

      await susu4.connect(user2).creatorClaimUSDT(signature3);

      //   //Now lets again check fees distribuitons

      //   //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(142428, 10 ** 1));

      //Lets check  fees distribution in gass tank wallets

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

      //Parent owner will get onlt these 11004000
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(11004, 10 ** 3));
      //User  will get 25 % royalty Before claim USDT balances of user1 -- 100007004 now
      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(10000705878, 10 ** 1)
      );

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -3 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user3 will create susufund using user2 funds *****************//

      const fundDetails3 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu4.getAddress(),
      };

      const fundDetailsParams3: any = setCreationDetails(fundDetails3);

      //Lets get totoal stake amount to create fund
      const result3 = await proxy1Facotry2
        .connect(user3)
        .getDonatorStakeAmountToCreateFund(
          fundDetails3.fundValue,
          fundDetails3.numSlots,
          1,
          fundDetails3.basicSusuFundAddress,
          await user4.getAddress()
        );

      const [
        updatedSusuTokenAllocated3,
        totalSusuTokenStakeInFund3,
        extraSusuTokenToStakeFromWallets3,
      ] = result3;

      //   //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user3.getAddress(),
        extraSusuTokenToStakeFromWallets3
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user3)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets3
        );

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
      expect((await susu5.totalDistributer()).toString()).to.be.eql("3");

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
        convertWithDecimal(199995004, 10 ** 3)
      );

      //Now user3 will claim
      await susu5.connect(user3).creatorClaimUSDT(signature4);

      //   console.log("signature1", signature1);
      //Lets check owner(P), user1(d1) usdt balances
      expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
        convertWithDecimal(11004, 10 ** 3)
      );

      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(10000705878, 10 ** 1)
      );

      //Before user2 balacnes 199995004000 but after royaltiies  -- 199,995,058,780 (54780)
      expect((await usdt.balanceOf(user2.getAddress())).toString()).to.be.eql(
        convertWithDecimal(19999505878, 10 ** 1)
      );

      //   //Now lets again check fees distribuitons

      //   //Lets check  fees distribution in operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(186252, 10 ** 1));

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

      //Parent owner will get 25 % royalty beffore 11004000
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(11004, 10 ** 3));

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -4 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user4 will create susufund using user3 funds *****************//

      const fundDetails4 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu5.getAddress(),
      };

      const fundDetailsParams4: any = setCreationDetails(fundDetails4);

      //Lets get totoal stake amount to create fund
      const result4 = await proxy1Facotry2
        .connect(user3)
        .getDonatorStakeAmountToCreateFund(
          fundDetails4.fundValue,
          fundDetails4.numSlots,
          1,
          fundDetails4.basicSusuFundAddress,
          await user3.getAddress()
        );

      const [
        updatedSusuTokenAllocated4,
        totalSusuTokenStakeInFund4,
        extraSusuTokenToStakeFromWallets4,
      ] = result4;

      //   //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user4.getAddress(),
        extraSusuTokenToStakeFromWallets3
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user4)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets3
        );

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
      expect((await susu6.totalDistributer()).toString()).to.be.eql("4");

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

      //Now user3 will claim
      await susu6.connect(user4).creatorClaimUSDT(signature5);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(2267892, 10 ** 0));

      //******************* LEVEL -4 But user will not get royalties   *********************************** */
      //**************************** User5 will create funds using user4 funds ************ */
      const fundDetails5 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu6.getAddress(),
      };

      const fundDetailsParams5: any = setCreationDetails(fundDetails5);

      //Lets get totoal stake amount to create fund
      const result5 = await proxy1Facotry2
        .connect(user3)
        .getDonatorStakeAmountToCreateFund(
          fundDetails4.fundValue,
          fundDetails4.numSlots,
          1,
          fundDetails4.basicSusuFundAddress,
          await user3.getAddress()
        );

      const [
        updatedSusuTokenAllocated5,
        totalSusuTokenStakeInFund5,
        extraSusuTokenToStakeFromWallets5,
      ] = result5;

      //   //Lets transfer susu+ token to user1

      await susumiPlusToken.transfer(
        user5.getAddress(),
        extraSusuTokenToStakeFromWallets5
      );
      //Lets approva extra susutoken from wallets of user1

      await susumiPlusToken
        .connect(user5)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets5
        );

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
      susu7 = await new BasicSusuFund__factory(user3).attach(neFund4);

      //Now third(user4) donator will donate in fund
      await usdt
        .connect(user6)
        .approve(await susu7.getAddress(), await susu7.lastSlotValue());
      expect((await susu7.totalDistributer()).toString()).to.be.eql("5");

      //User5 will donate on susu on these funds
      await susu7.connect(user6).donate(await susu6.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId6 = await susu7.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature6: any = await createSignature(
        await user5.getAddress(),
        1337,
        fundId5
      );

      //Now user3 will claim
      await susu7.connect(user5).creatorClaimUSDT(signature6);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(2760912, 10 ** 0));
    });

    it("If donator create fund with attached nfts and funds has been expired then after termination user will get nfts", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());
      await susu2.connect(user2).donate(await susu2.slotValue());
      console.log("inital stake", await susu2.initialStake());

      //Now third donator will donate in fund
      await susu2.connect(user3).donate(await susu2.lastSlotValue());

      const fundId = await susu2.fundId();
      console.log("fundId -----------", fundId);
      // console.log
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
        convertWithDecimal(4000000, 10 ** 15)
      );
      console.log(
        "donation amount",
        (await susu2.isDonator(user1.getAddress())).donationAmount
      );
      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -1 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // ********* Now first doantor will create susu fund at attache nfts ways ******************* //

      const fundDetails1 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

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
      expect(extraSusuTokenToStakeFromWallets).to.equal(
        convertWithDecimal(8000000, 10 ** 15)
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

      //If user does'nt have nfts and try to to create ssu funds with metadara then its revertted
      await expect(
        proxy1Facotry2.connect(user1).donatorCreateSusuFund(fundDetailsParams1)
      ).to.be.revertedWith("User does't have Nfts");
      await susumiNft.mint(await user1.getAddress(), 1, 1);
      let user1Balances = susumiNft.balanceOf(await user1.getAddress(), 1);

      await susumiNft
        .connect(user1)
        .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

      //User1 will create susu fund using the parant(owner) funds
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

      expect(await susu3.platformFeePercentage()).to.be.eq(830);
      expect((await susu3.fundValue()).toString()).to.be.eql(
        convertWithDecimal(12, 10 ** 6)
      );
      expect(await susu3.referencePrice()).to.be.eq(100000);
      expect(await susu3.nftMetadata()).to.be.eq("ipfs://QmSampleImageHash");
      expect(await susu3.totalDistributer()).to.be.eq(1);
      expect(await susu3.royaltiesDistributors(0)).to.be.eq(
        await user1.getAddress()
      );

      //Before termination user1  nfts balances
      let usernftBalncesBefore = await susumiNft.balanceOf(
        await user1.getAddress(),
        1
      );
      expect(usernftBalncesBefore).to.be.eq("0");
      //Now lets expire funds
      await mineBlocks(ethers.provider, 1000);
      await susu3.connect(user1).terminateFund();

      //After termination user1 nfts balacnes
      let usernftBalncesAfter = await susumiNft.balanceOf(
        await user1.getAddress(),
        1
      );
      expect(usernftBalncesAfter).to.be.eq("1");
    });
  });

  //   describe("Lets write test--2 cases of donator to create susu fund", async () => {
  //     beforeEach(async () => {
  //       await centralRegistry
  //         .connect(owner)
  //         .registerFactoryContract(1, await proxy1Facotry2.getAddress());

  //       const newParams = {
  //         signer: user1.getAddress(),
  //         minFundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("20", 6),
  //         maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
  //         minSlots: 3,
  //         maxSlots: 12,
  //         tenor: 600, // 1 minutes
  //         vestingDays: 3600, // 30 days
  //         susuValueMultiplier: 1,
  //         platformFeePercentage: 830, // 5%
  //         isNftRequired: true,
  //         isEnable: true,
  //       };

  //       const fundDetails = {
  //         fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
  //         numSlots: 3,
  //         nftId: 0,
  //         nftMetadata: "",
  //         uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
  //         basicSusuFundAddress: await basicSusuFund.getAddress(),
  //       };
  //       // Approve SUSU+ tokens for the fund creation
  //       const initialStake = await proxy1Facotry2.getStakeAmountToCreateFund(
  //         fundDetails.fundValue,
  //         fundDetails.numSlots,
  //         newParams.susuValueMultiplier
  //       );

  //       //Lets update newParams
  //       // await basicSusuFundFactory2.setKeyFundParmas(newParams);
  //       await proxy1Facotry2.setKeyFundParmas(newParams);
  //       expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
  //         true
  //       );
  //       //Lets transfer ownership and and try to set key funds params
  //       await proxy1Facotry2.transferOwnership(await user1.getAddress());
  //       expect(await proxy1Facotry2.isOwner(await user1.getAddress())).to.be.eql(
  //         true
  //       );

  //       //Again owner try to update then its reverted
  //       await expect(proxy1Facotry2.setKeyFundParmas(newParams)).to.be.reverted;

  //       //Lets set values of keyFunds params
  //       await proxy1Facotry2.connect(user1).setKeyFundParmas(newParams);

  //       await susumiPlusToken.approve(
  //         await proxy1Facotry2.getAddress(),
  //         initialStake
  //       );

  //       const fundDetailsParams: any = setCreationDetails(fundDetails);

  //       // Create the fund
  //       let tx = await proxy1Facotry2.createSusuFund(fundDetailsParams);

  //       let receipt: any = await tx.wait();

  //       // console.log("receipt :>> ", receipt.logs);

  //       // console.log("Reciepent event ", receipt);
  //       let transaction = receipt.logs?.filter((x: any) => {
  //         // console.log("x :>> ", x.eventName);
  //         return x.eventName === "FundCreated";
  //       });

  //       // console.log("transaction:::: :>> ", transaction);
  //       let event = transaction[0].args;

  //       let neFund = event[0];
  //       susu2 = await new BasicSusuFund__factory(owner).attach(neFund);
  //       // lest user1 approve usdt to basisc susu fund
  //       await usdt
  //         .connect(user1)
  //         .approve(
  //           await susu2.getAddress(),
  //           convertWithDecimal(100000000, 10 ** 6)
  //         );
  //       // lest user2 approve usdt to basisc susu fund
  //       await usdt
  //         .connect(user2)
  //         .approve(
  //           await susu2.getAddress(),
  //           convertWithDecimal(100000000, 10 ** 6)
  //         );

  //       await usdt
  //         .connect(user3)
  //         .approve(
  //           await susu2.getAddress(),
  //           convertWithDecimal(100000000, 10 ** 6)
  //         );

  //       await usdt
  //         .connect(user4)
  //         .approve(
  //           await susu2.getAddress(),
  //           convertWithDecimal(100000000, 10 ** 6)
  //         );
  //     });

  //     it("Lets donator will donate and donator will create susu fund-3", async () => {
  //       await susu2.connect(user1).donate(await susu2.slotValue());
  //       await susu2.connect(user2).donate(await susu2.slotValue());

  //       const fundDetails1 = {
  //         fundValue: convertWithDecimal(18, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
  //         numSlots: 3,
  //         nftId: 0,
  //         nftMetadata: "",
  //         uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
  //         basicSusuFundAddress: await susu2.getAddress(),
  //       };

  //       const fundDetailsParams1: any = setCreationDetails(fundDetails1);

  //       //Now third donator will donate in fund
  //       await susu2.connect(user3).donate(await susu2.lastSlotValue());

  //       //Before fund creation check user1 allocation in susu ufnd
  //       let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
  //         .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
  //       expect(user1SusuTokenAllocated).to.be.eq(
  //         convertWithDecimal(5000, 10 ** 18)
  //       );
  //       // ********* Now first doantor will create susu fund at partial ways ******************* //

  //       //Lets get totoal stake amount to create fund
  //       const result = await proxy1Facotry2
  //         .connect(user2)
  //         .getDonatorStakeAmountToCreateFund(
  //           fundDetails1.fundValue,
  //           fundDetails1.numSlots,
  //           1,
  //           fundDetails1.basicSusuFundAddress,
  //           await user2.getAddress()
  //         );

  //       const [
  //         updatedSusuTokenAllocated,
  //         totalSusuTokenStakeInFund,
  //         extraSusuTokenToStakeFromWallets,
  //       ] = result;
  //       console.log(
  //         "updatedSusuTokenAllocated1,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
  //         updatedSusuTokenAllocated,
  //         totalSusuTokenStakeInFund,
  //         extraSusuTokenToStakeFromWallets
  //       );
  //       expect(updatedSusuTokenAllocated).to.equal(0);
  //       expect(totalSusuTokenStakeInFund).to.equal(
  //         convertWithDecimal(6000, 10 ** 18)
  //       );
  //       expect(extraSusuTokenToStakeFromWallets).to.equal(
  //         convertWithDecimal(1000, 10 ** 18)
  //       );

  //       //Lets transfer susu+ token to user1

  //       await susumiPlusToken.transfer(
  //         user1.getAddress(),
  //         extraSusuTokenToStakeFromWallets
  //       );
  //       //Lets approva extra susutoken from wallets of user1

  //       await susumiPlusToken
  //         .connect(user1)
  //         .approve(
  //           await proxy1Facotry2.getAddress(),
  //           extraSusuTokenToStakeFromWallets
  //         );

  //       let tx1 = await proxy1Facotry2
  //         .connect(user1)
  //         .donatorCreateSusuFund(fundDetailsParams1);

  //       //After fund creation check user1 allocation in susu ufnd
  //       let user1SusuTokenAllocatedAfter = (
  //         await susu2.isDonator(user1.getAddress())
  //       ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
  //       expect(user1SusuTokenAllocatedAfter).to.be.eq(
  //         convertWithDecimal(0, 10 ** 18)
  //       );
  //       //Lets check all details of created funds

  //       let receipt1: any = await tx1.wait();

  //       // console.log("receipt :>> ", receipt.logs);

  //       // console.log("Reciepent event ", receipt);
  //       let transaction1 = receipt1.logs?.filter((x: any) => {
  //         // console.log("x :>> ", x.eventName);
  //         return x.eventName === "FundCreated";
  //       });

  //       // console.log("transaction:::: :>> ", transaction);
  //       let event1 = transaction1[0].args;

  //       let neFund = event1[0];
  //       susu3 = await new BasicSusuFund__factory(user1).attach(neFund);
  //       //Lets get all details of user1 which create susu fund

  //       expect(await susu3.fundCreator()).to.be.equal(await user1.getAddress());
  //       // expect(await susu3.platformFeesReceiver()).to.be.eq(
  //       //   "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
  //       // );
  //       expect(await susu3.platformFeePercentage()).to.be.eq(830);
  //       expect((await susu3.fundValue()).toString()).to.be.eql(
  //         convertWithDecimal(18, 10 ** 6)
  //       );
  //       expect(await susu3.referencePrice()).to.be.eq(100000);
  //     });

  //     it("Burn functionality ::::Lets all donator will create susu fund admin will burn token", async () => {
  //       await susu2.connect(user1).donate(await susu2.slotValue());
  //       await susu2.connect(user2).donate(await susu2.slotValue());

  //       const fundDetails1 = {
  //         fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
  //         numSlots: 3,
  //         nftId: 0,
  //         nftMetadata: "",
  //         uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
  //         basicSusuFundAddress: await susu2.getAddress(),
  //       };

  //       const fundDetailsParams1: any = setCreationDetails(fundDetails1);

  //       //Now third donator will donate in fund
  //       await susu2.connect(user3).donate(await susu2.lastSlotValue());

  //       //Before fund creation check user1 allocation in susu ufnd
  //       let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
  //         .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
  //       expect(user1SusuTokenAllocated).to.be.eq(
  //         convertWithDecimal(5000, 10 ** 18)
  //       );
  //       // ********* Now first doantor will create susu fund at partial ways ******************* //

  //       //Lets get totoal stake amount to create fund
  //       const result = await proxy1Facotry2
  //         .connect(user2)
  //         .getDonatorStakeAmountToCreateFund(
  //           fundDetails1.fundValue,
  //           fundDetails1.numSlots,
  //           1,
  //           fundDetails1.basicSusuFundAddress,
  //           await user2.getAddress()
  //         );

  //       const [
  //         updatedSusuTokenAllocated,
  //         totalSusuTokenStakeInFund,
  //         extraSusuTokenToStakeFromWallets,
  //       ] = result;
  //       console.log(
  //         "updatedSusuTokenAllocated1,totalSusuTokenStakeInFund,extraSusuTokenToStakeFromWallets",
  //         updatedSusuTokenAllocated,
  //         totalSusuTokenStakeInFund,
  //         extraSusuTokenToStakeFromWallets
  //       );
  //       expect(updatedSusuTokenAllocated).to.equal(0);
  //       expect(totalSusuTokenStakeInFund).to.equal(
  //         convertWithDecimal(5000, 10 ** 18)
  //       );
  //       expect(extraSusuTokenToStakeFromWallets).to.equal(0);

  //       let tx1 = await proxy1Facotry2
  //         .connect(user1)
  //         .donatorCreateSusuFund(fundDetailsParams1);

  //       expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(1);

  //       let tx2 = await proxy1Facotry2
  //         .connect(user2)
  //         .donatorCreateSusuFund(fundDetailsParams1);

  //       expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(2);

  //       // //If single user is persent then its reverted
  //       // await expect(
  //       //   proxy1Facotry2
  //       //     .connect(owner)
  //       //     .BurnFundRewardsToken(await susu2.getAddress())
  //       // ).to.be.revertedWith(
  //       //   "Error: Tokens cannot be burned during the fund's vesting period."
  //       // );

  //       let tx3 = await proxy1Facotry2
  //         .connect(user3)
  //         .donatorCreateSusuFund(fundDetailsParams1);

  //       expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(3);

  //       //Lets check susu2 balances

  //       expect(
  //         await susumiPlusToken.balanceOf(await susu2.getAddress())
  //       ).to.be.equal(await susu2.initialStake());

  //       //Lets transfer ownership and and try to set key funds params
  //       await proxy1Facotry2
  //         .connect(user1)
  //         .transferOwnership(await owner.getAddress());
  //       expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
  //         true
  //       );
  //       expect(await proxy1Facotry2.isOwner(await owner.getAddress())).to.be.eql(
  //         true
  //       );
  //       //Lets burn rewards token because all donator create complete funds
  //       await proxy1Facotry2.isOwner(await owner.getAddress());
  //       console.log(
  //         "Owner address",
  //         await proxy1Facotry2.isOwner(await owner.getAddress())
  //       );
  //       // //Update signer address
  //       // await proxy1Facotry2.connect(owner).setSigner(await user1.getAddress());
  //       //If vesting periods is not over then its reverted
  //       await expect(
  //         proxy1Facotry2
  //           .connect(owner)
  //           .BurnFundRewardsToken(await susu2.getAddress())
  //       ).to.be.revertedWith(
  //         "Error: Tokens cannot be burned during the fund's vesting period."
  //       );

  //       //Lets increased time so that vesting periods is over so that admin can burn susu token
  //       await mineBlocks(ethers.provider, 20000);

  //       await proxy1Facotry2
  //         .connect(owner)
  //         .BurnFundRewardsToken(await susu2.getAddress());

  //       // susu2 contract balances and inital stake must be zero

  //       expect(await susu2.initialStake()).to.be.eq(0);
  //       expect(
  //         await susumiPlusToken.balanceOf(await susu2.getAddress())
  //       ).to.be.eq(0);

  //       //Check donor complete fund creation count

  //       // expect(
  //       //   await proxy1Facotry2.donorCompleteFundCreationCount(
  //       //     await susu2.getAddress()
  //       //   ).to.be.equal(3)
  //       // );

  //       expect(
  //         await proxy1Facotry2.donorCompleteFundCreationCountInFund(
  //           await susu2.getAddress()
  //         )
  //       ).to.be.equal(3);
  //     });

  //     it("Lets check fund termination functionality that if funds has been expired that ", async () => {
  //       await susu2.connect(user1).donate(await susu2.slotValue());
  //       await susu2.connect(user2).donate(await susu2.slotValue());

  //       const fundDetails1 = {
  //         fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
  //         numSlots: 3,
  //         nftId: 0,
  //         nftMetadata: "",
  //         uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
  //         basicSusuFundAddress: await susu2.getAddress(),
  //       };

  //       const fundDetailsParams1: any = setCreationDetails(fundDetails1);

  //       //Now third donator will donate in fund
  //       await susu2.connect(user3).donate(await susu2.lastSlotValue());

  //       //Lets update vesting periods and expiration time so that all token will be transfer on theire previous fund
  //       const newParams = {
  //         signer: user1.getAddress(),
  //         minFundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("20", 6),
  //         maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
  //         minSlots: 3,
  //         maxSlots: 12,
  //         tenor: 60, // 1 minutes
  //         vestingDays: 60, // 30 days
  //         susuValueMultiplier: 1,
  //         platformFeePercentage: 830, // 5%
  //         isNftRequired: true,
  //         isEnable: true,
  //       };

  //       await proxy1Facotry2.connect(user1).setKeyFundParmas(newParams);

  //       //Before fund creation check user1 allocation in susu ufnd
  //       let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
  //         .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
  //       expect(user1SusuTokenAllocated).to.be.eq(
  //         convertWithDecimal(5000, 10 ** 18)
  //       );
  //       // ********* Now first doantor will create susu fund at partial ways ******************* //

  //       //Lets get totoal stake amount to create fund
  //       const result = await proxy1Facotry2
  //         .connect(user2)
  //         .getDonatorStakeAmountToCreateFund(
  //           fundDetails1.fundValue,
  //           fundDetails1.numSlots,
  //           1,
  //           fundDetails1.basicSusuFundAddress,
  //           await user2.getAddress()
  //         );

  //       const [
  //         updatedSusuTokenAllocated,
  //         totalSusuTokenStakeInFund,
  //         extraSusuTokenToStakeFromWallets,
  //       ] = result;
  //       expect(updatedSusuTokenAllocated).to.equal(0);
  //       expect(totalSusuTokenStakeInFund).to.equal(
  //         convertWithDecimal(5000, 10 ** 18)
  //       );
  //       expect(extraSusuTokenToStakeFromWallets).to.equal(0);

  //       let tx1 = await proxy1Facotry2
  //         .connect(user1)
  //         .donatorCreateSusuFund(fundDetailsParams1);

  //       let receipt1: any = await tx1.wait();

  //       // console.log("receipt :>> ", receipt.logs);

  //       // console.log("Reciepent event ", receipt);
  //       let transaction1 = receipt1.logs?.filter((x: any) => {
  //         // console.log("x :>> ", x.eventName);
  //         return x.eventName === "FundCreated";
  //       });

  //       // console.log("transaction:::: :>> ", transaction);
  //       let event1 = transaction1[0].args;

  //       let neFund = event1[0];
  //       susu3 = await new BasicSusuFund__factory(user1).attach(neFund);
  //       //Lets get all details of user1 which cr

  //       expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(1);

  //       let tx2 = await proxy1Facotry2
  //         .connect(user2)
  //         .donatorCreateSusuFund(fundDetailsParams1);

  //       expect(await susu2.donorCompleteFundCreationCount()).to.be.equal(2);

  //       //Lets increase time so that fund donator which create fund can terminate fund

  //       // await mineBlocks(ethers.provider, 60);
  //       /// fund is active you can not terminated fund before fund expiration its reverted
  //       await expect(susu3.connect(user1).terminateFund()).to.be.revertedWith(
  //         "Fund is active !You can't terminate fund."
  //       );

  //       await mineBlocks(ethers.provider, 60);
  //       console.log(
  //         "csusu2 contract balances before termination",
  //         await susumiPlusToken.balanceOf(await susu2.getAddress())
  //       );
  //       await susu3.connect(user1).terminateFund();
  //       console.log(
  //         "csusu2 contract balances After termination",
  //         await susumiPlusToken.balanceOf(await susu2.getAddress())
  //       );

  //       //Now lets check again balances user1 balances
  //       console.log("User1 address", await user1.getAddress());
  //       let user1SusuTokenAllocatedAfterTermination = (
  //         await susu2.isDonator(user1.getAddress())
  //       ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
  //       console.log("susu2 address", await susu2.getAddress());
  //       console.log(
  //         "user1SusuTokenAllocatedAfterTermination",
  //         user1SusuTokenAllocatedAfterTermination
  //       );
  //       expect(user1SusuTokenAllocatedAfterTermination).to.be.eq(
  //         convertWithDecimal(5000, 10 ** 18)
  //       );
  //     });
  //   });
});
