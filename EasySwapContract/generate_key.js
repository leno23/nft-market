// 独立的私钥生成脚本，不依赖 hardhat 配置
const { Wallet } = require("ethers");

console.log("=== 生成测试账户 ===\n");

// 生成新的随机钱包
const wallet = Wallet.createRandom();

console.log("地址 (Address):", wallet.address);
console.log("私钥 (Private Key):", wallet.privateKey);
console.log("助记词 (Mnemonic):", wallet.mnemonic.phrase);

console.log("\n=== 复制以下内容到 .env 文件 ===\n");
console.log(`SEPOLIA_PK_ONE=${wallet.privateKey}`);
console.log(`SEPOLIA_PK_TWO=${wallet.privateKey}`);

console.log("\n⚠️  注意事项：");
console.log("1. 将上面的私钥复制到 .env 文件");
console.log("2. 这是新生成的账户，余额为 0");
console.log("3. 需要从水龙头获取测试 ETH: https://sepoliafaucet.com/");
console.log("4. 妥善保管私钥和助记词");







