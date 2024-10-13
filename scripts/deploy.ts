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
  // *****************Deploy USDT token *****************************
  // usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
  usdt = await new TOKEN__factory(owner).attach(
    "0x940172739b32768E73F25bBd7Bf6f413dc2aE3Ff"
  );
  // let contract11 = await usdt.waitForDeployment();
  // console.log("USDT Contract", await contract11.getAddress());
  // // //Mint USDT token
  // await usdt.mint(
  //   "0x8b5dfefd095eF2109b2989407165D92EcFAF9553",
  //   convertWithDecimal(10000000000, 10 ** 6)
  // );
  // await usdt.mint(owner.getAddress(), convertWithDecimal(10000000000, 10 ** 6));
  // await sleep(5000);

  //*********************Deploy central registory contract ********************
  // centralRegistry = await new CentralRegistry__factory(owner).deploy();
  centralRegistry = await new CentralRegistry__factory(owner).attach(
    "0xf59CA8268BaC806470a0A0B1ce5C242C54B36610"
  );
  let contract1 = await centralRegistry.waitForDeployment();
  await sleep(5000);
  let blockNumber1 = await (
    await contract1.deploymentTransaction()
  )?.blockNumber;
  console.log("centralRegistry Contract:", await centralRegistry.getAddress());
  console.log("centralRegistry blocknumber", blockNumber1?.toString());

  //********************Deploy SUSUMI PLUS Token ***************************8
  // susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
  //   await usdt.getAddress(),
  //   await centralRegistry.getAddress()
  // );
  susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
    "0x9B9c6c5109cEA4c951296222b77e2e10Bb925ee1"
  );
  let contract2 = await susumiPlusToken.waitForDeployment();
  await sleep(5000);
  let blockNumber2 = await (
    await contract2.deploymentTransaction()
  )?.blockNumber;
  console.log("susumiPlusToken Contract:", await susumiPlusToken.getAddress());
  console.log("susumiPlusToken blocknumber", blockNumber2?.toString());

  //*****************Deploy basicsusufund contract ****************************
  // basicSusuFund = await new BasicSusuFund__factory(owner).attach(
  //   "0xE88c4607118aF1bD6a5d9e8F6Dc5721C57E5C98C"
  // );
  basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
  let contract5 = await basicSusuFund.waitForDeployment();
  console.log("basicSusuFund", await basicSusuFund.getAddress());

  //******************Deploy BASICSUSUFUND FACTORY CONTRACT *********************
  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).deploy(
    await basicSusuFund.getAddress(),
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

  // **************************Deploy INVESTOR PANEL CONTRACT ********************8
  investor = await new InvestorPanel__factory(owner).deploy(
    susumiPlusToken.getAddress(),
    usdt.getAddress()
  );
  // investor = await new InvestorPanel__factory(owner).attach(
  //   "0x7b91BAE4eeaF3aBA0556E1E562D6F1E48A0753c9"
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
      await basicSusuFund.getAddress(),
      await susumiPlusToken.getAddress(),
      await centralRegistry.getAddress(),
      await usdt.getAddress(),
    ],

    //Path of your main contract.
    contract: "contracts/BasicSusuFundFactory.sol:BasicSusuFundFactory",
  });

  console.log("Basic susuFundfactory contract verify");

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

  //Lets add factory in central registry

  await sleep(5000);

  await centralRegistry
    .connect(owner)
    .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

  console.log("register factory");

  // // await sleep(5000);

  // await susumiPlusToken
  //   .connect(owner)
  //   .approve(
  //     await basicSusuFundFactory.getAddress(),
  //     convertWithDecimal(1000000000000, 10 ** 18)
  //   );

  // console.log("approval done");
  // await sleep(5000);

  // await await basicSusuFundFactory
  //   .connect(owner)
  //   .createSusuFund(
  //     convertWithDecimal(30, 10 ** 8),
  //     3,
  //     "vikas",
  //     "0x66ed3f19de4f01646d5d3808"
  //   );

  // console.log("fuind created");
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
