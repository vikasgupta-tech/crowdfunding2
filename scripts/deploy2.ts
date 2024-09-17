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
  console.log("Deployment Started..");

  [owner] = await ethers.getSigners();

  function sleep(ms: any) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  // Deploy USDT token
  // usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
  usdt = await new TOKEN__factory(owner).attach(
    "0x274501bc4A35295A4B89a6345957a843e8F05e27"
  );
  let contract11 = await usdt.waitForDeployment();
  console.log("USDT Contract", await contract11.getAddress());
  //Mint USDT token
  //   await usdt.mint(owner.getAddress(), convertWithDecimal(10000000000, 10 ** 6));
  //   await sleep(5000);

  //Deploy central registory contract
  // centralRegistry = await new CentralRegistry__factory(owner).deploy();
  centralRegistry = await new CentralRegistry__factory(owner).attach(
    "0xDaFF0b9f6Ff2bB5A5e9EA72c17DCeAF1A0C2c3fD"
  );
  let contract1 = await centralRegistry.waitForDeployment();
  await sleep(5000);
  let blockNumber1 = await (
    await contract1.deploymentTransaction()
  )?.blockNumber;
  console.log("centralRegistry Contract:", await centralRegistry.getAddress());
  console.log("centralRegistry blocknumber", blockNumber1?.toString());

  //Deploy SUSUMI PLUS Token
  //   susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
  //     await usdt.getAddress(),
  //     await centralRegistry.getAddress()
  //   );
  susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
    "0x5C7Ec80B900FD2F4C43E2Aa3FC7A339BE45FaB42"
  );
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
  // basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
  //   "0xCCd05482eAbe3265BE3C10470BC3CFb43F9dE3ad"
  // );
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
  //   investor = await new InvestorPanel__factory(owner).deploy(
  //     susumiPlusToken.getAddress(),
  //     usdt.getAddress()
  //   );

  investor = await new InvestorPanel__factory(owner).attach(
    "0x5Ad7dFD54207bf0410e26b7fBe2782CAf6Ee1ebd"
  );
  let contract4 = await investor.deploymentTransaction();

  let blockNumber4 = await (
    await contract3.deploymentTransaction()
  )?.blockNumber;
  console.log("investor Contract:", await investor.getAddress());
  console.log("investor blocknumber", blockNumber4?.toString());


  await centralRegistry
    .connect(owner)
    .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

  // console.log("register factory");

  // await susumiPlusToken
  //   .connect(owner)
  //   .approve(
  //     await basicSusuFundFactory.getAddress(),
  //     convertWithDecimal(10000000000000000, 10 ** 18)
  //   );

  // console.log("approval done");

  // await basicSusuFundFactory
  //   .connect(owner)
  //   .createSusuFund(convertWithDecimal(20, 10 ** 6), 12, "vikas", "0x");

  // console.log("fuind created");

    // await hre.run("verify:verify", {
    //   //Deployed contract address
    //   address: await usdt.getAddress(),

    //   //Pass arguments as string and comma seprated values
    //   constructorArguments: ["USDT", "USDT", 6],

    //   //Path of your main contract.
    //   contract: "contracts/Token.sol:TOKEN",
    // });

    // console.log("USDT contract verify");

    // await hre.run("verify:verify", {
    //   //Deployed contract address
    //   address:(await  centralRegistry.getAddress()),

    //   //Pass arguments as string and comma seprated values
    //   constructorArguments: [],

    //   //Path of your main contract.
    //   contract: "contracts/CentralRegistry.sol:CentralRegistry",
    // });

  // console.log("Central registry contract verify");

  // await hre.run("verify:verify", {
  //   //Deployed contract address
  //   address: await susumiPlusToken.getAddress(),

  //   //Pass arguments as string and comma seprated values
  //   constructorArguments: [
  //     await usdt.getAddress(),
  //     await centralRegistry.getAddress(),
  //   ],

  //   //Path of your main contract.
  //   contract: "contracts/SusumiPlusToken.sol:SusumiPlusToken",
  // });

  // console.log("SUSUMI PLUS TOKEN VERIFY");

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

  // await hre.run("verify:verify", {
  //   //Deployed contract address
  //   address: await investor.getAddress(),

  //   //Pass arguments as string and comma seprated values
  //   constructorArguments: [( await susumiPlusToken.getAddress()),(await usdt.getAddress())],

  //   //Path of your main contract.
  //   contract: "contracts/InvestorPanel.sol:InvestorPanel",
  // });
  // console.log("Investor Panel contract verify");

  // await centralRegistry
  //   .connect(owner)
  //   .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

  // console.log("register factory");

  // await susumiPlusToken
  //   .connect(owner)
  //   .approve(
  //     await basicSusuFundFactory.getAddress(),
  //     convertWithDecimal(10000000000000000000000, 10 ** 18)
  //   );

  // console.log("approval done");

  // await basicSusuFundFactory
  //   .connect(owner)
  //   .createSusuFund(
  //     convertWithDecimal(20, 10 ** 6),
  //     12,
  //     "vikas",
  //     "0x66e3d01444aa27cbe68f9cb5"
  //   );

  // console.log("fuind created");
}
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
