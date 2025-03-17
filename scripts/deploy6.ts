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
  SusumiNFT,
  SusumiNFT__factory,
  TOKEN,
  TOKEN__factory,
  Swapping,
  Swapping__factory,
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
let investorProxyContract: InvestorPanel;
let investor: InvestorPanel;
let swap: Swapping;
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
  // usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);
  usdt = await new TOKEN__factory(owner).attach(
    "0x87ea67Fbb7C22a0782De776C185D5644C43C05Fa"
  );
  let contract11 = await usdt.waitForDeployment();
  console.log("USDT Contract", await contract11.getAddress());

  //***************  Deploy central registry contract ********** */

  // centralRegistry = await new CentralRegistry__factory(owner).deploy();
  centralRegistry = await new CentralRegistry__factory(owner).attach(
    "0x21E80d0311B6b35972907Ec884fb1e7d48e401F5"
  );
  let contract1 = await centralRegistry.waitForDeployment();
  await sleep(5000);
  let blockNumber1 = await (
    await contract1.deploymentTransaction()
  )?.blockNumber;
  console.log("centralRegistry Contract:", await centralRegistry.getAddress());
  console.log("centralRegistry blocknumber", blockNumber1?.toString());

  // **************************Deploy INVESTOR PANEL CONTRACT ********************8
  // investor = await new InvestorPanel__factory(owner).deploy(
  //   await usdt.getAddress(),  //Usdt address
  //   "0x21e80d0311b6b35972907ec884fb1e7d48e401f5" // Central registry
  // );

  //**************Deploy susumi plus token *********************** */
  // susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
  //   await usdt.getAddress(),
  //   await centralRegistry.getAddress(),
  //   await swap.getAddress()
  // );
  susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
    "0x9953c3C080F7A6AC70D257e9e254e25092f8c55B"
  );
  let contract2 = await susumiPlusToken.waitForDeployment();
  await sleep(5000);
  let blockNumber2 = await (
    await contract2.deploymentTransaction()
  )?.blockNumber;
  console.log("susumiPlusToken Contract:", await susumiPlusToken.getAddress());
  console.log("susumiPlusToken blocknumber", blockNumber2?.toString());

  //****************Deploy INVESTOR PANEL PROXY CONTRACT ******************************//

  // proxy = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
  proxy = await new OwnedUpgradeabilityProxy__factory(owner).attach(
    "0x54B0B6Fe89BD80c5eC4B0183B5f2eEBcA4ee3F69"
  );
  let investProxy = await proxy.waitForDeployment();
  await sleep(5000);
  let investorProxyContractNumber = await (
    await proxy.deploymentTransaction()
  )?.blockNumber;
  console.log("proxy contract deployed ", await investProxy.getAddress());
  console.log("proxy contract blocknumber", investProxy?.toString());
  await sleep(5000);

  //Upgrade investor contract

  // await sleep(5000);
  // const InitializeData =
  //   new InvestorPanel__factory().interface.encodeFunctionData("initialize", [
  //     await usdt.getAddress(), //Usdt address
  //     await centralRegistry.getAddress(), //central registery adddress
  //     await owner.getAddress(),
  //   ]);
  // await sleep(5000);
  // // console.log("InitializeData1", InitializeData1);
  // // await proxy.upgradeTo(await basicSusuFundFactory.getAddress());
  // await proxy.upgradeToAndCall(await investor.getAddress(), InitializeData);

  // console.log("upgrade done in investor proxy");

  // investorProxyContract = await new InvestorPanel__factory(owner).attach(
  //   await proxy.getAddress()
  // );

  investorProxyContract = await new InvestorPanel__factory(owner).attach(
    "0x54B0B6Fe89BD80c5eC4B0183B5f2eEBcA4ee3F69"
  );
  console.log("investor Contract:", await investorProxyContract.getAddress());
  console.log("investor blocknumber");

  // await investor.setFacotryContract(
  //   "0x3eB500214E2bc64F9C83E68B00e9C9D4D460D493"
  // );
  // console.log("set factory contract");

  //Lets provide allownences to the investor contract

  // await susumiPlusToken.approve(
  //   await proxy.getAddress(),
  //   convertWithDecimal(10000000, 10 ** 18)
  // );
  // console.log("approval done");

  // await investorProxyContract.stake(convertWithDecimal(1000, 10 ** 18), 2);
  //   console.log("stake done")
  //Lets stake susu+ token in investor panel contract

  await sleep(5000);

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await investor.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [],

    //Path of your main contract.
    contract: "contracts/InvestorPanel.sol:InvestorPanel",
  });
  console.log("Investor Panel contract verify");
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
