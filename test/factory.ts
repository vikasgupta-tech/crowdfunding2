import {
  CentralRegistry,
  CentralRegistry__factory,
  SusumiPlusToken,
  SusumiPlusToken__factory,
  BasicSusuFundFactory,
  BasicSusuFundFactory__factory,
  BasicSusuFund,
  BasicSusuFund__factory,
  InvestorPanel,
  InvestorPanel__factory,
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

describe("Basic susu fund factory contract Test", async () => {
  let centralRegistry: CentralRegistry;
  let susumiPlusToken: SusumiPlusToken;
  let factories: BasicSusuFundFactory;
  let factory: BasicSusuFundFactory;
  let proxy: OwnedUpgradeabilityProxy;
  let proxy2: OwnedUpgradeabilityProxy;
  let investorPanel: InvestorPanel;
  let investorProxy: InvestorPanel;
  let basicSusuFund: BasicSusuFund;
  let usdt: TOKEN;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let user3: SignerWithAddress;
  let user4: SignerWithAddress;
  let data: any;

  function setCreationDetails(data: any) {
    return [
      data.fundValue,
      data.numSlots,
      data.nftMetadata,
      data.uniqueId,
      data.basicSusuFundAddress,
    ];
  }

  beforeEach(async () => {
    [owner, user1, user2, user3, user4] = await ethers.getSigners();

    // Deploy USDT token
    usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);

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
    console.log("investorPanel-----", await investorPanel.getAddress());
    investorProxy = await new InvestorPanel__factory(owner).attach(
      await proxy2.getAddress()
    );

    //Deploy master basicsusufund
    basicSusuFund = await new BasicSusuFund__factory(owner).deploy();

    // console.log("susumiPlusToken",( await susumiPlusToken.getAddress()));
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
          await investorProxy.getAddress(),
          await usdt.getAddress(),
          await owner.getAddress(),
        ]
      );

    await proxy.upgradeToAndCall(await factories.getAddress(), InitializeData1);

    factory = await new BasicSusuFundFactory__factory(owner).attach(
      await proxy.getAddress()
    );

    //update gacotry contract address in investor panel
    await investorProxy.setFacotryContract(await proxy.getAddress());

    //For the testing purpose lets add factory contract
    await centralRegistry.registerFactoryContract(
      1,
      await factory.getAddress()
    );
    //For the testing lets whitelist owner
    // await centralRegistry.whitelistContract(owner.address);
    //Lets mint some susumi plus token on owner address so that he can create susu fund

    // await susumiPlusToken.connect(owner).mint((await owner.getAddress()),convertWithDecimal(100000,10**18),owner.getAddress())

    let newParams = {
      signer: user1.getAddress(),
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
      fundValue: convertWithDecimal(200, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
      numSlots: 12,
      nftMetadata: "ipfs://sample-nft",
      uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
      basicSusuFundAddress: zeroAddress,
    };
  });

  describe("BasicSusuFundFactory Deployment", async () => {
    it("Should deploy with correct initial parameters", async function () {
      expect(await factory.susumiPlusToken()).to.equal(
        await susumiPlusToken.getAddress()
      );
      expect(await factory.centralRegistry()).to.equal(
        await centralRegistry.getAddress()
      );
      expect(await factory.USDT()).to.equal(await usdt.getAddress());
      expect(await factory.fundType()).to.equal(1);
    });

    it("Should assign the deployer the ADMIN role", async function () {
      const ADMIN_ROLE = await factory.ADMIN_ROLE();
      expect(await factory.hasRole(ADMIN_ROLE, owner.address)).to.equal(true);
    });
    // it.only("Lets check some ownership functionality", async () => {

    // })
  });

  describe("Create Susu Fund", function () {
    it("Should create a Susu fund with valid parameters", async function () {
      const fundValue = convertWithDecimal(120, 10 ** 8);
      const numSlots = 12;
      const nftMetadata = "https://example.com/metadata";
      const uniqueId = "0x";

      const fundDetails = {
        fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      let intialStake = await factory.getStakeAmountToCreateFund(
        fundValue,
        12,
        1
      );

      await susumiPlusToken.approve(await factory.getAddress(), intialStake);
      const fundDetailsParams: any = setCreationDetails(fundDetails);
      await expect(
        factory.connect(owner).createSusuFund(fundDetailsParams)
      ).to.emit(factory, "FundCreated");
    });

    it("Create susu fund for 15 $", async function () {
      const fundValue = convertWithDecimal(15, 10 ** 8);
      const numSlots = 3;
      const nftMetadata = "https://example.com/metadata";
      const uniqueId = "0x";

      const fundDetails = {
        fundValue: convertWithDecimal(15, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 3,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      let intialStake = await factory.getStakeAmountToCreateFund(
        fundValue,
        3,
        1
      );

      await susumiPlusToken.approve(await factory.getAddress(), intialStake);
      const fundDetailsParams: any = setCreationDetails(fundDetails);
      await expect(
        factory.connect(owner).createSusuFund(fundDetailsParams)
      ).to.emit(factory, "FundCreated");
    });

    it("Create susufund with update values", async () => {
      let newParams = {
        minFundValue: convertWithDecimal(200, 10 ** 8), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(2500, 10 ** 8), //ethers.utils.parseUnits("1000", 6),
        minSlots: 15,
        maxSlots: 19,
        tenor: 300,
        vestingDays: 2592000,
        susuValueMultiplier: 1,
        platformFeePercentage: 900,
        isNftRequired: false,
        isEnable: true,
      };

      await expect(factory.setKeyFundParmas(newParams))
        .to.emit(factory, "KeyFundParamsUpdated")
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
          factory.getAddress(), // factoryAddress
          newParams.isNftRequired // Expected isNftRequired
        );

      const fundDetails = {
        fundValue: convertWithDecimal(200, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 15,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      // Approve SUSU+ tokens for the fund creation
      const initialStake = await factory.getStakeAmountToCreateFund(
        fundDetails.fundValue,
        15,
        newParams.susuValueMultiplier
      );

      await susumiPlusToken.approve(await factory.getAddress(), initialStake);
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
      const fundDetailsParams: any = setCreationDetails(fundDetails);
      // Create the fund
      await expect(factory.createSusuFund(fundDetailsParams)).to.emit(
        factory,
        "FundCreated"
      );
    });

    it("Should create a new SusuFund successfully", async function () {
      let newParams = {
        signer: user1.getAddress(),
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

      const fundDetails1 = {
        fundValue: convertWithDecimal(200, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };

      const fundDetailsParams1: any = setCreationDetails(fundDetails1);
      // Approve SUSU+ tokens for the fund creation
      const initialStake = await factory.getStakeAmountToCreateFund(
        fundDetails1.fundValue,
        fundDetails1.numSlots,
        newParams.susuValueMultiplier
      );

      await susumiPlusToken.approve(await factory.getAddress(), initialStake);
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens

      // Create the fund
      await expect(factory.createSusuFund(fundDetailsParams1)).to.emit(
        factory,
        "FundCreated"
      );

      const latestFund = await factory.latestFundCreated(owner.address);
      expect(latestFund).to.not.equal("0x0000000000000000000000000000"); // Check if the new fund is correctly registered
    });

    it("Should fail if the user already has an active fund", async function () {
      let newParams = {
        signer: user1.getAddress(),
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

      const fundDetails2 = {
        fundValue: convertWithDecimal(200, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };
      const initialStake = await factory.getStakeAmountToCreateFund(
        fundDetails2.fundValue,
        fundDetails2.numSlots,
        newParams.susuValueMultiplier
      );

      await susumiPlusToken.approve(await factory.getAddress(), initialStake);
      // await susumiPlusToken.mint(admin.address, initialStake); // Mint enough SUSU+ tokens
      const fundDetailsParams2: any = setCreationDetails(fundDetails2);

      // Create the first fund successfully
      await factory.createSusuFund(fundDetailsParams2);

      // Try to create another fund without terminating or maturing the existing one
      await expect(
        factory.createSusuFund(fundDetailsParams2)
      ).to.be.revertedWith(
        "You can not create new fund till fund has been terminated or matured."
      );
    });

    it("Should revert if a fund already exists and isn't expired", async function () {
      const fundValue = convertWithDecimal(500, 10 ** 8); //values in $
      const numSlots = 12;
      const nftMetadata = "https://example.com/metadata";
      const uniqueId = "0x";

      const fundDetails3 = {
        fundValue: convertWithDecimal(500, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };

      let intialStake = await factory.getStakeAmountToCreateFund(
        fundValue,
        12,
        1
      );
      await susumiPlusToken.approve(await factory.getAddress(), intialStake);
      const fundDetailsParams3: any = setCreationDetails(fundDetails3);
      await factory.createSusuFund(fundDetailsParams3);

      await susumiPlusToken.approve(await factory.getAddress(), intialStake);
      await expect(
        factory.createSusuFund(fundDetailsParams3)
      ).to.be.revertedWith(
        "You can not create new fund till fund has been terminated or matured."
      );
    });

    it("Should revert if fund value is out of bounds", async function () {
      const fundValue = convertWithDecimal(500000, 10 ** 8);
      const numSlots = 12;
      const nftMetadata = "https://example.com/metadata";
      const uniqueId = "0x";

      const fundDetails3 = {
        fundValue: convertWithDecimal(500000, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };

      const _fundValue = await factory.getUsdToUsdt(fundValue);
      let intialStake = await factory.getStakeAmountToCreateFund(
        _fundValue,
        12,
        1
      );
      await susumiPlusToken.approve(await factory.getAddress(), intialStake);
      const fundDetailsParams3: any = setCreationDetails(fundDetails3);
      await expect(
        factory.createSusuFund(fundDetailsParams3)
      ).to.be.revertedWith(
        "Fund value must be the range of minimum  and maximum threshold."
      );
    });

    it("Should revert if user doesn't have enough SUSU+ balance", async function () {
      const fundValue = convertWithDecimal(500, 10 ** 8);
      const numSlots = 12;
      const nftMetadata = "https://example.com/metadata";
      const uniqueId = "0x";

      const fundDetails3 = {
        fundValue: convertWithDecimal(500, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
        numSlots: 12,
        nftMetadata: "ipfs://sample-nft",
        uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
        basicSusuFundAddress: zeroAddress,
      };

      // const _fundValue = await factory.getUsdToUsdt(fundValue);
      let intialStake = await factory.getStakeAmountToCreateFund(
        fundValue,
        12,
        1
      );

      const fundDetailsParams3: any = setCreationDetails(fundDetails3);
      await susumiPlusToken
        .connect(user1)
        .approve(await factory.getAddress(), intialStake);
      // User doesn't have enough SUSU+ tokens for staking
      await expect(
        factory.connect(user1).createSusuFund(fundDetails3)
      ).to.be.revertedWith("User does't have enough SUSU+ token");
    });
  });

  describe("stake calculations", async () => {
    it("Should correctly calculate stake amount", async () => {
      const fundValue = convertWithDecimal(120, 10 ** 8);
      const numSlots = 12;
      const multiplier = 1;

      const fundValueInUSDT = await factory.getUsdToUsdt(fundValue);

      const expectedStake = await factory.getStakeAmountToCreateFund(
        fundValue,
        numSlots,
        multiplier
      );
      expect(expectedStake).to.equal(convertWithDecimal(10000, 10 ** 18));
    });
  });

  describe("Update Key Fund Parameters", function () {
    it("Should allow the admin to update key fund parameters", async function () {
      const newParams = {
        minFundValue: convertWithDecimal(20, 10 ** 6), //ethers.utils.parseUnits("20", 6),
        maxFundValue: convertWithDecimal(1000, 10 ** 6), //ethers.utils.parseUnits("1000", 6),
        minSlots: 10,
        maxSlots: 20,
        tenor: 60 * 60 * 24 * 30,
        vestingDays: 60 * 60 * 24 * 30,
        susuValueMultiplier: 2,
        platformFeePercentage: 5,
        isNftRequired: false,
        isEnable: true,
      };
      await expect(factory.setKeyFundParmas(newParams))
        .to.emit(factory, "KeyFundParamsUpdated")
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
          factory.getAddress(), // factoryAddress
          newParams.isNftRequired // Expected isNftRequired
        );
    });

    it("Should prevent non-admins from updating key fund parameters", async function () {
      const newParams = {
        signer: user1.getAddress(),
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
      await expect(factory.connect(user1).setKeyFundParmas(newParams)).to.be
        .reverted;
    });
  });
  describe("Enable/Disable Fund", () => {
    it("Should allow the admin to enable or disable the fund", async function () {
      // Initially, isEnable is assumed to be true
      let fundParams = await factory.keyFundParams();
      expect(fundParams.isEnable).to.be.true;

      // Disable the fund
      await factory.enableOrDisableFund();
      fundParams = await factory.keyFundParams();
      expect(fundParams.isEnable).to.be.false; // Should now be false

      // Enable the fund again
      await factory.enableOrDisableFund();
      fundParams = await factory.keyFundParams();
      expect(fundParams.isEnable).to.be.true; // Should now be true again
    });
  });

  describe("Update key Fund parame", async () => {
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

      await expect(factory.setKeyFundParmas(newParams))
        .to.emit(factory, "KeyFundParamsUpdated")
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
          await factory.getAddress(), // factoryAddress
          newParams.isNftRequired // Expected isNftRequired
        );

      // Verify that the keyFundParams struct is updated with the correct values
      const updatedParams = await factory.keyFundParams();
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
    it("Should revert if minFundValue is zero", async function () {
      const newParams = {
        signer: user1.getAddress(),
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
      const invalidParams = { ...newParams, minFundValue: 0 };

      await expect(factory.setKeyFundParmas(invalidParams)).to.be.revertedWith(
        "Minimum Fund Value must be greater than zero"
      );
    });

    it("Should revert if maxFundValue is less than minFundValue", async function () {
      const newParams = {
        signer: user1.getAddress(),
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
      const invalidParams = {
        ...newParams,
        minFundValue: convertWithDecimal(100, 10 ** 8), //ethers.utils.parseUnits("100", 6),
        maxFundValue: convertWithDecimal(50, 10 ** 8), //ethers.utils.parseUnits("50", 6),
      };

      await expect(factory.setKeyFundParmas(invalidParams)).to.be.revertedWith(
        "Maximum Fund Value must be greater than or equal to Fund Value"
      );
    });

    it("Should revert if minSlots is zero", async function () {
      const newParams = {
        signer: user1.getAddress(),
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
      const invalidParams = { ...newParams, minSlots: 0 };

      await expect(factory.setKeyFundParmas(invalidParams)).to.be.revertedWith(
        "Minimum slots must be greater than zero"
      );
    });
    it("Should revert if maxSlots is less than minSlots", async function () {
      const newParams = {
        signer: user1.getAddress(),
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
      const invalidParams = { ...newParams, minSlots: 20, maxSlots: 10 };

      await expect(factory.setKeyFundParmas(invalidParams)).to.be.revertedWith(
        "Maximum slots must be greater than or equal to minimum slots"
      );
    });

    it("Should revert if tenor is zero", async function () {
      const newParams = {
        signer: user1.getAddress(),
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
      const invalidParams = { ...newParams, tenor: 0 };

      await expect(factory.setKeyFundParmas(invalidParams)).to.be.revertedWith(
        "Minimum tenor must be greater than zero"
      );
    });

    it("Should revert if vestingDays is negative", async function () {
      const newParams = {
        signer: user1.getAddress(),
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
      // Solidity does not allow negative integers directly, but let's assume that it could be set to an invalid value
      const invalidParams = { ...newParams, vestingDays: 0 };

      await expect(factory.setKeyFundParmas(invalidParams)).to.be.revertedWith(
        "Minimum tenor must be greater than zero"
      );
    });

    // it.only("Should revert if platformFeePercentage is negative", async function () {
    //   // Solidity doesn't allow negative integers, but you can simulate it for invalid values
    //   const invalidParams = { ...newParams, platformFeePercentage: -1 };

    //   await expect(factory.setKeyFundParmas(invalidParams)).to.be.revertedWith(
    //     "Platform Fee percentage must be greater than or equal to zero"
    //   );
    // });

    it("Should prevent non-admins from updating key fund parameters", async function () {
      const newParams = {
        signer: user1.getAddress(),
        minFundValue: convertWithDecimal(20, 10 ** 8), //ethers.utils.parseUnits("20", 6), // 20 USDT
        maxFundValue: convertWithDecimal(10000, 10 ** 8), //ethers.utils.parseUnits("1000", 6), // 1000 USDT
        minSlots: 10,
        maxSlots: 20,
        tenor: 60 * 60 * 24 * 30,
        vestingDays: 60 * 60 * 24 * 30,
        susuValueMultiplier: 2,
        platformFeePercentage: 5,
        isNftRequired: false,
        isEnable: true,
      };

      // Attempt to call setKeyFundParams with a non-admin account
      await expect(factory.connect(user1).setKeyFundParmas(newParams)).to.be
        .reverted;
    });
  });
});
