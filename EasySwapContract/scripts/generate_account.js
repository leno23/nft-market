// 生成测试账户的脚本
// 使用方法: node scripts/generate_account.js

const { ethers } = require("hardhat");

async function main() {
  console.log("=== 生成测试账户 ===\n");
  
  // 生成新的随机钱包
  const wallet = ethers.Wallet.createRandom();
  
  console.log("地址 (Address):", wallet.address);
  console.log("私钥 (Private Key):", wallet.privateKey);
  console.log("助记词 (Mnemonic):", wallet.mnemonic.phrase);
  console.log("\n⚠️  请妥善保管这些信息！");
  console.log("\n📝 使用方法:");
  console.log("1. 将私钥复制到 .env 文件中的 SEPOLIA_PK_ONE");
  console.log("2. 使用 MetaMask 导入账户（使用助记词或私钥）");
  console.log("3. 切换到 Sepolia 测试网络");
  console.log("4. 从水龙头获取测试 ETH: https://sepoliafaucet.com/");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });







