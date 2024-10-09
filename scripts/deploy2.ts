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
let basic1: BasicSusuFund;;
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
    "0x940172739b32768E73F25bBd7Bf6f413dc2aE3Ff"
  );
  let contract11 = await usdt.waitForDeployment();
  console.log("USDT Contract", await contract11.getAddress());
  //Mint USDT token
  //   await usdt.mint(owner.getAddress(), convertWithDecimal(10000000000, 10 ** 6));
  //   await sleep(5000);

  //Deploy central registory contract
  // centralRegistry = await new CentralRegistry__factory(owner).deploy();
  centralRegistry = await new CentralRegistry__factory(owner).attach(
    "0xb23Ddd57088E901b7424a63D1648Ae27a3F3BE71"
  );
  let contract1 = await centralRegistry.waitForDeployment();
  await sleep(5000);
  let blockNumber1 = await(
    await contract1.deploymentTransaction()
  )?.blockNumber;
  console.log("centralRegistry Contract:", await centralRegistry.getAddress());
  console.log("centralRegistry blocknumber", blockNumber1?.toString());

  //Deploy basic susufund contract
  // basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
  // let contract12 = await basicSusuFund.waitForDeployment;
  // console.log("basicSusuFund",await basicSusuFund.getAddress());

  //Deploy SUSUMI PLUS Token
  //   susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
  //     await usdt.getAddress(),
  //     await centralRegistry.getAddress()
  //   );
  susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
    "0xd6b18D90E10C47D1C6F2C7e09415935EbC6bCD72"
  );
  let contract2 = await susumiPlusToken.waitForDeployment();
  await sleep(5000);
  let blockNumber2 = await(
    await contract2.deploymentTransaction()
  )?.blockNumber;
  console.log("susumiPlusToken Contract:", await susumiPlusToken.getAddress());
  console.log("susumiPlusToken blocknumber", blockNumber2?.toString());

  basicSusuFund = await new BasicSusuFund__factory().attach(
    "0xBf516c99a4b30451f7bB35D2957a8410d3FB668A"
  );
  // basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
  // let contract5 = await basicSusuFund.waitForDeployment();
  console.log("basicSusuFund", await basicSusuFund.getAddress());

  // //Deploy BASICSUSUFUND FACTORY CONTRACT
  // basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).deploy(
  //   await basicSusuFund.getAddress(),
  //   await susumiPlusToken.getAddress(),
  //   await centralRegistry.getAddress(),
  //   await usdt.getAddress()
  // );
  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
    "0x2F352Ebb8046e100f11Ba6973df13244fC2b79ab"
  );
  let contract3 = await basicSusuFundFactory.waitForDeployment();
  await sleep(5000);
  let blockNumber3 = await(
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
    "0x7b91BAE4eeaF3aBA0556E1E562D6F1E48A0753c9"
  );
  let contract4 = await investor.deploymentTransaction();

  let blockNumber4 = await(
    await contract3.deploymentTransaction()
  )?.blockNumber;
  console.log("investor Contract:", await investor.getAddress());
  console.log("investor blocknumber", blockNumber4?.toString());
  
  await sleep(5000);
  await centralRegistry
    .connect(owner)
    .registerFactoryContract(1, await basicSusuFundFactory.getAddress());
  
  await sleep(5000);

  console.log("register factory");

//   await susumiPlusToken
//     .connect(owner)
//     .approve(
//       await basicSusuFundFactory.getAddress(),
//       convertWithDecimal(10000000000000000, 10 ** 18)
//     );
  

//   console.log("approval done");
//  await sleep(5000);
//   await basicSusuFundFactory
//     .connect(owner)
//     .createSusuFund(
//       convertWithDecimal(30, 10 ** 8),
//       3,
//       "vikas",
//       "0x66ed3f19de4f01646d5d3808"
//     );

//   console.log("fuind created");


  //   basic1 = await new BasicSusuFund__factory(owner).attach(
  //    "0x591b343a3a5fdf2651464Ca02dBd1D25ae42854b"
  //  );
  // await basic1.connect(owner).reLaunchFund()
   
  //  console.log("relaunch")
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

  console.log("factory  contract verify");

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
  //     convertWithDecimal(30, 10 ** 8),
  //     3,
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
