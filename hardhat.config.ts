import "@nomicfoundation/hardhat-toolbox";
import { task } from "hardhat/config";
import dotenv from "dotenv";

dotenv.config();
task("accounts", "Prints the list of accounts", async (args, hre) => {
  const accounts = await hre.ethers.getSigners();

  for (const account of accounts) {
    console.log(account.address);
  }
});

export default {
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    rinkeby: {
      url: `https://eth-rinkeby.alchemyapi.io/v2/${process.env.ALCHEMY_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY],
      // accounts: {
      //   mnemonic: process.env.TESTNET_MNEMONIC,
      // },
    },
    testnet: {
      url: "https://data-seed-prebsc-1-s1.binance.org:8545/",
      chainId: 97,
      accounts: [process.env.PRIVATE_KEY],
      // accounts: {
      //   mnemonic: process.env.TESTNET_MNEMONIC,
      // },
    },
    hardhat: {
      accounts: {
        mnemonic: process.env.TESTNET_MNEMONIC,
        count: 1500,
      },
      chainId: 1337,
      gas: 10000000,
      // gasPrice: 1,
      blockGasLimit: 10000000,
      allowUnlimitedContractSize: true,
    },
    BinanceMainnet: {
      url: "https://bsc-dataseed.binance.org/",
      chainId: 56,
      gasPrice: 20000000000,
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
  },

  etherscan: {
    apiKey: process.env.ETHERSCAN_API_FOR_TESTNET,
  },

  solidity: {
    version: "0.8.17",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },

  typechain: {
    outDir: "typechain",
    target: "ethers-v5",
  },

  gasReporter: {
    enabled: true,
  },

  mocha: {
    timeout: 2000000,
  },
};
