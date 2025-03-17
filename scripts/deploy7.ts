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
    data.nftId,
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
  // investor = await new InvestorPanel__factory(owner).deploy();
  investor = await new InvestorPanel__factory(owner).attach(
    "0x82bA0CF26b7331f93cEB13EfcAC7e73528593ca9"
  );
  console.log("Investor", await investor.getAddress());

  //**************Deploy susumi plus token *********************** */
  // susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
  //   await usdt.getAddress(),
  //   await centralRegistry.getAddress(),
  //   await swap.getAddress()
  // );
  susumiPlusToken = await new SusumiPlusToken__factory(owner).attach(
    "0x34c2fa91ff59368A8895B9BeB9F5d25838e02099"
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
    "0x5902De37E44Fd599611c1EcF18e76D70be536A91"
  );
  let investProxy = await proxy.waitForDeployment();
  await sleep(5000);
  let investorProxyContractNumber = await (
    await proxy.deploymentTransaction()
  )?.blockNumber;
  console.log("proxy contract deployed ", await investProxy.getAddress());
  console.log("proxy contract blocknumber", investProxy?.toString());
  await sleep(5000);

  // //   //Upgrade investor contract

  // await sleep(5000);
  // const InitializeData =
  //   new InvestorPanel__factory().interface.encodeFunctionData("initialize", [
  //     await usdt.getAddress(), //Usdt address
  //     await centralRegistry.getAddress(), //central registery adddress
  //     await owner.getAddress(),
  //   ]);
  // await sleep(5000);
  // // console.log("InitializeData1", InitializeData);
  // await proxy.upgradeToAndCall(await investor.getAddress(), InitializeData);

  // console.log("upgrade done in investor proxy");
  // await proxy.upgradeTo(await investor.getAddress());
  // console.log("done");

  investorProxyContract = await new InvestorPanel__factory(owner).attach(
    await proxy.getAddress()
  );

  //   investorProxyContract = await new InvestorPanel__factory(owner).attach(
  //     "0x54B0B6Fe89BD80c5eC4B0183B5f2eEBcA4ee3F69"
  //   );
  console.log("investor Contract:", await investorProxyContract.getAddress());
  console.log("investor blocknumber");

  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
    "0xc295bFc64bE2A4ab24F1bBeE08B5A78b2457f081"
  );

  await investorProxyContract.setFacotryContract(
    await basicSusuFundFactory.getAddress()
  );
  console.log("set factory contract in investor panel contract");

  await basicSusuFundFactory
    .connect(owner)
    .updateInvestorPanelWalletAddress(await investorProxyContract.getAddress());

  console.log("set investor panel contract in factory contract");

  //Lets provide allownences to the investor contract

  // await susumiPlusToken.approve(
  //   await proxy.getAddress(),
  //   convertWithDecimal(10000000, 10 ** 18)
  // );
  // console.log("approval done");

  //   await investorProxyContract.stake(convertWithDecimal(1000, 10 ** 18), 2);
  //   console.log("stake done");
  //   //Lets stake susu+ token in investor panel contract

  // console.log("set factory contract in investor contract");

  // await susumiPlusToken
  //   .connect(owner)
  //   .approve(
  //     await basicSusuFundFactory.getAddress(),
  //     convertWithDecimal(1000000000000, 10 ** 18)
  //   );

  // console.log("Approval done");
  // const fundDetails = {
  //   fundValue: convertWithDecimal(120, 10 ** 8), //ethers.utils.parseUnits("100", 6), // 100 USDT
  //   numSlots: 1,
  //   nftId: 1,
  //   nftMetadata:
  //     "https://plum-ready-anteater-147.mypinata.cloud/ipfs/bafybeicerw4kbj3wzzdfjweg4iy5cvbmyltwbg7skitxkqofxhsaz5jkkq/1.json",
  //   uniqueId: "0x67bc0fff2af703a538af7125", //ethers.utils.formatBytes32String("unique-id-123"),
  //   basicSusuFundAddress: zeroAddress,
  // };
  // const fundDetailsParams: any = setCreationDetails(fundDetails);

  // await basicSusuFundFactory.connect(owner).createSusuFund(fundDetailsParams);

  // console.log("Funds created");
  // // // await sleep(5000);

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

  await hre.run("verify:verify", {
    //Deployed contract address
    address: "0x429709b54F319466f761CA765189E2d0B942c17A",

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
//npx hardhat run --network testnet scripts/deploy7.ts

//npx hardhat run --network polygonAmoy scripts/deploy7.ts
