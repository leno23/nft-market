import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http } from 'wagmi';
import {
  mainnet,
  optimism,
  polygon,
  sepolia,
} from 'wagmi/chains';

// 本地Hardhat网络配置
const localhost = {
  id: 31337,
  name: 'Localhost',
  network: 'localhost',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:8545'],
    },
    public: {
      http: ['http://127.0.0.1:8545'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Blockscout',
      url: 'http://localhost:4000', // 如果安装了Blockscout
    },
  },
  testnet: true,
};

// console.log(process.env.WalletConnectId)

export const config = getDefaultConfig({
  appName: 'EasySwap NFT Market',
  projectId: '94066ab3be2718981f226c7407038ba4',
  chains: [
    localhost, // 本地网络放在第一位作为默认网络
    sepolia,
    mainnet,
    polygon,
    optimism,
  ],
  transports: {
    [localhost.id]: http('http://127.0.0.1:8545'),
    [mainnet.id]: http(),
    [sepolia.id]: http('https://ethereum-sepolia-rpc.publicnode.com'),
    [polygon.id]: http(),
    [optimism.id]: http(),
  },
  ssr: true,
});