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
    "0xB1D358b70f5Fb398F3a1aBBD8680B7932Ecb3287"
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
    "0xC85B99EDE1ED1559b3AB5301e46Ae7dA3Bab04B4"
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
    "0x4235E0701a31ccBc30D25045CD7417BcC9a94fAf"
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

  // // basicSusuFund = await new BasicSusuFund__factory().attach(
  // //   "0x9592e544BebF95E0bc43F7216421660546f2149d"
  // // // );
  // //   console.log("basicSusuFund", await basicSusuFund.getAddress());

  //   await basicSusuFund.donate(convertWithDecimal(10, 10 ** 6))
  //   console.log("donated");
   await sleep(5000);
  await susumiPlusToken
    .connect(owner)
    .approve(
      await basicSusuFundFactory.getAddress(),
      convertWithDecimal(10000000000000000000000, 10 ** 18)
    );
   await sleep(5000);
  console.log("approval done");

  await basicSusuFundFactory
    .connect(owner)
    .createSusuFund(
      convertWithDecimal(30, 10 ** 8),
      12,
      "vikas",
      "0x67091b5b5b73c93281473c5c"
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
