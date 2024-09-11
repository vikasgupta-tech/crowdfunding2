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
//       susumiPlusToken.getAddress(),
//       usdt.getAddress()
//     );
      
//   });

//     describe("Lets write test cases of all contract", async () => {
      
//   })
// });
