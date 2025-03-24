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
let proxy2: OwnedUpgradeabilityProxy;
let investorProxyContract: InvestorPanel;
let investor: InvestorPanel;
let basicSusuFund: BasicSusuFund;
let proxyFactory: BasicSusuFundFactory;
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
  // // //Mint USDT token
  // await usdt.mint(
  //   "0x8b5dfefd095eF2109b2989407165D92EcFAF9553",
  //   convertWithDecimal(10000000000, 10 ** 6)
  // );
  // await usdt.mint(owner.getAddress(), convertWithDecimal(10000000000, 10 ** 6));
  // await sleep(5000);

  //***************Deploy swappping contract ***************************** */
  swap = await new Swapping__factory(owner).attach(
    "0x00bAbE2DE55B85300D60e4308E2dbbb1c8DFcA31"
  );
  // swap = await new Swapping__factory(owner).deploy();
  let swapContract = await swap.waitForDeployment();
  await sleep(5000);
  let SwapBlockNumber2 = await (
    await swapContract.deploymentTransaction()
  )?.blockNumber;
  console.log("swaping Contract:", await swap.getAddress());
  console.log("swapping blocknumber", SwapBlockNumber2?.toString());

  //*********************Deploy central registory contract ********************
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

  // // **************************Deploy INVESTOR PANEL CONTRACT ********************8
  // investor = await new InvestorPanel2__factory(owner).deploy();
  investor = await new InvestorPanel__factory(owner).attach(
    "0x4DC565B3296B520f1c50d0B0C0A82b7C20e762B4"
  );
  // let contract4 = await investor.deploymentTransaction();

  // // let blockNumber4 = await(
  // //   await contract4.deploymentTransaction()
  // // )?.blockNumber;
  // console.log("investor Contract:", await investor.getAddress());
  // // console.log("investor blocknumber", blockNumber4?.toString());

  // await sleep(5000);

  // //****************Deploy INVESTOR PANEL PROXY CONTRACT ******************************//

  // proxy2 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
  // // investoProxy = await new OwnedUpgradeabilityProxy__factory(owner).attach(
  // //   "0x023862B7d0678E686090e14931927D78867F2564"
  // // );
  // let investProxy = await proxy2.waitForDeployment();
  // await sleep(5000);
  // let investorProxyContractNumber = await (
  //   await proxy2.deploymentTransaction()
  // )?.blockNumber;
  // console.log("proxy contract deployed ", await investProxy.getAddress());
  // console.log("proxy contract blocknumber", investProxy?.toString());
  // await sleep(5000);

  // //Upgrade investor contract

  // await sleep(5000);
  // const InitializeData =
  //   new InvestorPanel2__factory().interface.encodeFunctionData("initialize", [
  //     await usdt.getAddress(),
  //     await centralRegistry.getAddress(),
  //     await owner.getAddress(),
  //   ]);
  // await sleep(5000);
  // // console.log("InitializeData1", InitializeData1);
  // // await proxy.upgradeTo(await basicSusuFundFactory.getAddress());
  // await proxy2.upgradeToAndCall(await investor.getAddress(), InitializeData);

  // console.log("upgrade done in investor proxy");

  investorProxyContract = await new InvestorPanel__factory(owner).attach(
    "0x43be6dc974Dadf8008af047474D108C5370228f1"
  );
  console.log(
    "investor proxy contract",
    await investorProxyContract.getAddress()
  );

  //********************Deploy SUSUMI PLUS Token ***************************8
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

  //*****************Deploy basicsusufund contract ****************************
  basicSusuFund = await new BasicSusuFund__factory(owner).attach(
    "0xc659E52289760f5cfB9666f0DA8f87C2CB459960"
  );
  // basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
  let contract5 = await basicSusuFund.waitForDeployment();
  console.log("basicSusuFund", await basicSusuFund.getAddress());

  //******************Deploy BASICSUSUFUND FACTORY CONTRACT *********************
  //Deploy proxy contract of facotry contract
  // proxy = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
  proxy = await new OwnedUpgradeabilityProxy__factory(owner).attach(
    "0xD674F552791478925611162593f332ff33Ae76c6"
  );
  let proxyContract = await proxy.waitForDeployment();
  await sleep(5000);
  let proxyContractNumber = await (
    await proxyContract.deploymentTransaction()
  )?.blockNumber;
  console.log(
    "Proxy basicSusuFundFactory  contract deployed ",
    await proxy.getAddress()
  );
  console.log(
    "Proxy basicSusuFundFactory  contract blocknumber",
    proxyContractNumber?.toString()
  );
  await sleep(5000);
  //Deploy BASICSUSUFUND FACTORY CONTRACT
  basicSusuFundFactory = await new BasicSusuFundFactory__factory(owner).attach(
    "0x2EBA0b01B33F4D3167cA04961b450cA58fCf679e"
  );
  // basicSusuFundFactory = await new BasicSusuFundFactory__factory(
  //   owner
  // ).deploy();
  // let contract3 = await basicSusuFundFactory.waitForDeployment();
  // await sleep(5000);
  // let blockNumber3 = await (
  //   await contract3.deploymentTransaction()
  // )?.blockNumber;
  // console.log(
  //   "basicSusuFundFactory Contract:",
  //   await basicSusuFundFactory.getAddress()
  // );
  // console.log("basicSusuFundFactory blocknumber", blockNumber3?.toString());
  // await sleep(5000);
  // const InitializeData1 =
  //   new BasicSusuFundFactory__factory().interface.encodeFunctionData(
  //     "initialize",
  //     [
  //       await basicSusuFund.getAddress(),
  //       await susumiPlusToken.getAddress(),
  //       await centralRegistry.getAddress(),
  //       await investorProxyContract.getAddress(),
  //       await usdt.getAddress(),
  //       await owner.getAddress(),
  //     ]
  //   );
  // await sleep(5000);
  // // await proxy.upgradeTo(await basicSusuFundFactory.getAddress());
  // // console.log("upgrade");
  // await proxy.upgradeToAndCall(
  //   await basicSusuFundFactory.getAddress(),
  //   InitializeData1
  // );

  // console.log("upgrade done");

  proxyFactory = await new BasicSusuFundFactory__factory(owner).attach(
    await proxy.getAddress()
  );

  // await centralRegistry
  //   .connect(owner)
  //   .registerFactoryContract(1, await proxy.getAddress());

  // console.log("register factory");

  // await swap.connect(owner).setFacotryContract(await proxy.getAddress());
  // console.log("set factory conntract in swapping contract");

  // await swap
  //   .connect(owner)
  //   .setSusumiPlusToken(await susumiPlusToken.getAddress());
  // console.log("Set suusmi plus token in swap");

  // await investorProxyContract
  //   .connect(owner)
  //   .setFacotryContract(await proxy.getAddress());

  // console.log("Set factory contract in investor proxy contract");

  await proxyFactory.updateSusumiNftAddress(
    "0x7f7d818367f8Bd6182EA1fEEcEE610a8dC892316"
  );

  console.log("Set nft contract in factory contract");

  // console.log("set factory contract in investor contract");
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
    constructorArguments: [],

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

  await hre.run("verify:verify", {
    //Deployed contract address
    address: await swap.getAddress(),

    //Pass arguments as string and comma seprated values
    constructorArguments: [],

    //Path of your main contract.
    contract: "contracts/Swapping.sol:Swapping",
  });
  console.log("Swapping contract verify");

  //Lets add factory in central registry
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
