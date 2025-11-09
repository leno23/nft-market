const { ethers } = require("hardhat");

async function main() {
  console.log("🔍 测试 Ankr RPC 连接...\n");

  // 获取 provider
  const provider = ethers.provider;

  try {
    // 1. 测试网络连接
    const network = await provider.getNetwork();
    console.log("✅ 网络连接成功!");
    console.log(`   链ID: ${network.chainId}`);
    console.log(`   网络名称: ${network.name}\n`);

    // 2. 获取当前区块号
    const blockNumber = await provider.getBlockNumber();
    console.log(`✅ 当前区块号: ${blockNumber}\n`);

    // 3. 测试账户余额查询
    const signers = await ethers.getSigners();
    const signer = signers[0];
    const balance = await provider.getBalance(signer.address);
    console.log(`✅ 账户余额查询成功!`);
    console.log(`   地址: ${signer.address}`);
    console.log(`   余额: ${ethers.utils.formatEther(balance)} ETH\n`);

    // 4. 测试 OrderBook 合约连接
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const orderBookABI = [
      "function vault() view returns (address)",
      "function owner() view returns (address)"
    ];
    const orderBook = new ethers.Contract(orderBookAddress, orderBookABI, provider);
    
    const vaultAddress = await orderBook.vault();
    const ownerAddress = await orderBook.owner();
    console.log(`✅ OrderBook 合约读取成功!`);
    console.log(`   OrderBook: ${orderBookAddress}`);
    console.log(`   Vault: ${vaultAddress}`);
    console.log(`   Owner: ${ownerAddress}\n`);

    console.log("🎉 所有测试通过! Ankr RPC 工作正常!\n");
    console.log("⚡ 配置信息:");
    console.log(`   RPC URL: https://rpc.ankr.com/eth_sepolia`);
    
  } catch (error) {
    console.error("❌ RPC 连接测试失败:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
