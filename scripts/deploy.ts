import {
  CentralRegistry,
  CentralRegistry__factory,
  SusumiPlusToken,
  SusumiPlusToken__factory,
  BasicSusuFundFactory,
  BasicSusuFundFactory__factory,
  InvestorPanel,
  InvestorPanel__factory,
  TOKEN,
  TOKEN__factory,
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
let investor: InvestorPanel;
let usdt: TOKEN;
let owner: SignerWithAddress;

async function main() {
  await extractAbi();
  console.log("Deployment Started..");

  [owner] = await ethers.getSigners();

  function sleep(ms: any) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  // Deploy USDT token
  usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
  // usdt = await new TOKEN__factory(owner).attach(
  //   "0xB6693ed0bCf460A0210A954Be3A2740eB18FdD5e"
  // );
  let contract11 = await usdt.waitForDeployment();
  console.log("USDT Contract", await contract11.getAddress());
  // //Mint USDT token
  await usdt.mint(owner.getAddress(), convertWithDecimal(10000000000, 10 ** 6));
  await sleep(5000);

  //Deploy central registory contract
  centralRegistry = await new CentralRegistry__factory(owner).deploy();
  //  centralRegistry = await new CentralRegistry__factory(owner).attach(
  //    "0x9e29E20b93F07B3659F0976182d880585E01f56f"
  //  );
  let contract1 = await centralRegistry.waitForDeployment();
  await sleep(5000);
  let blockNumber1 = await (
    await contract1.deploymentTransaction()
  )?.blockNumber;
  console.log("centralRegistry Contract:", await centralRegistry.getAddress());
  console.log("centralRegistry blocknumber", blockNumber1?.toString());

  //Deploy SUSUMI PLUS Token
  susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
    await usdt.getAddress(),
    await centralRegistry.getAddress()
  );
  //  susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
  //    "0x72424071Eb6464c5aF918397332d0C574c995d28"
  //  );
  let contract2 = await susumiPlusToken.waitForDeployment();
  await sleep(5000);
  let blockNumber2 = await (
    await contract2.deploymentTransaction()
  )?.blockNumber;
  console.log("susumiPlusToken Contract:", await susumiPlusToken.getAddress());
  console.log("susumiPlusToken blocknumber", blockNumber2?.toString());

  //Deploy BASICSUSUFUND FACTORY CONTRACT
  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).deploy(
    await susumiPlusToken.getAddress(),
    await centralRegistry.getAddress(),
    await usdt.getAddress()
  );
  let contract3 = await basicSusuFundFactory.waitForDeployment();
  await sleep(5000);
  let blockNumber3 = await (
    await contract3.deploymentTransaction()
  )?.blockNumber;
  console.log(
    "basicSusuFundFactory Contract:",
    await basicSusuFundFactory.getAddress()
  );
  console.log("basicSusuFundFactory blocknumber", blockNumber3?.toString());

  //Deploy INVESTOR PANEL CONTRACT
  investor = await new InvestorPanel__factory(owner).deploy(
    susumiPlusToken.getAddress(),
    usdt.getAddress()
  );
  // investor = await new InvestorPanel__factory(owner).attach(
  //   "0xbfb4C0dA0B8c22d54480bf60CD1F121267C2AA61"
  // );
  let contract4 = await investor.deploymentTransaction();

  let blockNumber4 = await (
    await contract3.deploymentTransaction()
  )?.blockNumber;
  console.log("investor Contract:", await investor.getAddress());
  console.log("investor blocknumber", blockNumber4?.toString());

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
    constructorArguments: [
      await susumiPlusToken.getAddress(),
      await centralRegistry.getAddress(),
      await usdt.getAddress(),
    ],

    //Path of your main contract.
    contract: "contracts/BasicSusuFundFactory.sol:BasicSusuFundFactory",
  });

  console.log("Basic susuFundfactort contract verify");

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

  //Lets add factory in central registry

  await sleep(5000);

  await centralRegistry
    .connect(owner)
    .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

  console.log("register factory");

  await sleep(5000);

  await susumiPlusToken
    .connect(owner)
    .approve(
      await basicSusuFundFactory.getAddress(),
      convertWithDecimal(10000000000, 10 ** 18)
    );

  console.log("approval done");
  await sleep(5000);

  await await basicSusuFundFactory
    .connect(owner)
    .createSusuFund(
      convertWithDecimal(120, 10 ** 8),
      12,
      "vikas",
      "0x66e3d01444aa27cbe68f9cb5"
    );

  console.log("fuind created");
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
