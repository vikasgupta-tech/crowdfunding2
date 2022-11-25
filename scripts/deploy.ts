import { SampleToken, SampleToken__factory } from "../typechain";
import { ethers } from "hardhat";
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers";
import { convertWithDecimal } from "../test/utilities/utilities";

let token: SampleToken;
let owner: SignerWithAddress;

async function main() {
  console.log("Deployment Started..");

  [owner] = await ethers.getSigners();

  token = await new SampleToken__factory(owner).deploy(1000);

  let contract = await token.deployed();
  let blockNumber = await (
    await contract.provider.getTransactionReceipt(token.deployTransaction.hash)
  ).blockNumber;

  console.log(`Sample Token Contract: ${token.address}`);
  console.log(`Block Number: ${blockNumber.toString()}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
//npx hardhat run --network testnet scripts/deploy.ts
