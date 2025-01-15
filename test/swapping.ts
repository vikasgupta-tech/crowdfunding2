// import {
//   CentralRegistry,
//   CentralRegistry__factory,
//   SusumiPlusToken,
//   SusumiPlusToken__factory,
//   BasicSusuFundFactory,
//   BasicSusuFundFactory__factory,
//   InvestorPanel,
//   InvestorPanel__factory,
//   BasicSusuFund,
//   BasicSusuFund__factory,
//   OwnedUpgradeabilityProxy,
//   OwnedUpgradeabilityProxy__factory,
//   TOKEN,
//   TOKEN__factory,
//   Swapping,
//   Swapping__factory,
// } from "../typechain";
// import { ethers } from "hardhat";
// import {
//   mineBlocks,
//   convertWithDecimal,
//   zeroAddress,
// } from "./utilities/utilities";
// import { expect } from "chai";
// import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/dist/src/signer-with-address";
// var BigNumber = require("big-number");

// let centralRegistry: CentralRegistry;
// let susumiPlusToken: SusumiPlusToken;
// let basicSusuFundFactory: BasicSusuFundFactory;
// let basicSusuFundFactory2: BasicSusuFundFactory;
// let proxy1: OwnedUpgradeabilityProxy;
// let proxy2: OwnedUpgradeabilityProxy;
// let proxy1Facotry2: BasicSusuFundFactory;
// let investorPanel: InvestorPanel;
// let investorProxy: InvestorPanel;
// let basicSusuFund: BasicSusuFund;
// let susu1: BasicSusuFund;
// let susu2: BasicSusuFund;
// let susu3: BasicSusuFund;
// let susu4: BasicSusuFund;
// let susu5: BasicSusuFund;
// let usdt: TOKEN;
// let owner: SignerWithAddress;
// let user1: SignerWithAddress;
// let user2: SignerWithAddress;
// let user3: SignerWithAddress;
// let user4: SignerWithAddress;
// let user5: SignerWithAddress;
// let user6: SignerWithAddress;
// let user7: SignerWithAddress;
// let user8: SignerWithAddress;
// let user9: SignerWithAddress;
// let user10: SignerWithAddress;
// let user11: SignerWithAddress;
// let user12: SignerWithAddress;
// let user13: SignerWithAddress;
// let user14: SignerWithAddress;
//  let token1: TOKEN;
// let token2: TOKEN;
//  let susmiToken: TOKEN;
//  let swap: Swapping;
// let nonce: any;
// let data: any;

// describe.only("Swapping Test cases", async () => {
  

//   const createSignature = async (
//     _to: any,
//     _values: any,
//     _claimCounter: any,
//     _chainId: any,
//     _transferId: any
//   ) => {
//     try {
//       nonce = await owner.getNonce();

//       let message = ethers.solidityPackedKeccak256(
//         ["address", "uint256", "uint32", "uint256", "bytes"],
//         [_to, _values, _claimCounter, _chainId, _transferId]
//       );

//       let arrayfiedResult = ethers.toBeArray(message);
//       let sig = await owner.signMessage(arrayfiedResult);

