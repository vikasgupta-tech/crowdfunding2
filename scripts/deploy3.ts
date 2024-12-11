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
  OwnedUpgradeabilityProxy,
  OwnedUpgradeabilityProxy__factory,
  TOKEN,
  TOKEN__factory,
} from "../typechain";
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { ethers } from "hardhat";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
// import { convertWithDecimal } from "../test/utilities/utilities";
import fs from "fs";
import { convertWithDecimal, zeroAddress } from "../test/utilities/utilities";
const hre = require("hardhat");

let centralRegistry: CentralRegistry;
let susumiPlusToken: SusumiPlusToken;
let basicSusuFundFactory: BasicSusuFundFactory;
let proxy: OwnedUpgradeabilityProxy;
let basicSusuFund: BasicSusuFund;
let investor: InvestorPanel;
let usdt: TOKEN;
let owner: SignerWithAddress;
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
async function main() {
  await extractAbi();
  console.log("Deployment Started..");

  [owner] = await ethers.getSigners();

  function sleep(ms: any) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  // *****************Deploy USDT token *****************************
  //BSC teestnet usdt address ----0x940172739b32768E73F25bBd7Bf6f413dc2aE3Ff
  //Amoy testnet usdt address ----0x87ea67Fbb7C22a0782De776C185D5644C43C05Fa
  usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
  // usdt = await new TOKEN__factory(owner).attach(
  //   "0x87ea67Fbb7C22a0782De776C185D5644C43C05Fa"
  // );
  let contract11 = await usdt.waitForDeployment();
  console.log("USDT Contract", await contract11.getAddress());
  // // //Mint USDT token
  // await usdt.mint(
  //   "0x8b5dfefd095eF2109b2989407165D92EcFAF9553",
  //   convertWithDecimal(10000000000, 10 ** 6)
  // );
  // await usdt.mint(owner.getAddress(), convertWithDecimal(10000000000, 10 ** 6));
  // await sleep(5000);

  //*********************Deploy central registory contract ********************
  centralRegistry = await new CentralRegistry__factory(owner).deploy();
  // centralRegistry = await new CentralRegistry__factory(owner).attach(
  //   "0x21E80d0311B6b35972907Ec884fb1e7d48e401F5"
  // );
  let contract1 = await centralRegistry.waitForDeployment();
  await sleep(5000);
  let blockNumber1 = await (
    await contract1.deploymentTransaction()
  )?.blockNumber;
  console.log("centralRegistry Contract:", await centralRegistry.getAddress());
  console.log("centralRegistry blocknumber", blockNumber1?.toString());

  //********************Deploy SUSUMI PLUS Token ***************************8
  susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
    await usdt.getAddress(),
    await centralRegistry.getAddress()
  );
  // susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
  //   "0x025a94fAA2684C7750D21EEDCf44d6b917E9B56c"
  // );
  let contract2 = await susumiPlusToken.waitForDeployment();
  await sleep(5000);
  let blockNumber2 = await (
    await contract2.deploymentTransaction()
  )?.blockNumber;
  console.log("susumiPlusToken Contract:", await susumiPlusToken.getAddress());
  console.log("susumiPlusToken blocknumber", blockNumber2?.toString());

  //*****************Deploy basicsusufund contract ****************************
  // basicSusuFund = await new BasicSusuFund__factory(owner).attach(
  //   "0x4977df48968BF2157f36855E7de926B6b18061de"
  // );
  basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
  let contract5 = await basicSusuFund.waitForDeployment();
  console.log("basicSusuFund", await basicSusuFund.getAddress());

  //******************Deploy BASICSUSUFUND FACTORY CONTRACT *********************
  //Deploy proxy contract of facotry contract
  // proxy = await new OwnedUpgradeabilityProxy__factory(owner).attach(
  //   "0x22E969B5f0b8Cd2BccC1f2f4aC3aA6D23A844311"
  // );
  proxy = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
  let proxyContract = await proxy.waitForDeployment();
  console.log("proxy contract deployed ", await proxy.getAddress());

  // //Deploy BASICSUSUFUND FACTORY CONTRACT
  //   basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
  //     "0xC8f10a71bB4A810615F37dDF835339534a4A1393"
  //   );
  basicSusuFundFactory = await new BasicSusuFundFactory__factory(
    owner
  ).deploy();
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

  await basicSusuFundFactory.initialize(
    await basicSusuFund.getAddress(),
    await susumiPlusToken.getAddress(),
    await centralRegistry.getAddress(),
    await usdt.getAddress(),
    await owner.getAddress()
  );

  console.log("ddddddddddddddddddddddddhhhhhhhhhhhhhhhhhhhhhhhhhhh");

  const InitializeData1 =
    new BasicSusuFundFactory__factory().interface.encodeFunctionData(
      "initialize",
      [
        await basicSusuFund.getAddress(),
        await susumiPlusToken.getAddress(),
        await centralRegistry.getAddress(),
        await usdt.getAddress(),
        await owner.getAddress(),
      ]
    );
   console.log("InitializeData1", InitializeData1);
  //   await proxy1.upgradeTo(await basicSusuFundFactory2.getAddress());
  await proxy.connect(owner).upgradeToAndCall(
     basicSusuFundFactory.getAddress(),
    InitializeData1
  );

  console.log("upgrade done");

  // **************************Deploy INVESTOR PANEL CONTRACT ********************8
  // investor = await new InvestorPanel__factory(owner).deploy(
  //   susumiPlusToken.getAddress(),
  //   usdt.getAddress()
  // );
  investor = await new InvestorPanel__factory(owner).attach(
    "0x36c80DE62d8e64110a7FBA0EA2deF1634b0af098"
  );
  let contract4 = await investor.deploymentTransaction();

  let blockNumber4 = await (
    await contract3.deploymentTransaction()
  )?.blockNumber;
  console.log("investor Contract:", await investor.getAddress());
  console.log("investor blocknumber", blockNumber4?.toString());

  await sleep(5000);

  await centralRegistry
    .connect(owner)
    .registerFactoryContract(1, await basicSusuFundFactory.getAddress());

  console.log("register factory");

  // const fundDetails = {
  //   fundValue: convertWithDecimal(30, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
  //   numSlots: 3,
  //   nftMetadata: "ipfs://sample-nft",
  //   uniqueId: "0x", //ethers.utils.formatBytes32String("unique-id-123"),
  //   basicSusuFundAddress: zeroAddress,
  // };
  // const fundDetailsParams: any = setCreationDetails(fundDetails);
  // // // await sleep(5000);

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
  //   .createSusuFund(fundDetailsParams);

  // console.log("fund created");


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
