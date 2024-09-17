// import {
//   CentralRegistry,
//   CentralRegistry__factory,
//   SusumiPlusToken,
//   SusumiPlusToken__factory,
//   BasicSusuFundFactory,
//   BasicSusuFundFactory__factory,
//   InvestorPanel,
//   InvestorPanel__factory,
//   TOKEN,
//   TOKEN__factory,
// } from "../typechain";
// import { ethers } from "hardhat";
// import { mineBlocks, convertWithDecimal } from "./utilities/utilities";
// import { expect } from "chai";
// import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
// var BigNumber = require("big-number");

// describe("Test", async () => {
//   let centralRegistry: CentralRegistry;
//   let susumiPlusToken: SusumiPlusToken;
//   let basicSusuFundFactory: BasicSusuFundFactory;
//   let investor: InvestorPanel;
//   let usdt: TOKEN;
//   let owner: SignerWithAddress;
//   let user1: SignerWithAddress;
//   let user2: SignerWithAddress;
//   let user3: SignerWithAddress;
//   let user4: SignerWithAddress;

//   beforeEach(async () => {
//     [owner, user1, user2, user3, user4] = await ethers.getSigners();

//     // Deploy USDT token
//     usdt = await new TOKEN__factory(owner).deploy("USDT", "USDT", 6);

//     //Deploy central registory contract
//     centralRegistry = await new CentralRegistry__factory(owner).deploy();

//     //Deploy SUSUMI PLUS Token
//     susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
//       await usdt.getAddress(),
//       await centralRegistry.getAddress()
//     );
//     // console.log("susumiPlusToken",( await susumiPlusToken.getAddress()));
//     //Deploy BASICSUSUFUND FACTORY CONTRACT
//     basicSusuFundFactory = await new BasicSusuFundFactory__factory(
//       owner
//     ).deploy(
//       await susumiPlusToken.getAddress(),
//       await centralRegistry.getAddress(),
//       await usdt.getAddress()
//     );

//     //Deploy INVESTOR PANEL CONTRACT
//     investor = await new InvestorPanel__factory(owner).deploy(
//       await susumiPlusToken.getAddress(),
//       await usdt.getAddress()
//     );

//     // //For the testing purpose lets add factory contract
//     // await centralRegistry.registerFactoryContract(owner.address)
//     // //For the testing lets whitelist owner
//     // await centralRegistry.whitelistContract(owner.address);
//     // //Lets mint some susumi plus token on owner address so that he can create susu fund

//     // await susumiPlusToken.connect(owner).mint((await owner.getAddress()),convertWithDecimal(100000,10**18),owner.getAddress())
//   });

//   describe("Lets write test cases of create susufund", async () => {
//     it("Lets add factory contract ", async () => {
//       await centralRegistry
//         .connect(owner)
//         .registerFactoryContract(1,(await basicSusuFundFactory.getAddress()));
//       await expect(
//         centralRegistry
//           .connect(user1)
//           .registerFactoryContract(await basicSusuFundFactory.getAddress())
//       ).to.be.reverted;
//     });

//     it.only("Lets create susu fund", async () => {
//       console.log("susumi token price", await susumiPlusToken.price());
//       await centralRegistry
//         .connect(owner)
//           .registerFactoryContract(1, (await basicSusuFundFactory.getAddress()));
        
//         console.log("values", await basicSusuFundFactory.getStakeAmountToCreateFund(convertWithDecimal(120,10**6),12,1));
//     //   console.log(
//     //     "factory lkhsqdflkhlkjdshfkjdslkfcontract address ------",
//     //    ( await centralRegistry.factoryContracts(
//     //       await basicSusuFundFactory.getAddress()
//     //     ))
//     //   );
//     //   Lets approve susu token to the factory contract

//       await susumiPlusToken
//         .connect(owner)
//         .approve(
//           await basicSusuFundFactory.getAddress(),
//           convertWithDecimal(10000000000, 10 ** 18)
//         );
//       await basicSusuFundFactory
//         .connect(owner)
//         .createSusuFund(convertWithDecimal(120, 10 ** 8), 12, "vikas", "0x");
//     });
//   });
// });