//       return sig;
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   beforeEach(async () => {
//     [owner, user1, user2, user3] = await ethers.getSigners();
//     token1 = await new TOKEN__factory(owner).deploy("susumi-v1", "s-v1", 18);
//     await token1
//       .connect(owner)
//       .mint(user1.address, convertWithDecimal(100, 10 ** 18));
    
//       usdt = await new TOKEN__factory(owner).deploy("usdt", "usdt", 6);
    
//     //Deploy central registory contract
//     centralRegistry = await new CentralRegistry__factory(owner).deploy();

//     //Deploy SUSUMI PLUS Token
//     susumiPlusToken = await new SusumiPlusToken__factory(owner).deploy(
//       await token1.getAddress(),
//       await centralRegistry.getAddress(),
//       await owner.getAddress()
//     );

//     // console.log("susumiPlusToken",( await susumiPlusToken.getAddress()));

  

//     //Deploy investor panel contract -------->
//     investorPanel = await new InvestorPanel__factory(owner).deploy();

//     //Deploy investor proxy contract
//     proxy2 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();

//     const InitializeData =
//       new InvestorPanel__factory().interface.encodeFunctionData("initialize", [
//         await usdt.getAddress(),
//         await centralRegistry.getAddress(),
//         await owner.getAddress(),
//       ]);

//     await proxy2.upgradeToAndCall(
//       await investorPanel.getAddress(),
//       InitializeData
//     );

//     investorProxy = await new InvestorPanel__factory(owner).attach(
//       await proxy2.getAddress()
//     );

//     //Deploy master basicsusufund
//     basicSusuFund = await new BasicSusuFund__factory(owner).deploy();
//     //Deploy BASICSUSUFUND FACTORY CONTRACT

//     //proxy1 factory  contract  deployed
//     // proxy1 = await new OwnedUpgradeabilityProxy__factory(owner).attach(
//     //   "0xbE76A54A690a75024d87BB1e2c07E6A95b0C0130"
//     // );
//     proxy1 = await new OwnedUpgradeabilityProxy__factory(owner).deploy();
//     //   console.log("Proxy portfolio deployed", proxy1.address);
//     basicSusuFundFactory2 = await new BasicSusuFundFactory__factory(
//       owner
//     ).deploy();

//     const InitializeData1 =
//       new BasicSusuFundFactory__factory().interface.encodeFunctionData(
//         "initialize",
//         [
//           await basicSusuFund.getAddress(),
//           await susumiPlusToken.getAddress(),
//           await centralRegistry.getAddress(),
//           await investorProxy.getAddress(),
//           await token1.getAddress(),
//           await owner.getAddress(),
//         ]
//       );

//     //   await proxy1.upgradeTo(await basicSusuFundFactory2.getAddress());
//     await proxy1.upgradeToAndCall(
//       await basicSusuFundFactory2.getAddress(),
//       InitializeData1
//     );

//     proxy1Facotry2 = await new BasicSusuFundFactory__factory(owner).attach(
//       await proxy1.getAddress()
//     );
    
//     susmiToken = await new TOKEN__factory(owner).deploy("Suusmi", "susumi", 18);

//     await token1
//       .connect(owner)
//       .mint(user2.address, convertWithDecimal(100, 10 ** 18));
//     await token1
//       .connect(owner)
//       .mint(user3.address, convertWithDecimal(100, 10 ** 18));

//     token2 = await new TOKEN__factory(owner).deploy("susumi-v2", "s-v2", 18);
//     swap = await new Swapping__factory(owner).deploy();

//     //Update susumi plus token and andfactory contract
//     await swap
//       .connect(owner)
//       .setFacotryContract(await proxy1Facotry2.getAddress());
//     await swap.connect(owner).setSusumiPlusToken(await susmiToken.getAddress());

//     //Function update signer address in factory contract

//     await proxy1Facotry2.connect(owner).setSigner(await owner.getAddress());
//     await token2
//       .connect(owner)
//       .mint(await swap.getAddress(), convertWithDecimal(100000, 10 ** 18));

//     await susmiToken
//       .connect(owner)
//       .mint(await swap.getAddress(), convertWithDecimal(100000, 10 ** 18));
//   });

//   describe("Lets test functionality", async () => {
//     it("testing of transfer functionality", async () => {
//       let signature: any = await createSignature(
//         user1.address,
//         convertWithDecimal(100, 10 ** 18),
//         1,
//         1337,
//         "0x"
//       );
//         console.log("signature", signature);
//       await swap
//         .connect(user1)
//         .transferToken(
//           user1.address,
//           convertWithDecimal(100, 10 ** 18),
//           1,
//           "0x",
//           signature
//         );
//     });
//     it("If contract does't have engough balances and try to transfer its reverted", async () => {
//       let signature: any = await createSignature(
//         user1.address,
//         convertWithDecimal(10000000000000000000, 10 ** 18),
//         1337,
//         "0x"
//       );
//       await expect(
//         swap
//           .connect(user1)
//           .transferToken(
//             user1.address,
//             convertWithDecimal(10000000000000000000, 10 ** 18),
//             "0x",
//             signature
//           )
//       ).to.be.revertedWith("Contract doesn't has enough balances.");
//     });

//     it("If signer is not matched then its reverted ", async () => {
//       let signature: any = await createSignature(
//         user1.address,
//         convertWithDecimal(100, 10 ** 18),
//         1337,
//         "0x"
//       );
//       await expect(
//         swap
//           .connect(user1)
//           .transferToken(
//             user1.address,
//             convertWithDecimal(10, 10 ** 18),
//             "0x",
//             signature
//           )
//       ).to.be.revertedWith("INVALID SIGNER !");
//     });

//     it("If signer is already claim then again try then its reverted ", async () => {
//       let signature: any = await createSignature(
//         user1.address,
//         convertWithDecimal(100, 10 ** 18),
//         1337,
//         "0x"
//       );
//       await swap
//         .connect(user1)
//         .transferToken(
//           user1.address,
//           convertWithDecimal(100, 10 ** 18),
//           "0x",
//           signature
//         );

//       await expect(
//         swap
//           .connect(user1)
//           .transferToken(
//             user1.address,
//             convertWithDecimal(100, 10 ** 18),
//             "0x",
//             signature
//           )
//       ).to.be.revertedWith("Already claim Token");
//     });

//     it("Owner will send left over token from contract to reciver address", async () => {
//       expect(await token2.balanceOf(user1.address)).to.be.equal(0);
//       expect(await token2.balanceOf(await swap.getAddress())).to.be.equal(
//         convertWithDecimal(100000, 10 ** 18)
//       );
//       await swap.connect(owner).sendLeftOverToken(user1.address);
//       expect(await token2.balanceOf(user1.address)).to.be.equal(
//         convertWithDecimal(100000, 10 ** 18)
//       );
//       expect(await token2.balanceOf(await swap.getAddress())).to.be.equal(0);
//     });
//   });
// });
