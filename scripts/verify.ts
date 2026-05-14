import { convertWithDecimal } from "../test/utilities/utilities";

const hre = require("hardhat");

async function main() {
  await hre.run("verify:verify", {
    //Deployed contract address
    address: "0x12A2FC97303a54A719e57c00B0D2096C36F9b9E0",

    //Pass arguments as string and comma seprated values
    constructorArguments: [],

    //Path of your main contract.
    contract: "contracts/Token.sol:Oris",
  });
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
//npx hardhat run --network testnet scripts/verify.ts
