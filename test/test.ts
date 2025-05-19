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

describe("All Contract Test", async () => {
  it("asas", async () => {});
});
let centralRegistry: CentralRegistry;
let susumiPlusToken: SusumiPlusToken;
let basicSusuFundFactory: BasicSusuFundFactory;
let factories: BasicSusuFundFactory;
let proxy: OwnedUpgradeabilityProxy;
let proxy2: OwnedUpgradeabilityProxy;
let investorPanel: InvestorPanel;
let investorProxy: InvestorPanel;
let basicSusuFund: BasicSusuFund;
let susu1: BasicSusuFund;
let susu2: BasicSusuFund;
let usdt: TOKEN;
let nft: SusumiNFT;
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

  //Deploy nft contract
  nft = await new SusumiNFT__factory(owner).deploy("ipfs://sample-nft");
  //Deploy investor proxy contract
  proxy2 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();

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

  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
    await proxy.getAddress()
  );
  //update facotry contract address in investor panel
  await investorProxy.setFacotryContract(await proxy.getAddress());

  //update nft contract in factory contract
  await basicSusuFundFactory.updateSusumiNftAddress(await nft.getAddress());
});

it("Lets check if fund values is prime and no of slot is prime then check", async () => {
  await centralRegistry
    .connect(owner)
    .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

  //Let mint renak 1 nft in owner

  // await nft.mint(await owner.getAddress(),1,1)
  const newParams = {
    minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6), // 20 USDT
    maxFundValue: convertWithDecimal(10000, 10 ** 8), //ethers.utils.parseUnits("1000", 6), // 1000 USDT
    minSlots: 2,
    maxSlots: 20,
    tenor: 60 * 60 * 24 * 30, // 30 days in seconds
    vestingDays: 60 * 60 * 24 * 30, // 30 days in seconds
    susuValueMultiplier: 2,
    platformFeePercentage: 5,
    isNftRequired: false,
    isEnable: true,
  };

  await basicSusuFundFactory.setKeyFundParmas(newParams);

  const fundDetails2 = {
    fundValue: convertWithDecimal(167, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    numSlots: 3,
    nftId: 0,
    nftMetadata: "",
    uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
    basicSusuFundAddress: zeroAddress,
  };

  // Approve SUSU+ tokens for the fund creation
  const initialStake = await basicSusuFundFactory.getStakeAmountToCreateFund(
    fundDetails2.fundValue,
    fundDetails2.numSlots,
    newParams.susuValueMultiplier
  );
  //Lets update newParams
  await susumiPlusToken.approve(
    await basicSusuFundFactory.getAddress(),
    initialStake
  );
  // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
  const fundDetailsParams2: any = setCreationDetails(fundDetails2);

  console.log("fundDetailsParams2", fundDetailsParams2);
  // Create the fund

  let tx = await basicSusuFundFactory.createSusuFund(fundDetailsParams2);
  let receipt: any = await tx.wait();

  let transaction = receipt.logs?.filter((x: any) => {
    return x.eventName === "FundCreated";
  });

  let event = transaction[0].args;

  let neFund = event[0];
  susu1 = await new BasicSusuFund__factory(owner).attach(neFund);

  console.log("slot values", await susu1.slotValue());
  console.log("last slot value", await susu1.lastSlotValue());
});

