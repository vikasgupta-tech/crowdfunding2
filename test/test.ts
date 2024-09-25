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

describe("Test", async () => {
  it("asas", async () => {
    console.log("1234 :>> ", 1234);
  });
});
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
    await usdt.mint(user14.address, convertWithDecimal(100000, 10 ** 6));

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

    // //For the testing purpose lets add factory contract
    // await centralRegistry.registerFactoryContract(owner.address)
    // //For the testing lets whitelist owner
    // await centralRegistry.whitelistContract(owner.address);
    // //Lets mint some susumi plus token on owner address so that he can create susu fund

    // await susumiPlusToken.connect(owner).mint((await owner.getAddress()),convertWithDecimal(100000,10**18),owner.getAddress())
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
      console.log("susumi token price", await susumiPlusToken.price());
      await centralRegistry
        .connect(owner)
        .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

      console.log(
        "values",
        await basicSusuFundFactory.getStakeAmountToCreateFund(
          convertWithDecimal(120, 10 ** 6),
          12,
          1
        )
      );
      //   Lets approve susu token to the factory contract

      await susumiPlusToken
        .connect(owner)
        .approve(
          await basicSusuFundFactory.getAddress(),
          convertWithDecimal(10000000000, 10 ** 18)
        );
      await basicSusuFundFactory
        .connect(owner)
        .createSusuFund(convertWithDecimal(120, 10 ** 8), 12, "vikas", "0x");
    });

    describe("Lets write test cases of susufund", async () => {
      let tx;
      beforeEach("test", async () => {
        await centralRegistry
          .connect(owner)
          .registerFactoryContract(1, await basicSusuFundFactory.getAddress());
        const newParams = {
          minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6),
          maxFundValue: convertWithDecimal(1000, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
          minSlots: 10,
          maxSlots: 20,
          tenor: 60 * 60 * 24 * 30, // 30 days
          vestingDays: 60 * 60 * 24 * 30, // 30 days
          susuValueMultiplier: 2,
          platformFeePercentage: 500, // 5%
          isNftRequired: false,
          isEnable: true,
        };

        const fundDetails = {
          fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
          numSlots: 12,
          nftMetadata: "ipfs://sample-nft",
          uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        };
        // Approve SUSU+ tokens for the fund creation
        const initialStake =
          await basicSusuFundFactory.getStakeAmountToCreateFund(
            fundDetails.fundValue,
            fundDetails.numSlots,
            newParams.susuValueMultiplier
          );

        await susumiPlusToken.approve(
          await basicSusuFundFactory.getAddress(),
          initialStake
        );
        // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens

        // Create the fund
       tx=  await
          basicSusuFundFactory.createSusuFund(
            fundDetails.fundValue,
            fundDetails.numSlots,
            fundDetails.nftMetadata,
            fundDetails.uniqueId
          )

      });

      // it.only("lets donate on fund ", async () => {
      //   // const latestFund = await basicSusuFundFactory.latestFundCreated(
      //   //   owner.address
      //   // );
      //   // console.log("latestFund", latestFund);
      //     susufund = await new BasicSusuFund__factory(owner).attach(latestFund);

      // });
    });
  });
