import "@nomicfoundation/hardhat-toolbox";
import { task } from "hardhat/config";
import dotenv from "dotenv";
import "solidity-coverage";
import "hardhat-contract-sizer";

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
    goerli: {
      url: `https://eth-goerli.g.alchemy.com/v2/${process.env.GOERLI_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY],
    },
    sepolia: {
      url: `https://sepolia.infura.io/v3/${process.env.SEPOLIA_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY],
    },
    testnet: {
      url: "https://bsc-testnet.blockpi.network/v1/rpc/public",
      chainId: 97,
      accounts: [process.env.PRIVATE_KEY],
    },
    mumbai: {
      url: "https://rpc.ankr.com/polygon_mumbai",
      chainId: 80001,
      accounts: [process.env.PRIVATE_KEY],
    },
    polygonAmoy: {
      url: "https://polygon-amoy.blockpi.network/v1/rpc/6b650e728f1c2b9ee186be31f95f62ab23947be0",
      chainId: 80002,
      accounts: [process.env.PRIVATE_KEY],
    },
    avalanche: {
      url: "https://api.avax-test.network/ext/bc/C/rpc",
      chainId: 43113,
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
    fantom: {
      url: "https://rpc.testnet.fantom.network/",
      chainId: 4002,
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
    BinanceMainnet: {
      url: "https://bsc-dataseed.binance.org/",
      chainId: 56,
      // accounts: [process.env.PRIVATE_KEY],
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
    EthereumMainnet: {
      url: `https://mainnet.infura.io/v3/${process.env.INFURA_ETH_MAIN_API_KEY}`,
      // accounts: [process.env.PRIVATE_KEY],
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
    PolygonMainnet: {
      url: `https://polygon-rpc.com/`,
      chainId: 137,
      // accounts: [process.env.PRIVATE_KEY],
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
    AvalancheMainnet: {
      url: "https://avalanche-mainnet.infura.io",
      chainId: 43114,
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
    FantomMainnet: {
      url: "https://rpc.ftm.tools/",
      chainId: 250,
      accounts: {
        mnemonic: process.env.MNEMONIC,
      },
    },
    hardhat: {
      accounts: {
        mnemonic: process.env.MNEMONIC,
        count: 1500,
      },
      chainId: 1337,
      allowUnlimitedContractSize: true,
    },
  },

  etherscan: {
    apiKey: {
      // goerli: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // sepolia: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // bscTestnet: process.env.ETHERSCAN_API_FOR_BSC,
      polygonAmoy: process.env.POLYGON_API,
      // avalanche: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // fantom: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // BinanceMainnet: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // EthereumMainnet: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // PolygonMainnet: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // AvalancheMainnet: process.env.ETHERSCAN_API_FOR_ETHEREUM,
      // FantomMainnet: process.env.ETHERSCAN_API_FOR_ETHEREUM
    },
    customChains: [
      {
        network: "polygonAmoy",
        chainId: 80002,
        urls: {
          apiURL: "https://api-amoy.polygonscan.com/api",
          browserURL: "https://amoy.polygonscan.com/",
        },
      },
    ],
  },

  solidity: {
    version: "0.8.21",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
    contractSizer: {
      alphaSort: true,
      disambiguatePaths: false,
      runOnCompile: false,
      strict: true,
    },
  },

  typechain: {
    outDir: "typechain",
    target: "ethers-v6",
  },

  gasReporter: {
    enabled: false,
  },

  mocha: {
    timeout: 2000000,
  },
};