describe("Lets write test cases of create susufund", async () => {
  it("Lets add factory contract ", async () => {
    await centralRegistry
      .connect(owner)
      .registerFactoryContract(1, await basicSusuFundFactory.getAddress());
    await expect(
      centralRegistry
        .connect(user1)
        .registerFactoryContract(1, await basicSusuFundFactory.getAddress())
    ).to.be.reverted;
  });

  it("Lets create susu fund", async () => {
    await centralRegistry
      .connect(owner)
      .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

    await susumiPlusToken
      .connect(owner)
      .approve(
        await basicSusuFundFactory.getAddress(),
        convertWithDecimal(10000000000, 10 ** 18)
      );

    const fundDetails = {
      fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
      numSlots: 3,
      nftId: 0,
      nftMetadata: "",
      uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
      basicSusuFundAddress: zeroAddress,
    };
    const fundDetailsParams: any = setCreationDetails(fundDetails);
    await basicSusuFundFactory.connect(owner).createSusuFund(fundDetails);
  });

  describe("Lets write test cases for donator to create susu fund", async () => {
    beforeEach(async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await basicSusuFundFactory.getAddress());
      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(1000, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 3,
        maxSlots: 20,
        tenor: 60, // 1 minutes
        vestingDays: 300, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 500, // 5%
        isNftRequired: false,
        isEnable: true,
      };

      const fundDetails = {
        fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake =
        await basicSusuFundFactory.getStakeAmountToCreateFund(
          fundDetails.fundValue,
          fundDetails.numSlots,
          newParams.susuValueMultiplier
        );
      //Lets update newParams
      await basicSusuFundFactory.setKeyFundParmas(newParams);
      await susumiPlusToken.approve(
        await basicSusuFundFactory.getAddress(),
        initialStake
      );
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
      const fundDetailsParams: any = setCreationDetails(fundDetails);
      // Create the fund
      let tx = await basicSusuFundFactory.createSusuFund(fundDetailsParams);
      let receipt: any = await tx.wait();

      let transaction = receipt.logs?.filter((x: any) => {
        return x.eventName === "FundCreated";
      });

      let event = transaction[0].args;

      let neFund = event[0];
      susu2 = await new BasicSusuFund__factory(owner).attach(neFund);
    });

    // it.only("Lets write test cases of donator can createsusu fund", async () => {
    //   // lest user1 approve usdt to basisc susu fund
    //   await usdt
    //     .connect(user1)
    //     .approve(await susu2.getAddress(), convertWithDecimal(10000, 10 ** 6));
    //   // lest user2 approve usdt to basisc susu fund
    //   await usdt
    //     .connect(user2)
    //     .approve(await susu2.getAddress(), convertWithDecimal(10000, 10 ** 6));
    //   // lest user3 approve usdt to basisc susu fund
    //   await usdt
    //     .connect(user3)
    //     .approve(await susu2.getAddress(), convertWithDecimal(10000, 10 ** 6));

    //   //User 1 will donated usdt
    //   await susu2.connect(user1).donate(await susu2.slotValue());

    //   //Again user1 will try to donated then its reverted
    //   await expect(
    //     susu2.connect(user1).donate(await susu2.slotValue())
    //   ).to.be.revertedWith("You have already donate");

    //   //User 1 will donated usdt
    //   await susu2.connect(user2).donate(await susu2.slotValue());

    //   //If fund is not mature donator(user1) try to create susu fund then its reverted

    //     const fundDetails = {
    //       fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
    //       numSlots: 3,
    //       nftMetadata: "ipfs://sample-nft",
    //       uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
    //     };
    //     // Approve SUSU+ tokens for the fund creation
    //     const initialStake =
    //       await basicSusuFundFactory.getStakeAmountToCreateFund(
    //         fundDetails.fundValue,
    //         fundDetails.numSlots,
    //         1
    //       );
    //     //Lets update newParams

    //     await susumiPlusToken.connect(user1).approve(
    //       await basicSusuFundFactory.getAddress(),
    //       initialStake
    //     );
    //     // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens

    //     // Create the fund
    //     let tx = await basicSusuFundFactory.connect(user1).createSusuFund(
    //       fundDetails.fundValue,
    //       fundDetails.numSlots,
    //       fundDetails.nftMetadata,
    //       fundDetails.uniqueId
    //     );
    //     let receipt: any = await tx.wait();

    //   //User 1 will donated usdt
    //   await susu2.connect(user3).donate(await susu2.slotValue());
    // });
  });
  describe("Lets write test cases for checking ssumi token price", async () => {
    it("Lets write test cases to fetch susumi token price ", async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await basicSusuFundFactory.getAddress());
      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(1000000, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 2,
        maxSlots: 20,
        tenor: 60, // 1 minutes
        vestingDays: 300, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 500, // 5%
        isNftRequired: false,
        isEnable: true,
      };
      await basicSusuFundFactory.setKeyFundParmas(newParams);

      const fundDetails2 = {
        fundValue: convertWithDecimal(36000, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 2,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake =
        await basicSusuFundFactory.getStakeAmountToCreateFund(
          fundDetails2.fundValue,
          fundDetails2.numSlots,
          newParams.susuValueMultiplier
        );
      //Lets update newParams
      await susumiPlusToken.approve(
        await basicSusuFundFactory.getAddress(),
        initialStake
      );
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
      const fundDetailsParams2: any = setCreationDetails(fundDetails2);
      // Create the fund
      let tx = await basicSusuFundFactory.createSusuFund(fundDetailsParams2);
      let receipt: any = await tx.wait();

      let transaction = receipt.logs?.filter((x: any) => {
        return x.eventName === "FundCreated";
      });

      let event = transaction[0].args;

      let neFund = event[0];
      susu1 = await new BasicSusuFund__factory(owner).attach(neFund);

      // lest user1 approve usdt to basisc susu fund
      await usdt
        .connect(user1)
        .approve(
          await susu1.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );
      // lest user2 approve usdt to basisc susu fund
      await usdt
        .connect(user2)
        .approve(
          await susu1.getAddress(),
          convertWithDecimal(100000000, 10 ** 6)
        );
      //User 1 will donated usdt
      await susu1.connect(user1).donate(await susu1.slotValue());

      //User 2 will donated usdt
      await susu1.connect(user2).donate(await susu1.slotValue());

      //Again fund creator create susu fund

      const fundDetails1 = {
        fundValue: convertWithDecimal(36000, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 2,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake1 =
        await basicSusuFundFactory.getStakeAmountToCreateFund(
          fundDetails1.fundValue,
          fundDetails1.numSlots,
          newParams.susuValueMultiplier
        );

      const fundDetailsParams: any = setCreationDetails(fundDetails1);
      //Lets update newParams
      await susumiPlusToken.approve(
        await basicSusuFundFactory.getAddress(),
        initialStake
      );
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens

      // Create the fund
      let tx1 = await basicSusuFundFactory.createSusuFund(fundDetailsParams);
      let receipt1: any = await tx1.wait();

      let transaction1 = receipt1.logs?.filter((x: any) => {
        return x.eventName === "FundCreated";
      });

      let event1 = transaction1[0].args;

      let neFund1 = event1[0];
      susu2 = await new BasicSusuFund__factory(owner).attach(neFund1);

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
      //User 1 will donated usdt
      await susu2.connect(user1).donate(await susu2.slotValue());

      //User 2 will donated usdt
      await susu2.connect(user2).donate(await susu2.slotValue());
    });
  });
  describe("Lets write test cases of susufund", async () => {
    beforeEach("test", async () => {
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await basicSusuFundFactory.getAddress());
      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(1000, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 10,
        maxSlots: 20,
        tenor: 60, // 1 minutes
        vestingDays: 300, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 500, // 5%
        isNftRequired: false,
        isEnable: true,
      };

      const fundDetail1s = {
        fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake =
        await basicSusuFundFactory.getStakeAmountToCreateFund(
          fundDetail1s.fundValue,
          fundDetail1s.numSlots,
          newParams.susuValueMultiplier
        );
      //Lets update newParams
      await basicSusuFundFactory.setKeyFundParmas(newParams);
      await susumiPlusToken.approve(
        await basicSusuFundFactory.getAddress(),
        initialStake
      );
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
      const fundDetailsParams1: any = setCreationDetails(fundDetail1s);
      // Create the fund
      let tx = await basicSusuFundFactory.createSusuFund(fundDetailsParams1);
      let receipt: any = await tx.wait();

      let transaction = receipt.logs?.filter((x: any) => {
        return x.eventName === "FundCreated";
      });

      let event = transaction[0].args;

      let neFund = event[0];
      susu1 = await new BasicSusuFund__factory(owner).attach(neFund);
    });
    it("Fund is already Created.It should not allow fund creator to create susu fund but its reverted", async () => {
      const newParams1 = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(1000, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 10,
        maxSlots: 20,
        tenor: 60, // 1 minutes
        vestingDays: 300, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 500, // 5%
        isNftRequired: false,
        isEnable: true,
      };

      const fundDetails6 = {
        fundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftId: 0,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake =
        await basicSusuFundFactory.getStakeAmountToCreateFund(
          fundDetails6.fundValue,
          fundDetails6.numSlots,
          newParams1.susuValueMultiplier
        );
      //Lets update newParams
      await basicSusuFundFactory.setKeyFundParmas(newParams1);
      await susumiPlusToken.approve(
        await basicSusuFundFactory.getAddress(),
        initialStake
      );
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
      const fundDetailsParams: any = setCreationDetails(fundDetails6);
      // Create the fund but its reverted

      await expect(
        basicSusuFundFactory.createSusuFund(fundDetailsParams)
      ).to.be.revertedWith(
        "You can not create new fund till fund has been terminated or matured."
      );
    });

    describe("Lets write test cases of scenerio", async () => {
      beforeEach(async () => {
        //If user does't have USDT balances then its reverted
        await expect(
          susu1.connect(user14).donate(await susu1.slotValue())
        ).to.be.revertedWith("User doesn't has enough balances.");

        //If user1 does't given allowences and try to donate then its reverted
        await expect(
          susu1.connect(user1).donate(await susu1.slotValue())
        ).to.be.revertedWith("Allowance provided is low.");

        // lest user1 approve usdt to basisc susu fund
        await usdt
          .connect(user1)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user2 approve usdt to basisc susu fund
        await usdt
          .connect(user2)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user3 approve usdt to basisc susu fund
        await usdt
          .connect(user3)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user4 approve usdt to basisc susu fund
        await usdt
          .connect(user4)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user5 approve usdt to basisc susu fund
        await usdt
          .connect(user5)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user6 approve usdt to basisc susu fund
        await usdt
          .connect(user6)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user7 approve usdt to basisc susu fund
        await usdt
          .connect(user7)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user8 approve usdt to basisc susu fund
        await usdt
          .connect(user8)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user9 approve usdt to basisc susu fund
        await usdt
          .connect(user9)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user10 approve usdt to basisc susu fund
        await usdt
          .connect(user10)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user11 approve usdt to basisc susu fund
        await usdt
          .connect(user11)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );
        // lest user12 approve usdt to basisc susu fund
        await usdt
          .connect(user12)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );

        // lest user13 approve usdt to basisc susu fund
        await usdt
          .connect(user13)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );

        //Contract susufund balances before donation
        expect(await usdt.balanceOf(await susu1.getAddress())).to.be.equal(0);
        //If donation amount not equal to slot values then its reverted

        // await expect(
        //   susu1.connect(user1).donate(convertWithDecimal(10000, 10 ** 6))
        // ).to.be.revertedWith("Donation amount equal the fund slot value");

        //User 1 will donated usdt
        await susu1.connect(user1).donate(await susu1.slotValue());

        //Again user1 will try to donated then its reverted
        await expect(
          susu1.connect(user1).donate(await susu1.slotValue())
        ).to.be.revertedWith("You have already donated");

        //User 1 will donated usdt
        await susu1.connect(user2).donate(await susu1.slotValue());

        //User 1 will donated usdt
        await susu1.connect(user3).donate(await susu1.slotValue());
      });
      it("Should allow the admin to update key fund parameters", async function () {
        const newParams = {
          minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6), // 20 USDT
          maxFundValue: convertWithDecimal(10000, 10 ** 8), //ethers.utils.parseUnits("1000", 6), // 1000 USDT
          minSlots: 10,
          maxSlots: 20,
          tenor: 60 * 60 * 24 * 30, // 30 days in seconds
          vestingDays: 60 * 60 * 24 * 30, // 30 days in seconds
          susuValueMultiplier: 2,
          platformFeePercentage: 5,
          isNftRequired: false,
          isEnable: true,
        };

        await expect(basicSusuFundFactory.setKeyFundParmas(newParams))
          .to.emit(basicSusuFundFactory, "KeyFundParamsUpdated")
          .withArgs(
            newParams.minFundValue / 100, // Expected minFundValue
            newParams.maxFundValue / 100, // Expected maxFundValue
            newParams.minSlots, // Expected minSlots
            newParams.maxSlots, // Expected maxSlots
            newParams.tenor, // Expected tenor
            newParams.vestingDays, // Expected vestingDays
            newParams.susuValueMultiplier, // Expected susuValueMultiplier
            newParams.platformFeePercentage, // Expected platformFeePercentage
            1, // fundType (hardcoded as 1 in the constructor)
            await basicSusuFundFactory.getAddress(), // factoryAddress
            newParams.isNftRequired // Expected isNftRequired
          );

        // Verify that the keyFundParams struct is updated with the correct values
        const updatedParams = await basicSusuFundFactory.keyFundParams();
        expect(updatedParams.minFundValue).to.equal(
          convertWithDecimal(20, 10 ** 6)
        );
        expect(updatedParams.maxFundValue).to.equal(
          convertWithDecimal(10000, 10 ** 6)
        );
        expect(updatedParams.minSlots).to.equal(newParams.minSlots);
        expect(updatedParams.maxSlots).to.equal(newParams.maxSlots);
        expect(updatedParams.tenor).to.equal(newParams.tenor);
        expect(updatedParams.vestingDays).to.equal(newParams.vestingDays);
        expect(updatedParams.susuValueMultiplier).to.equal(
          newParams.susuValueMultiplier
        );
        expect(updatedParams.platformFeePercentage).to.equal(
          newParams.platformFeePercentage
        );
        expect(updatedParams.isNftRequired).to.equal(newParams.isNftRequired);
      });
      it("User has been donated lets get all details of user1", async () => {
        expect((await susu1.isDonator(user1.address)).isDonated).to.be.equal(
          true
        );
        expect(
          (await susu1.isDonator(user1.address)).donationAmount
        ).to.be.equal(await susu1.slotValue());
        expect(
          (await susu1.isDonator(user1.address)).susuTokenAllocated
        ).to.be.equal(convertWithDecimal(10000, 10 ** 18));
        // expect(
        //   (await susu1.isDonator(user1.address)).vestingPercentage
        // ).to.be.equal(8333);
      });

      it("fund creator can not be able to donate fund its reverted", async () => {
        // lest user13 approve usdt to basisc susu fund
        await usdt
          .connect(owner)
          .approve(
            await susu1.getAddress(),
            convertWithDecimal(10000, 10 ** 6)
          );

        //User 1 will donated usdt
        await expect(
          susu1.connect(owner).donate(await susu1.slotValue())
        ).to.be.revertedWith("Fund creator can't donate these fund");
      });
      it("Donate ::: -->if fund has been expired and donator try to doante on fund then its reverted", async () => {
        await mineBlocks(ethers.provider, 120);
        // user4 donate usdt
        await expect(
          susu1.connect(user4).donate(await susu1.slotValue())
        ).to.be.revertedWith("Fund has been expired! Lets wait for relaunch");
      });

      it("terminateFund ::::--> fund creator try to terminated fund but its reverted bcz fund is live", async () => {
        await expect(susu1.connect(owner).terminateFund()).to.be.revertedWith(
          "Fund is active !You can't terminate fund."
        );
      });
      it("terminateFund ::::--> Non-owner try to terminate fund", async () => {
        await expect(susu1.connect(user1).terminateFund()).to.be.revertedWith(
          "Only fund creator has been access to terminate fund"
        );
      });

      it("terminateFund ::::--> Lets expired time and terminated fund", async () => {
        //Increase the time by 60 seconds
        await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
        await ethers.provider.send("evm_mine");
        // await mineBlocks(ethers.provider, 40)

        //lets terminate fund bcz fund has been expired

        await susu1.connect(owner).terminateFund();

        //Again try to terminate fund then its rverted

        await expect(susu1.connect(owner).terminateFund()).to.revertedWith(
          "Fund already terminated."
        );
      });

      it("reLaunchFund ::: --> Non-fundCreator try to relaunch fund but its reverted ", async () => {
        await expect(susu1.connect(user1).reLaunchFund()).to.be.revertedWith(
          "Only fund creator has been access to terminate fund"
        );
      });

      it("reLaunchFund ::: --> If fund is terminated try to relaunch then its reverted", async () => {
        //Increase the time by 60 seconds
        await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
        await ethers.provider.send("evm_mine");

        //Lets terminated fund
        await susu1.connect(owner).terminateFund();

        //Lets try to relaunch fund but its reverted
        await expect(susu1.connect(owner).reLaunchFund()).to.be.revertedWith(
          "Fund is already terminated !You can't relaunch Fund"
        );
      });

      it("reLaunchFund ::: --> If fund is active then thne you can't relaunch fund", async () => {
        //FundCreator is try to relaunch fund before expired  then its reverted

        await expect(susu1.connect(owner).reLaunchFund()).to.be.revertedWith(
          "Fund is active !You can't relaunch."
        );
      });

      it("reLaunchFund ::: --->If fund is expred and before 24 hours try to relaunch but its reverted", async () => {
        await expect(susu1.connect(owner).reLaunchFund()).to.be.revertedWith(
          "Fund is active !You can't relaunch."
        );
        await mineBlocks(ethers.provider, 160);
        //You can't relaunch fund its reverted
        await expect(susu1.connect(owner).reLaunchFund()).to.be.revertedWith(
          "You cant' relaunch fund ! wait 24 hours"
        );
        await mineBlocks(ethers.provider, 300);

        //Again try to relauch fund
        await susu1.connect(owner).reLaunchFund();

        //Again try to relaunch then its reverted
        await expect(susu1.connect(owner).reLaunchFund()).to.be.revertedWith(
          "Fund is active !You can't relaunch."
        );

        //Again try to terminate but its reverted

        await expect(susu1.connect(owner).terminateFund()).to.be.revertedWith(
          "Fund is active !You can't terminate fund."
        );
      });
      describe("If fund has been expired and user claim there usdt ", async () => {
        it("//Lets chekc how many user donated amount", async () => {
          //Increase the time by 60 seconds
          await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
          await ethers.provider.send("evm_mine");
          // await mineBlocks(ethers.provider, 40)

          //Now fund has been expired lets donator claim usdt token

          await susu1.connect(user1).donatorWithdrawUSDT();

          expect(await susu1.totalReceivedDonations()).to.be.equal(
            convertWithDecimal(20, 10 ** 6)
          );

          //fund creator relaunch fund again after 5 minuts
          //Increase the time by 60 seconds
          await ethers.provider.send("evm_increaseTime", [600]); // mine block is working 21 second before
          await ethers.provider.send("evm_mine");
          await susu1.connect(owner).reLaunchFund();

          //Again user2 try to calim USDT then its reverted
          await expect(
            susu1.connect(user2).donatorWithdrawUSDT()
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

          await susu1.connect(owner).terminateFund();
          expect(await susu1.totalReceivedDonations()).to.be.equal(
            convertWithDecimal(30, 10 ** 6)
          );

          //Lets fire user claimUSDT

          await expect(
            susu1.connect(user14).donatorWithdrawUSDT()
          ).to.be.revertedWith("Sorry!You are not donor .You can't claim USDT");

          await susu1.connect(user1).donatorWithdrawUSDT();

          expect(await susu1.totalReceivedDonations()).to.be.equal(
            convertWithDecimal(20, 10 ** 6)
          );

          //Agaain try to claim donator then its reverted
          await expect(
            susu1.connect(user1).donatorWithdrawUSDT()
          ).to.be.revertedWith("Sorry!You are not donor .You can't claim USDT");
        });

        it("If fund is expire and creator terminated fund then creator claim susu token", async () => {
          //Increase the time by 60 seconds
          await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
          await ethers.provider.send("evm_mine");
          // await mineBlocks(ethers.provider, 40)

          //lets terminate fund bcz fund has been expired

          await susu1.connect(owner).terminateFund();

          //Lets mint some token on basic susufund address

          // await susumiPlusToken.transfer(
          //   await susu1.getAddress(),
          //   convertWithDecimal(990000, 10 ** 18)
          // );
          // expect(await susumiPlusToken.balanceOf(susu1)).to.be.eq(
          //   convertWithDecimal(1000000, 10 ** 18)
          // );

          //Lets creator claim susu+ token
          // await susu1.connect(owner).creatorWithdrawSUSUToken();

          expect(await susumiPlusToken.balanceOf(susu1)).to.be.eq(0);
        });

        it("If fund terminateand user try to donate then its reverted", async () => {
          //Increase the time by 60 seconds
          await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
          await ethers.provider.send("evm_mine");
          // await mineBlocks(ethers.provider, 40)

          //lets terminate fund bcz fund has been expired

          await susu1.connect(owner).terminateFund();

          await expect(
            susu1.connect(user6).donate(await susu1.slotValue())
          ).to.be.revertedWith("Fund has been expired! Lets wait for relaunch");
        });

        it("if fund has been terminated then fund creator can create susu fund", async () => {
          //Increase the time by 60 seconds
          await ethers.provider.send("evm_increaseTime", [59]); // mine block is working 21 second before
          await ethers.provider.send("evm_mine");
          // await mineBlocks(ethers.provider, 40)

          //lets terminate fund bcz fund has been expired

          await susu1.connect(owner).terminateFund();

          const newParams2 = {
            signer: user1.getAddress(),
            minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6),
            maxFundValue: convertWithDecimal(1000, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
            minSlots: 10,
            maxSlots: 20,
            tenor: 60, // 1 minutes
            vestingDays: 300, // 30 days
            susuValueMultiplier: 1,
            platformFeePercentage: 500, // 5%
            isNftRequired: false,
            isEnable: true,
          };

          const fundDetails2 = {
            fundValue: convertWithDecimal(360, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
            numSlots: 12,
            nftId: 0,
            nftMetadata: "",
            uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
            basicSusuFundAddress: zeroAddress,
          };
          // Approve SUSU+ tokens for the fund creation
          const initialStake =
            await basicSusuFundFactory.getStakeAmountToCreateFund(
              fundDetails2.fundValue,
              fundDetails2.numSlots,
              newParams2.susuValueMultiplier
            );
          //Lets update newParams
          await basicSusuFundFactory.setKeyFundParmas(newParams2);
          await susumiPlusToken.approve(
            await basicSusuFundFactory.getAddress(),
            initialStake
          );
          // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
          // Create the fund but its reverted
          const fundDetailsParams1: any = setCreationDetails(fundDetails2);

          await basicSusuFundFactory.createSusuFund(fundDetailsParams1);

          //Again try but its reverted

          // await expect(
          //   basicSusuFundFactory.createSusuFund(fundDetailsParams)
          // ).to.be.revertedWith(
          //   "You can not create new fund till fund has been terminated or matured."
          // );
        });
      });
    });

    it("lets all user donate on fund", async () => {
      //If user does't have USDT balances then its reverted
      await expect(
        susu1.connect(user14).donate(await susu1.slotValue())
      ).to.be.revertedWith("User doesn't has enough balances.");

      //If user1 does't given allowences and try to donate then its reverted
      await expect(
        susu1.connect(user1).donate(await susu1.slotValue())
      ).to.be.revertedWith("Allowance provided is low.");

      // lest user1 approve usdt to basisc susu fund
      await usdt
        .connect(user1)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user2 approve usdt to basisc susu fund
      await usdt
        .connect(user2)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user3 approve usdt to basisc susu fund
      await usdt
        .connect(user3)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user4 approve usdt to basisc susu fund
      await usdt
        .connect(user4)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user5 approve usdt to basisc susu fund
      await usdt
        .connect(user5)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user6 approve usdt to basisc susu fund
      await usdt
        .connect(user6)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user7 approve usdt to basisc susu fund
      await usdt
        .connect(user7)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user8 approve usdt to basisc susu fund
      await usdt
        .connect(user8)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user9 approve usdt to basisc susu fund
      await usdt
        .connect(user9)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user10 approve usdt to basisc susu fund
      await usdt
        .connect(user10)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user11 approve usdt to basisc susu fund
      await usdt
        .connect(user11)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));
      // lest user12 approve usdt to basisc susu fund
      await usdt
        .connect(user12)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));

      // lest user13 approve usdt to basisc susu fund
      await usdt
        .connect(user13)
        .approve(await susu1.getAddress(), convertWithDecimal(10000, 10 ** 6));

      //Contract susufund balances before donation
      expect(await usdt.balanceOf(await susu1.getAddress())).to.be.equal(0);
      //If donation amount not equal to slot values then its reverted

      // await expect(
      //   susu1.connect(user1).donate(convertWithDecimal(10000, 10 ** 6))
      // ).to.be.revertedWith("Donation amount equal the fund slot value");

      //User 1 will donated usdt
      await susu1.connect(user1).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(
        await susu1.slotValue()
      );

      //Again user1 will try to donated then its reverted
      await expect(
        susu1.connect(user1).donate(await susu1.slotValue())
      ).to.be.revertedWith("You have already donated");

      //User 1 will donated usdt
      await susu1.connect(user2).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(20000000);

      //User 1 will donated usdt
      await susu1.connect(user3).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(30000000);

      //User 1 will donated usdt
      await susu1.connect(user4).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(40000000);

      //In the middle of donation creator try claimUsdt but its reverted
      //Lets update signer address
      await basicSusuFundFactory.updateSignerAddress(owner.getAddress());

      const fundId = await susu1.fundId();
      console.log("fundId -----------", fundId);
      // console.log
      let signature1: any = await createSignature(
        await owner.getAddress(),
        1337,
        fundId
      );
      console.log("Signature", signature1);
      await expect(
        susu1.connect(owner).creatorClaimUSDT(signature1)
      ).to.be.revertedWith("Fund is not matured, can't claim USDT");

      //In the middle of donation creator try to claimSUSU +token then its reverted

      // await expect(
      //   susu1.connect(owner).creatorWithdrawSUSUToken()
      // ).to.be.revertedWith(
      //   "Fund is not terminated!You can't claim SUSU+ token"
      // );

      //User 1 will donated usdt
      await susu1.connect(user5).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(50000000);

      //User 1 will donated usdt
      await susu1.connect(user6).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(60000000);

      //User 1 will donated usdt
      await susu1.connect(user7).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(70000000);
      //User 1 will donated usdt
      await susu1.connect(user8).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(80000000);
      //User 1 will donated usdt
      await susu1.connect(user9).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(90000000);
      //User 1 will donated usdt
      await susu1.connect(user10).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(100000000);
      //User 1 will donated usdt
      await susu1.connect(user11).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(110000000);
      //Lets check event

      //User 1 will donated usdt

      await susu1.connect(user12).donate(await susu1.slotValue());

      expect(await susu1.totalReceivedDonations()).to.be.eq(120000000);

      //User13 try to doanted but its reverted fund already mature
      await expect(
        susu1.connect(user13).donate(await susu1.slotValue())
      ).to.be.revertedWith("Fund has already matured");

      //After donation susufund contract balances
      expect(await usdt.balanceOf(await susu1.getAddress())).to.be.equal(
        await susu1.fundValue()
      );

      let signature2: any = await createSignature(
        await user1.getAddress(),
        1337,
        fundId
      );
      //Now fund is mature non-creator try to claim USDT but its reverted

      await expect(
        susu1.connect(user1).creatorClaimUSDT(signature2)
      ).to.be.revertedWith("Only fund creator has access to claim USDT.");

      //If fund is mature and donator try to claim USDT then its reverted
      await expect(
        susu1.connect(user1).donatorWithdrawUSDT()
      ).to.be.revertedWith("Fund is mature!You can't claim USDT");

      let signature3: any = await createSignature(
        await owner.getAddress(),
        1337,
        fundId
      );
      //Now fund is mature creator wiil claim USDT

      await susu1.connect(owner).creatorClaimUSDT(signature3);

      // let platformReceiverBalances = await usdt.balanceOf(
      //   await susu1.platformFeesReceiver()
      // );

      let ownerBalances = await usdt.balanceOf(owner);

      // expect(await susu1.fundValue()).to.be.equal(ownerBalances);

      //Creator try to Claim susu token but its reverted because fund is mature
      // await expect(
      //   susu1.connect(owner).creatorWithdrawSUSUToken()
      // ).to.be.revertedWith("Fund is mature !You can't claim SUSU+ token");

      //Fund is mature fund creator try to terminate fund but its reverted

      await expect(susu1.connect(owner).terminateFund()).to.be.revertedWith(
        "Fund is mature !You can't terminate fund"
      );

      //FUnd is mature fund creator try to relaunch fund then reverted

      await expect(susu1.connect(owner).reLaunchFund()).to.be.revertedWith(
        "Fund is mature !You can't relaunch fund"
      );

      //Now fund is mature  Donator try to claim thier susu token before vesting but its reverted

      await expect(
        susu1
          .connect(user1)
          .donatoClaimSUSUToken(convertWithDecimal(10, 10 ** 18), "0x", "0x")
      ).to.be.revertedWith("After vesting period !You can claim token");

      //   //nOwVesting is over and and invalid signature then its reverted invalid signer
      //   await mineBlocks(ethers.provider, 300)
      //  await susu1
      //    .connect(user1)
      //    .donatoClaimSUSUToken(convertWithDecimal(10, 10 ** 18), "0x", "0x");

      //Now fund is mature FUnd creator again create susu fund

      const newParams3 = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(1000, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 10,
        maxSlots: 20,
        tenor: 60, // 1 minutes
        vestingDays: 300, // 30 days
        susuValueMultiplier: 1,
        platformFeePercentage: 500, // 5%
        isNftRequired: false,
        isEnable: true,
      };

      const fundDetails3 = {
        fundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftId: 0,
        nftMetadata: "",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };

      // Approve SUSU+ tokens for the fund creation
      const initialStake =
        await basicSusuFundFactory.getStakeAmountToCreateFund(
          fundDetails3.fundValue,
          fundDetails3.numSlots,
          newParams3.susuValueMultiplier
        );
      //Lets update newParams
      await basicSusuFundFactory.setKeyFundParmas(newParams3);
      await susumiPlusToken.approve(
        await basicSusuFundFactory.getAddress(),
        initialStake
      );
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
      const fundDetailsParams: any = setCreationDetails(fundDetails3);
      // Create the fund but its reverted

      await basicSusuFundFactory.createSusuFund(fundDetailsParams);

      // Again try but its reverted

      await expect(
        basicSusuFundFactory.createSusuFund(fundDetailsParams)
      ).to.be.revertedWith(
        "You can not create new fund till fund has been terminated or matured."
      );

      //First admin will change signer address
      // console.log("signer",(await basicSusuFundFactory.signer()));
      expect(await basicSusuFundFactory.signer()).to.be.eql(
        "0x64F23bF2A2396AdbD07cdAd5EB4c8544025249b4"
      );

      //Admin wiil update thier signer address
      await basicSusuFundFactory.setSigner(await owner.getAddress());
      console.log("owner", await owner.getAddress());
      console.log("signer", await basicSusuFundFactory.signer());
      expect(await basicSusuFundFactory.signer()).to.be.eql(
        await owner.getAddress()
      );
      let user1SusuAllocated = (await susu1.isDonator(await user1.getAddress()))
        .susuTokenAllocated;

      //Lets all donator wil claim thier susu token
      let Donorsignature1: any = await DonatorCreateSignature(
        await susu1.getAddress(),
        await user1.getAddress(),
        1337,
        user1SusuAllocated,
        "0x"
      );
      //But its reverted beacuse fund is on vesting periods
      await expect(
        susu1
          .connect(user1)
          .donatoClaimSUSUToken(user1SusuAllocated, "0x", Donorsignature1)
      ).to.be.revertedWith("After vesting period !You can claim token");

      //Lets increase to claim susu token
      await mineBlocks(ethers.provider, 600);
      await susu1
        .connect(user1)
        .donatoClaimSUSUToken(user1SusuAllocated, "0x", Donorsignature1);
      //Again try to claim but its reverted

      await expect(
        susu1
          .connect(user1)
          .donatoClaimSUSUToken(user1SusuAllocated, "0x", Donorsignature1)
      ).to.be.revertedWith("You are not donor of this fund");

      expect(
        await susumiPlusToken.balanceOf(await user1.getAddress())
      ).to.be.equal(user1SusuAllocated);
    });
  });
});
