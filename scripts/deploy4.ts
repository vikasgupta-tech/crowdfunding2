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
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { ethers } from "hardhat";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
// import { convertWithDecimal } from "../test/utilities/utilities";
import fs from "fs";
import { convertWithDecimal } from "../test/utilities/utilities";
const hre = require("hardhat");

let centralRegistry: CentralRegistry;
let susumiPlusToken: SusumiPlusToken;
let basicSusuFundFactory: BasicSusuFundFactory;
let basicSusuFund: BasicSusuFund;
let susu1: BasicSusuFund;
let investor: InvestorPanel;
let usdt: TOKEN;
let owner: SignerWithAddress;
let proxy: OwnedUpgradeabilityProxy;

async function main() {
  await extractAbi();
  console.log("Deployment Started..");

  [owner] = await ethers.getSigners();

  function sleep(ms: any) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  // *****************Deploy USDT token *****************************

  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
    "0x4F15e10329a631830C956B32fD3036F007D551e1"
  );
  susu1 = await new BasicSusuFund__factory(owner).attach(
    "0xf28017cbe615ceae060ee7cceea505af2b577e5c"
  );

  //Lets get values of donaroe create susu fund values
  const result = await basicSusuFundFactory
    .connect(owner)
    .getDonatorStakeAmountToCreateFund(
      convertWithDecimal(15, 10 ** 8),
      3,
      1,
      "0xf28017cbe615ceae060ee7cceea505af2b577e5c"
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

  // // //Lets relaunch fund
  // await susu1.connect(owner).reLaunchFund();
  // console.log("fund relaunch");

  // //Lets terminate fund
  // await susu1.connect(owner).terminateFund();
  // console.log("fund terminated");

  //lets donator withdrawa USDT
  // await susu1.connect(owner).donatorWithdrawUSDT();
  // console.log("donator withdraw usdt")

  //Lets creator withdraw SUUStoken
  // await susu1.connect(owner).creatorWithdrawSUSUToken();
  // console.log("Creator withdraw susu token");
  //   await usdt
  //     .connect(owner)
  //     .approve(await susu1.getAddress(), convertWithDecimal(100000, 10 ** 6));

  //   await sleep(5000);
  //   console.log("Approval done");
  //   await susu1.connect(owner).donate(await susu1.slotValue());
  //   console.log("donate done");

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await usdt.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: ["USDT", "USDT", 6],

    //Path of your main contract.
    contract: "contracts/Token.sol:TOKEN",
  });

  console.log("USDT contract verify");

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await centralRegistry.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [],

    //Path of your main contract.
    contract: "contracts/CentralRegistry.sol:CentralRegistry",
  });

  console.log("Central registry contract verify");

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await susumiPlusToken.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [
      await usdt.getAddress(),
      await centralRegistry.getAddress(),
    ],

    //Path of your main contract.
    contract: "contracts/SusumiPlusToken.sol:SusumiPlusToken",
  });

  console.log("SUSUMI PLUS TOKEN VERIFY");

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await basicSusuFundFactory.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [],

    //Path of your main contract.
    contract: "contracts/BasicSusuFundFactory.sol:BasicSusuFundFactory",
  });

  console.log("Basic susuFundfactory contract verify");

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await proxy.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [],

    //Path of your main contract.
    contract:
      "contracts/upgradibility/OwnedUpgradeabilityProxy.sol:OwnedUpgradeabilityProxy",
  });
  console.log("proxy  contract verify");

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await investor.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [
      await susumiPlusToken.getAddress(),
      await usdt.getAddress(),
    ],

    //Path of your main contract.
    contract: "contracts/InvestorPanel.sol:InvestorPanel",
  });
  console.log("Investor Panel contract verify");

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await basicSusuFund.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [],

    //Path of your main contract.
    contract: "contracts/BasicSusuFund.sol:BasicSusuFund",
  });
  console.log("BasicSusuFund contract verify");
}

// ABI Extraction
var extractAbi = async () => {
  const mainFolder = "artifacts/contracts/";
  fs.readdirSync(mainFolder).forEach((folder) => {
    if (folder.includes(".sol")) {
      const absolutePath = mainFolder + folder + "/";

      fs.readdirSync(absolutePath).forEach((file: any) => {
        if (!file.includes(".dbg.json")) {
          const finalPath = absolutePath + file;
          const parentDirectory = __dirname.substr(
            0,
            __dirname.lastIndexOf("/")
          );
          const abiFolder = parentDirectory + "/abis";

          try {
            if (!fs.existsSync(abiFolder)) {
              fs.mkdirSync(abiFolder);
            }
          } catch (err) {
            console.error(err);
          }

          let data: any = fs.readFileSync(finalPath);

          fs.writeFileSync(
            `abis/${file}`,
            JSON.stringify(JSON.parse(data).abi)
          );
        }
      });
    }
  });
};
-main()
  .then(async () => {
    // await extractAbi();
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
//npx hardhat run --network testnet scripts/deploy.ts

//npx hardhat run --network polygonAmoy scripts/deploy.ts
