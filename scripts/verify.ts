import { convertWithDecimal } from "../test/utilities/utilities";

const hre = require("hardhat");

async function main() {
  await hre.run("verify:verify", {
    //Deployed contract address
    address: "0xb5804CcbB25Ea365f2b045Ed59401801EfBF0637",

    //Pass arguments as string and comma seprated values
    constructorArguments: [convertWithDecimal(1, 10 ** 8)],

    //Path of your main contract.
    contract: "contracts/Token.sol:SampleToken",
  });
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
//npx hardhat run --network testnet scripts/verify.ts
