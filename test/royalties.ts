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

describe("Lets write test cases of create susufund-------->", async () => {
  describe("Lets create simple funds for QA testing", async () => {
    it("Lets write test cases of create funds", async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      await susumiNft.mint(await owner.getAddress(), 1, 1);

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
      //For fixing fund values and slot you have to do fund values 4 and slots 1
      const fundDetails = {
        fundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata:
          "https://plum-ready-anteater-147.mypinata.cloud/ipfs/bafybeicerw4kbj3wzzdfjweg4iy5cvbmyltwbg7skitxkqofxhsaz5jkkq/1.json",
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
    });
  });
  describe("Lets write test cases of donator to create susu fund using parent nfts funds", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      await susumiNft.mint(await owner.getAddress(), 1, 1);

      console.log(
        "nft balances before fund creation",
        await susumiNft.balanceOf(await owner.getAddress(), 1)
      );
      // expect((await susumiNft.balanceOf(await owner.getAddress(), 1))).to.be.eql(
      //   1
      // );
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
      //For fixing fund values and slot you have to do fund values 4 and slots 1
      const fundDetails = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: "0x67e3e727e2ca61fe590c6e20", //ethers.utils.formatBytes32String("unique-id-123"),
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
      expect(await susu2.nftMetadata()).to.be.eq("ipfs://QmSampleImageHash");

      console.log(
        "nft balances after fund creation",
        await susumiNft.balanceOf(await owner.getAddress(), 1)
      );

      console.log(
        "susu2 fund nfts",
        await susumiNft.balanceOf(await susu2.getAddress(), 1)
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
    it.only("Lets donator will donate and donator will create susu fund-2", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());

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
        convertWithDecimal(12000000, 10 ** 15)
      );

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -2 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // ********* Now first doantor will create susu fund  ******************* //

      const fundDetails1 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-2"), //ethers.utils.formatBytes32String("unique-id-123"),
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
      expect(extraSusuTokenToStakeFromWallets).to.equal(0);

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
      ] = result;

      expect(updatedSusuTokenAllocated2).to.equal(0);
      expect(totalSusuTokenStakeInFund2).to.equal(
        convertWithDecimal(12000, 10 ** 18)
      );
      expect(extraSusuTokenToStakeFromWallets2).to.equal(0);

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
      expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
        convertWithDecimal(1105878, 10 ** 1)
      );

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

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -4 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user3 will create susufund using user2 funds *****************//

      const fundDetails3 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: ethers.encodeBytes32String("unique-id-4"), //ethers.utils.formatBytes32String("unique-id-123"),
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

      // //Lets check  fees distribution in gass tank wallets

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
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-5"), //ethers.utils.formatBytes32String("unique-id-123"),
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

      //Now user3 will claim
      await susu6.connect(user4).creatorClaimUSDT(signature5);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(241032, 10 ** 1));
    });

    // it.only("Lets check at the after level 3 user can able to create funds with attached nfts", async () => {
    //   console.log("fundValueInUsd ", await susu2.fundValueInUsd());
    //   await susu2.connect(user1).donate(await susu2.slotValue());
    //   // await susu2.connect(user2).donate(await susu2.slotValue());
    //   // console.log("inital stake", await susu2.initialStake());

    //   // //Now third donator will donate in fund
    //   // await susu2.connect(user3).donate(await susu2.lastSlotValue());

    //   const fundId = await susu2.fundId();
    //   console.log("fundId -----------", fundId);
    //   // console.log
    //   let signature1: any = await createSignature(
    //     await owner.getAddress(),
    //     1337,
    //     fundId
    //   );
    //   console.log("signature1", signature1);
    //   //Before claim owner rank 1 nft balances
    //   expect(
    //     (await susumiNft.balanceOf(await owner.getAddress(), 1)).toString()
    //   ).to.be.eql("0");
    //   await susu2.connect(owner).creatorClaimUSDT(signature1);
    //   //After claim  owner rank 1 nft balances
    //   expect(
    //     (await susumiNft.balanceOf(await owner.getAddress(), 1)).toString()
    //   ).to.be.eql("1");

    //   //Lets check  fees distribution in operation wallets

    //   expect(
    //     (
    //       await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
    //     ).toString()
    //   ).to.be.eql(convertWithDecimal(49302, 10 ** 1));

    //   //Lets check  fees distribution in gass tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(498, 10 ** 1));

    //   //Lets check  fees distribution in reserveWallet tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(996, 10 ** 2));

    //   //Lets check  fees distribution in investor tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
    //   ).to.be.eql(convertWithDecimal(3984, 10 ** 2));

    //   //Before fund creation check user1 allocation in susu ufnd
    //   let user1SusuTokenAllocated = (await susu2.isDonator(user1.getAddress()))
    //     .susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user1SusuTokenAllocated).to.be.eq(
    //     convertWithDecimal(12000000, 10 ** 15)
    //   );
    //   console.log(
    //     "donation amount",
    //     (await susu2.isDonator(user1.getAddress())).donationAmount
    //   );
    //   //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -2 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
    //   // ********* Now first doantor will create susu fund at partial ways ******************* //

    //   const fundDetails1 = {
    //     fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 1,
    //     nftId: 0,
    //     nftMetadata: "ipfs://QmSampleImageHash",
    //     uniqueId: ethers.encodeBytes32String("unique-id-1"), //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu2.getAddress(),
    //   };

    //   const fundDetailsParams1: any = setCreationDetails(fundDetails1);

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

    //   expect(updatedSusuTokenAllocated).to.equal(0);
    //   expect(totalSusuTokenStakeInFund).to.equal(
    //     convertWithDecimal(12000, 10 ** 18)
    //   );
    //   expect(extraSusuTokenToStakeFromWallets).to.equal(0);

    //   //Lets transfer susu+ token to user1

    //   //User1 will create susu fund using the parant(owner) funds
    //   let tx1 = await proxy1Facotry2
    //     .connect(user1)
    //     .donatorCreateSusuFund(fundDetailsParams1);

    //   //After fund creation check user1 allocation in susu ufnd
    //   let user1SusuTokenAllocatedAfter = (
    //     await susu2.isDonator(user1.getAddress())
    //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user1SusuTokenAllocatedAfter).to.be.eq(
    //     convertWithDecimal(0, 10 ** 18)
    //   );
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

    //   expect(await susu3.platformFeePercentage()).to.be.eq(830);
    //   expect((await susu3.fundValue()).toString()).to.be.eql(
    //     convertWithDecimal(12, 10 ** 6)
    //   );
    //   expect(await susu3.referencePrice()).to.be.eq(100000);
    //   expect(await susu3.nftMetadata()).to.be.eq("ipfs://QmSampleImageHash");
    //   expect(await susu3.totalDistributer()).to.be.eq(2);
    //   expect(await susu3.royaltiesDistributors(0)).to.be.eq(
    //     await owner.getAddress()
    //   );
    //   expect(await susu3.royaltiesDistributors(1)).to.be.eq(
    //     await user1.getAddress()
    //   );

    //   //Lets give  user2 approval to susu3 fund to donate on funds
    //   await usdt
    //     .connect(user2)
    //     .approve(await susu3.getAddress(), await susu3.slotValue());

    //   await susu3.connect(user2).donate(await susu3.slotValue());

    //   const fundId1 = await susu3.fundId();
    //   let signature2: any = await createSignature(
    //     await user1.getAddress(),
    //     1337,
    //     fundId1
    //   );
    //   // before claim parent total used
    //   expect(
    //     (await usdt.balanceOf(await owner.getAddress())).toString()
    //   ).to.be.eql(convertWithDecimal(11004, 10 ** 3));
    //   //Now user1 will claim funds
    //   await susu3.connect(user1).creatorClaimUSDT(signature2);

    //   //Now lets again check fees distribuitons

    //   //Lets check  fees distribution in operation wallets

    //   expect(
    //     (
    //       await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
    //     ).toString()
    //   ).to.be.eql(convertWithDecimal(93126, 10 ** 1));

    //   //Lets check  fees distribution in gass tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(996, 10 ** 1));

    //   //Lets check  fees distribution in reserveWallet tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(1992, 10 ** 2));

    //   //Lets check  fees distribution in investor tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
    //   ).to.be.eql(convertWithDecimal(7968, 10 ** 2));

    //   //Parent owner will get 25 % royalty beffore 11004000
    //   expect(
    //     (await usdt.balanceOf(await owner.getAddress())).toString()
    //   ).to.be.eql(convertWithDecimal(1105878, 10 ** 1));

    //   //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -3 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
    //   // //******************  Now user2 will create susufund using user1 funds *****************//

    //   const fundDetails2 = {
    //     fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 1,
    //     nftId: 0,
    //     nftMetadata: "ipfs://QmSampleImageHash",
    //     uniqueId: ethers.encodeBytes32String("unique-id-2"), //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu3.getAddress(),
    //   };

    //   const fundDetailsParams2: any = setCreationDetails(fundDetails2);

    //   //Lets get totoal stake amount to create fund
    //   const result2 = await proxy1Facotry2
    //     .connect(user2)
    //     .getDonatorStakeAmountToCreateFund(
    //       fundDetails2.fundValue,
    //       fundDetails2.numSlots,
    //       1,
    //       fundDetails2.basicSusuFundAddress,
    //       await user2.getAddress()
    //     );

    //   const [
    //     updatedSusuTokenAllocated2,
    //     totalSusuTokenStakeInFund2,
    //     extraSusuTokenToStakeFromWallets2,
    //   ] = result;

    //   expect(updatedSusuTokenAllocated2).to.equal(0);
    //   expect(totalSusuTokenStakeInFund2).to.equal(
    //     convertWithDecimal(12000, 10 ** 18)
    //   );
    //   expect(extraSusuTokenToStakeFromWallets2).to.equal(0);

    //   //   //Lets transfer susu+ token to user1

    //   //User1 will create susu fund using the parant(owner) funds
    //   let tx2 = await proxy1Facotry2
    //     .connect(user2)
    //     .donatorCreateSusuFund(fundDetailsParams2);

    //   //After fund creation check user1 allocation in susu ufnd
    //   let user2SusuTokenAllocatedAfter = (
    //     await susu3.isDonator(user1.getAddress())
    //   ).susuTokenAllocated; // expect(user1SusuTokenAllocated).to.be.;
    //   expect(user2SusuTokenAllocatedAfter).to.be.eq(
    //     convertWithDecimal(0, 10 ** 18)
    //   );
    //   ///  Lets check all details of created funds

    //   let receipt2: any = await tx2.wait();

    //   // console.log("Reciepent event ", receipt);
    //   let transaction2 = receipt2.logs?.filter((x: any) => {
    //     // console.log("x :>> ", x.eventName);
    //     return x.eventName === "FundCreated";
    //   });

    //   // console.log("transaction:::: :>> ", transaction);
    //   let event2 = transaction2[0].args;

    //   let neFund1 = event2[0];
    //   susu4 = await new BasicSusuFund__factory(user2).attach(neFund1);

    //   await usdt
    //     .connect(user3)
    //     .approve(await susu4.getAddress(), await susu4.lastSlotValue());
    //   expect((await susu4.totalDistributer()).toString()).to.be.eql("3");

    //   //Now third(user3) donator will donate in fund
    //   await susu4.connect(user3).donate(await susu4.lastSlotValue());

    //   const fundId3 = await susu4.fundId();
    //   console.log("fundId -----------", fundId);
    //   // console.log
    //   let signature3: any = await createSignature(
    //     await user2.getAddress(),
    //     1337,
    //     fundId3
    //   );
    //   //   console.log("signature1", signature1);
    //   //Lets check owner(P), user1(d1) usdt balances
    //   expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
    //     convertWithDecimal(1105878, 10 ** 1)
    //   );

    //   expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
    //     convertWithDecimal(99999004, 10 ** 3)
    //   );

    //   await susu4.connect(user2).creatorClaimUSDT(signature3);

    //   //   //Now lets again check fees distribuitons

    //   //   //Lets check  fees distribution in operation wallets

    //   expect(
    //     (
    //       await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
    //     ).toString()
    //   ).to.be.eql(convertWithDecimal(13695, 10 ** 2));

    //   //Lets check  fees distribution in gass tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(1494, 10 ** 1));

    //   //Lets check  fees distribution in reserveWallet tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(2988, 10 ** 2));

    //   //Lets check  fees distribution in investor tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
    //   ).to.be.eql(convertWithDecimal(11952, 10 ** 2));

    //   //Parent owner will get 25 % royalty beffore 11004000
    //   expect(
    //     (await usdt.balanceOf(await owner.getAddress())).toString()
    //   ).to.be.eql(convertWithDecimal(1105878, 10 ** 1));
    //   //Parent owner will get 25 % royalty Before claim USDT balances of user1 -- 100007004 now
    //   expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
    //     convertWithDecimal(9999905878, 10 ** 1)
    //   );

    //   //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -4 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
    //   // //******************  Now user3 will create susufund using user2 funds *****************//

    //   const fundDetails3 = {
    //     fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 1,
    //     nftId: 0,
    //     nftMetadata: "ipfs://QmSampleImageHash",
    //     uniqueId: ethers.encodeBytes32String("unique-id-3"), //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu4.getAddress(),
    //   };

    //   const fundDetailsParams3: any = setCreationDetails(fundDetails3);

    //   //Lets get totoal stake amount to create fund
    //   const result3 = await proxy1Facotry2
    //     .connect(user3)
    //     .getDonatorStakeAmountToCreateFund(
    //       fundDetails3.fundValue,
    //       fundDetails3.numSlots,
    //       1,
    //       fundDetails3.basicSusuFundAddress,
    //       await user4.getAddress()
    //     );

    //   const [
    //     updatedSusuTokenAllocated3,
    //     totalSusuTokenStakeInFund3,
    //     extraSusuTokenToStakeFromWallets3,
    //   ] = result3;

    //   //   //Lets transfer susu+ token to user1

    //   //User1 will create susu fund using the parant(owner) funds
    //   let tx3 = await proxy1Facotry2
    //     .connect(user3)
    //     .donatorCreateSusuFund(fundDetailsParams3);

    //   ///  Lets check all details of created funds

    //   let receipt3: any = await tx3.wait();

    //   // console.log("Reciepent event ", receipt);
    //   let transaction3 = receipt3.logs?.filter((x: any) => {
    //     // console.log("x :>> ", x.eventName);
    //     return x.eventName === "FundCreated";
    //   });

    //   // console.log("transaction:::: :>> ", transaction);
    //   let event3 = transaction3[0].args;

    //   let neFund2 = event3[0];
    //   susu5 = await new BasicSusuFund__factory(user3).attach(neFund2);

    //   //Now third(user4) donator will donate in fund
    //   await usdt
    //     .connect(user4)
    //     .approve(await susu5.getAddress(), await susu5.lastSlotValue());
    //   expect((await susu5.totalDistributer()).toString()).to.be.eql("4");

    //   await susu5.connect(user4).donate(await susu5.lastSlotValue());

    //   const fundId4 = await susu5.fundId();
    //   console.log("fundId -----------", fundId);
    //   // console.log
    //   let signature4: any = await createSignature(
    //     await user3.getAddress(),
    //     1337,
    //     fundId4
    //   );
    //   //Before claim user2 Usdt balances
    //   expect((await usdt.balanceOf(user2.getAddress())).toString()).to.be.eql(
    //     convertWithDecimal(199999004, 10 ** 3)
    //   );

    //   //Now user3 will claim
    //   await susu5.connect(user3).creatorClaimUSDT(signature4);

    //   //   console.log("signature1", signature1);
    //   //Lets check owner(P), user1(d1) usdt balances
    //   expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
    //     convertWithDecimal(1105878, 10 ** 1)
    //   );
    //   //Before user1 balcnes 100007058780 But after roylties -- 100007080692   (21912)
    //   expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
    //     convertWithDecimal(99999080692, 10 ** 0)
    //   );

    //   //Before user2 balacnes 199995004000 but after royaltiies  -- 199995069736 (65736)
    //   expect((await usdt.balanceOf(user2.getAddress())).toString()).to.be.eql(
    //     convertWithDecimal(199999069736, 10 ** 0)
    //   );

    //   //   //Now lets again check fees distribuitons

    //   //   //Lets check  fees distribution in operation wallets

    //   expect(
    //     (
    //       await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
    //     ).toString()
    //   ).to.be.eql(convertWithDecimal(1774872, 10 ** 0));

    //   //Lets check  fees distribution in gass tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.gasTankWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(1992, 10 ** 1));

    //   //Lets check  fees distribution in reserveWallet tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.reserveWallet())).toString()
    //   ).to.be.eql(convertWithDecimal(3984, 10 ** 2));

    //   //Lets check  fees distribution in investor tank wallets

    //   expect(
    //     (await usdt.balanceOf(await proxy1Facotry2.investorPanel())).toString()
    //   ).to.be.eql(convertWithDecimal(15936, 10 ** 2));

    //   //Parent owner will get 25 % royalty beffore 11004000
    //   expect(
    //     (await usdt.balanceOf(await owner.getAddress())).toString()
    //   ).to.be.eql(convertWithDecimal(1105878, 10 ** 1));

    //   //******************* LEVEL -5 But user will not get royalties   *********************************** */

    //   const fundDetails4 = {
    //     fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 1,
    //     nftId: 0,
    //     nftMetadata: "",
    //     uniqueId: ethers.encodeBytes32String("unique-id-4"), //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu5.getAddress(),
    //   };

    //   const fundDetailsParams4: any = setCreationDetails(fundDetails4);

    //   //Lets get totoal stake amount to create fund
    //   const result4 = await proxy1Facotry2
    //     .connect(user3)
    //     .getDonatorStakeAmountToCreateFund(
    //       fundDetails4.fundValue,
    //       fundDetails4.numSlots,
    //       1,
    //       fundDetails4.basicSusuFundAddress,
    //       await user3.getAddress()
    //     );

    //   const [
    //     updatedSusuTokenAllocated4,
    //     totalSusuTokenStakeInFund4,
    //     extraSusuTokenToStakeFromWallets4,
    //   ] = result4;

    //   //   //Lets transfer susu+ token to user1

    //   //User1 will create susu fund using the parant(owner) funds
    //   let tx4 = await proxy1Facotry2
    //     .connect(user4)
    //     .donatorCreateSusuFund(fundDetailsParams4);

    //   ///  Lets check all details of created funds

    //   let receipt4: any = await tx4.wait();

    //   // console.log("Reciepent event ", receipt);
    //   let transaction4 = receipt4.logs?.filter((x: any) => {
    //     // console.log("x :>> ", x.eventName);
    //     return x.eventName === "FundCreated";
    //   });

    //   // console.log("transaction:::: :>> ", transaction);
    //   let event4 = transaction4[0].args;

    //   let neFund3 = event4[0];
    //   susu6 = await new BasicSusuFund__factory(user3).attach(neFund3);

    //   //Now third(user4) donator will donate in fund
    //   await usdt
    //     .connect(user5)
    //     .approve(await susu6.getAddress(), await susu6.lastSlotValue());
    //   // expect((await susu6.totalDistributer()).toString()).to.be.eql("5");

    //   //User5 will donate on susu on these funds
    //   await susu6.connect(user5).donate(await susu6.lastSlotValue());

    //   //Now lets claim but only royalties will not distributed

    //   const fundId5 = await susu6.fundId();
    //   console.log("fundId -----------", fundId);
    //   // console.log
    //   let signature5: any = await createSignature(
    //     await user4.getAddress(),
    //     1337,
    //     fundId5
    //   );

    //   //Now user3 will claim
    //   await susu6.connect(user4).creatorClaimUSDT(signature5);

    //   //All royalties amount will  be goes on operation wallets

    //   expect(
    //     (
    //       await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
    //     ).toString()
    //   ).to.be.eql(convertWithDecimal(2267892, 10 ** 0));

    //   //***************************** LEVEL-6 User will be able create funds with attached nfts *********************************** */
    //   //Lets mint Nfts on user5 address
    //   await susumiNft.mint(await user5.getAddress(), 1, 1);

    //   //Lets approve nft to factory contract address
    //   await susumiNft
    //     .connect(user5)
    //     .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

    //   const fundDetails5 = {
    //     fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 1,
    //     nftId: 1,
    //     nftMetadata: "ipfs://QmSampleImageHash",
    //     uniqueId: ethers.encodeBytes32String("unique-id-5"), //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu6.getAddress(),
    //   };

    //   const fundDetailsParams5: any = setCreationDetails(fundDetails5);

    //   //Lets get totoal stake amount to create fund
    //   const result5 = await proxy1Facotry2
    //     .connect(user3)
    //     .getDonatorStakeAmountToCreateFund(
    //       fundDetails5.fundValue,
    //       fundDetails5.numSlots,
    //       1,
    //       fundDetails5.basicSusuFundAddress,
    //       await user5.getAddress()
    //     );

    //   const [
    //     updatedSusuTokenAllocated5,
    //     totalSusuTokenStakeInFund5,
    //     extraSusuTokenToStakeFromWallets5,
    //   ] = result5;

    //   //   //Lets transfer susu+ token to user1

    //   //User1 will create susu fund using the parant(owner) funds
    //   let tx5 = await proxy1Facotry2
    //     .connect(user5)
    //     .donatorCreateSusuFund(fundDetailsParams5);

    //   ///  Lets check all details of created funds

    //   let receipt5: any = await tx5.wait();

    //   // console.log("Reciepent event ", receipt);
    //   let transaction5 = receipt5.logs?.filter((x: any) => {
    //     // console.log("x :>> ", x.eventName);
    //     return x.eventName === "FundCreated";
    //   });

    //   // console.log("transaction:::: :>> ", transaction);
    //   let event5 = transaction5[0].args;

    //   let neFund4 = event5[0];
    //   susu7 = await new BasicSusuFund__factory(user5).attach(neFund4);

    //   expect((await susu7.totalDistributer()).toString()).to.be.eql("1");

    //   //Now third(user4) donator will donate in fund
    //   await usdt
    //     .connect(user6)
    //     .approve(await susu7.getAddress(), await susu7.lastSlotValue());
    //   // expect((await susu6.totalDistributer()).toString()).to.be.eql("5");

    //   //User5 will donate on susu on these funds
    //   await susu7.connect(user6).donate(await susu7.lastSlotValue());

    //   //Now lets claim but only royalties will not distributed

    //   const fundId6 = await susu7.fundId();
    //   console.log("fundId -----------", fundId);
    //   // console.log
    //   let signature6: any = await createSignature(
    //     await user5.getAddress(),
    //     1337,
    //     fundId6
    //   );

    //   //Now user3 will claim
    //   await susu7.connect(user5).creatorClaimUSDT(signature6);

    //   //All royalties amount will  be goes on operation wallets

    //   // expect(
    //   //   (
    //   //     await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
    //   //   ).toString()
    //   // ).to.be.eql(convertWithDecimal(2267892, 10 ** 0));
    // });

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
        (await susumiNft.nftRankLevelPercentage(1, 2)).toString()
      ).to.be.eql("2500");

      //Rank 1 nfts and levels 2 percentage;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 3)).toString()
      ).to.be.eql("0");

      //Rank 1 nfts and levels 3 percentage ;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 4)).toString()
      ).to.be.eql("0");

      //Lets update percenatage

      await susumiNft.setNftRankRoyaltyLevelPercentage(1, 4000, 1000, 2000);

      //Now check percantage

      //Rank 1 nfts and levels 1 percentage;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 2)).toString()
      ).to.be.eql("4000");

      //Rank 1 nfts and levels 2 percentage;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 3)).toString()
      ).to.be.eql("1000");

      //Rank 1 nfts and levels 3 percentage ;
      expect(
        (await susumiNft.nftRankLevelPercentage(1, 4)).toString()
      ).to.be.eql("2000");
    });

    // it.only("If parent funds create with attached nfts then children can create funds with same funds values and slots.Otherwise its reverted", async () => {
    //   await susu2.connect(user1).donate(await susu2.slotValue());

    //   const fundId = await susu2.fundId();

    //   // console.log
    //   let signature1: any = await createSignature(
    //     await owner.getAddress(),
    //     1337,
    //     fundId
    //   );

    //   //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -2 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
    //   // ********* Now first doantor will create susu fund at partial ways ******************* //

    //   const fundDetails1 = {
    //     fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //     numSlots: 3,
    //     nftId: 0,
    //     nftMetadata: "ipfs://QmSampleImageHash",
    //     uniqueId: ethers.encodeBytes32String("unique-id-3"), //ethers.utils.formatBytes32String("unique-id-123"),
    //     basicSusuFundAddress: await susu2.getAddress(),
    //   };

    //   const fundDetailsParams1: any = setCreationDetails(fundDetails1);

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

    //   //  expect(updatedSusuTokenAllocated).to.equal(0);
    //   //  expect(totalSusuTokenStakeInFund).to.equal(
    //   //    convertWithDecimal(12000, 10 ** 18)
    //   //  );
    //   //  expect(extraSusuTokenToStakeFromWallets).to.equal(0);

    //   //Lets transfer susu+ token to user1

    //   //User1 will create susu fund using the parant(owner) funds
    //   let tx1 = await expect(
    //     proxy1Facotry2.connect(user1).donatorCreateSusuFund(fundDetailsParams1)
    //   ).to.be.revertedWith(
    //     "Raised funds and slots must be equal to the parent fund."
    //   );
    // });
  });

  describe("Parent will create susu funds in without attaching nft metada But donator will create funds attached with nfts  metadata", async () => {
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
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-1"), //ethers.utils.formatBytes32String("unique-id-123"),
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

      // Lets check  fees distribution in reserveWallet tank wallets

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
      // //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -1 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // ********* Now first doantor will create susu fund at attache nfts ways ******************* //

      const fundDetails1 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: ethers.encodeBytes32String("unique-id-2"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu2.getAddress(),
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);

      //Lets get total stake amount to create fund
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
      await susumiPlusToken.transfer(
        user1.getAddress(),
        extraSusuTokenToStakeFromWallets
      );
      await susumiPlusToken
        .connect(user1)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets
        );
      //If user does'nt have nfts and try to to create ssu funds with metadara then its revertted
      await expect(
        proxy1Facotry2.connect(user1).donatorCreateSusuFund(fundDetailsParams1)
      ).to.be.revertedWith("User doesn't have NFTs");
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

      // //Lets check  fees distribution in operation wallets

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
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-3"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu3.getAddress(),
      };

      const fundDetailsParams2: any = setCreationDetails(fundDetails2);

      //Lets get total stake amount to create fund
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

      // //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -3 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // // //******************  Now user3 will create susufund using user2 funds *****************//

      const fundDetails3 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-4"), //ethers.utils.formatBytes32String("unique-id-123"),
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

      //Parent owner will get 25 % royalty beffore 11004000
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(11004, 10 ** 3));

      // //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -4 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // // //******************  Now user4 will create susufund using user3 funds *****************//

      const fundDetails4 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-5"), //ethers.utils.formatBytes32String("unique-id-123"),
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

      //Now user3 will claim
      await susu6.connect(user4).creatorClaimUSDT(signature5);

      //All royalties amount will  be goes on operation wallets
      2410320;

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(241032, 10 ** 1));

      // //******************* LEVEL -4 But user will not get royalties   *********************************** */
      // //**************************** User5 will create funds using user4 funds ************ */
      const fundDetails5 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-6"), //ethers.utils.formatBytes32String("unique-id-123"),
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

      //User5 will donate on susu on these funds
      await susu7.connect(user6).donate(await susu6.lastSlotValue());

      //Now lets claim but only royalties will not distributed

      const fundId6 = await susu7.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature6: any = await createSignature(
        await user5.getAddress(),
        1337,
        fundId6
      );

      //Now user3 will claim
      await susu7.connect(user5).creatorClaimUSDT(signature6);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(290334, 10 ** 1));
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
        uniqueId: ethers.encodeBytes32String("unique-id-1"), //ethers.utils.formatBytes32String("unique-id-123"),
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

      await susumiPlusToken.transfer(
        user1.getAddress(),
        convertWithDecimal(20000, 10 ** 18)
      );
      await susumiPlusToken
        .connect(user1)
        .approve(
          await proxy1Facotry2.getAddress(),
          extraSusuTokenToStakeFromWallets
        );

      //If user does'nt have nfts and try to to create ssu funds with metadara then its revertted
      await expect(
        proxy1Facotry2.connect(user1).donatorCreateSusuFund(fundDetailsParams1)
      ).to.be.revertedWith("User doesn't have NFTs");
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

  describe("Lets write test cases where every user1 will attached nft one by one ", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await proxy1Facotry2.getAddress());

      await susumiNft.mint(await owner.getAddress(), 1, 1);

      console.log(
        "nft balances before fund creation",
        await susumiNft.balanceOf(await owner.getAddress(), 1)
      );
      // expect((await susumiNft.balanceOf(await owner.getAddress(), 1))).to.be.eql(
      //   1
      // );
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
      //For fixing fund values and slot you have to do fund values 4 and slots 1
      const fundDetails = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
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
      expect(await susu2.nftMetadata()).to.be.eq("ipfs://QmSampleImageHash");

      console.log(
        "nft balances after fund creation",
        await susumiNft.balanceOf(await owner.getAddress(), 1)
      );

      console.log(
        "susu2 fund nfts",
        await susumiNft.balanceOf(await susu2.getAddress(), 1)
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
    it("Lets write test cases muliple user create funds with own nfts", async () => {
      await susu2.connect(user1).donate(await susu2.slotValue());

      const fundId = await susu2.fundId();

      let signature1: any = await createSignature(
        await owner.getAddress(),
        1337,
        fundId
      );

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
        convertWithDecimal(12000000, 10 ** 15)
      );

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -2 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // ********* Now first doantor will create susu fund  ******************* //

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
      ).to.be.eql(convertWithDecimal(93126, 10 ** 1));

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

      //Parent owner will get 25 % royalty beffore 11004000
      expect(
        (await usdt.balanceOf(await owner.getAddress())).toString()
      ).to.be.eql(convertWithDecimal(1105878, 10 ** 1));

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -3 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user2 will create Nftssusufund using user1 funds *****************//

      const fundDetails2 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 1,
        nftMetadata: "ipfs://QmSampleImageHash",
        uniqueId: ethers.encodeBytes32String("unique-id-3"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu3.getAddress(),
      };

      const fundDetailsParams2: any = setCreationDetails(fundDetails2);

      await susumiNft.mint(await user2.getAddress(), 1, 1);

      console.log(
        "nft balances before fund creation",
        await susumiNft.balanceOf(await user2.getAddress(), 1)
      );

      await susumiNft
        .connect(user2)
        .setApprovalForAll(await proxy1Facotry2.getAddress(), true);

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
      expect(extraSusuTokenToStakeFromWallets2).to.equal(0);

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
      expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
        convertWithDecimal(1105878, 10 ** 1)
      );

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
      ).to.be.eql(convertWithDecimal(13695, 10 ** 2));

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

      expect((await usdt.balanceOf(owner.getAddress())).toString()).to.be.eql(
        convertWithDecimal(1105878, 10 ** 1)
      );

      expect((await usdt.balanceOf(user1.getAddress())).toString()).to.be.eql(
        convertWithDecimal(9999905878, 10 ** 1)
      );

      //$$$$$$$$$$$$$$$$$$$$$$$$$$$------------------ LEVEL -4 ----------------- $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
      // //******************  Now user3 will create without nft susufund using user2 funds *****************//

      const fundDetails3 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-4"), //ethers.utils.formatBytes32String("unique-id-123"),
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
          await user3.getAddress()
        );

      const [
        updatedSusuTokenAllocated3,
        totalSusuTokenStakeInFund3,
        extraSusuTokenToStakeFromWallets3,
      ] = result3;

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
      ).to.be.eql(convertWithDecimal(180774, 10 ** 1));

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
      expect((await usdt.balanceOf(user2.getAddress())).toString()).to.be.eql(
        convertWithDecimal(19999905878, 10 ** 1)
      );

      //******************* LEVEL -5 But user4 will create fund without attached nfts using user3 funds   *********************************** */

      const fundDetails4 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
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

      const [
        updatedSusuTokenAllocated4,
        totalSusuTokenStakeInFund4,
        extraSusuTokenToStakeFromWallets4,
      ] = result4;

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

      //Now user3 will claim
      await susu6.connect(user4).creatorClaimUSDT(signature5);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(230076, 10 ** 1));

      //******************* LEVEL -6 But user5 will create fund without attached nfts using user4funds   *********************************** */

      const fundDetails5 = {
        fundValue: convertWithDecimal(12, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 1,
        nftId: 0,
        nftMetadata: "",
        uniqueId: ethers.encodeBytes32String("unique-id-6"), //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: await susu6.getAddress(),
      };

      const fundDetailsParams5: any = setCreationDetails(fundDetails5);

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

      //Now user3 will claim
      await susu7.connect(user5).creatorClaimUSDT(signature6);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(279378, 10 ** 1));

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

      //Now user3 will claim
      await susu8.connect(user6).creatorClaimUSDT(signature7);

      //All royalties amount will  be goes on operation wallets

      expect(
        (
          await usdt.balanceOf(await proxy1Facotry2.operationsWallet())
        ).toString()
      ).to.be.eql(convertWithDecimal(32868, 10 ** 2));
    });
  });
});
