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

  // //Deploy basic susufund contract
  // basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
  // let contract12 = await basicSusuFund.waitForDeployment;
  // console.log("basicSusuFund", await basicSusuFund.getAddress());

  //Deploy SUSUMI PLUS Token
  // susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
  //   await usdt.getAddress(),
  //   await centralRegistry.getAddress()
  // );
  susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
    "0x6FcE6C9c4d1f5a48985938dfE305A06586543F0E"
  );
  let contract2 = await susumiPlusToken.waitForDeployment();
  await sleep(5000);
  let blockNumber2 = await(
    await contract2.deploymentTransaction()
  )?.blockNumber;
  console.log("susumiPlusToken Contract:", await susumiPlusToken.getAddress());
  console.log("susumiPlusToken blocknumber", blockNumber2?.toString());

  // //Deploy BASICSUSUFUND FACTORY CONTRACT
  // basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).deploy(
  //   await susumiPlusToken.getAddress(),
  //   await centralRegistry.getAddress(),
  //   await usdt.getAddress()
  // );
  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
    "0x17978840cAaDb48E807Cfe2ED63abe79E6353D0B"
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
    "0xF97a26a4E37E7524f58A3BbDEA6CC12d788C045D"
  );
  let contract4 = await investor.deploymentTransaction();

  let blockNumber4 = await(
    await contract3.deploymentTransaction()
  )?.blockNumber;
  console.log("investor Contract:", await investor.getAddress());
  console.log("investor blocknumber", blockNumber4?.toString());

  // // basicSusuFund = await new BasicSusuFund__factory().attach(
  // //   "0x9592e544BebF95E0bc43F7216421660546f2149d"
  // // // );
  // //   console.log("basicSusuFund", await basicSusuFund.getAddress());

  //   await basicSusuFund.donate(convertWithDecimal(10, 10 ** 6))
  //   console.log("donated");
   await sleep(5000);
  // await susumiPlusToken
  //   .connect(owner)
  //   .approve(
  //     await basicSusuFundFactory.getAddress(),
  //     convertWithDecimal(10000000000000000000000, 10 ** 18)
  //   );
  //  await sleep(5000);
  console.log("approval done");

  await basicSusuFundFactory
    .connect(owner)
    .createSusuFund(
      convertWithDecimal(30, 10 ** 8),
      12,
      "vikas",
      "0x66e3d01444aa27cbe68f9cb5"
    );

  console.log("fuind created");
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
