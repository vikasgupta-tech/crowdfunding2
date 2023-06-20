import { Oris, Oris__factory } from "../typechain";
import { ethers } from "hardhat";
import { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers";
import { convertWithDecimal } from "../test/utilities/utilities";
import fs from "fs";

let token: Oris;
let owner: SignerWithAddress;

async function main() {
  console.log("Deployment Started..");

  [owner] = await ethers.getSigners();

  token = await new Oris__factory(owner).deploy();

  await token.mint("0x9b253263DA5c8C564c2E9A04719aFbd7c6A6540A",10000000000,1681712898)

  let contract = await token.deployed();
  let blockNumber = await (
    await contract.provider.getTransactionReceipt(token.deployTransaction.hash)
  ).blockNumber;

  console.log(`Oris Token Contract: ${token.address}`);
  console.log(`Block Number: ${blockNumber.toString()}`);
}

// Extracts and creates new ABI folder
const extractAbi = async () => {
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

main()
  .then(async () => {
    await extractAbi();
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
//npx hardhat run --network testnet scripts/deploy.ts
