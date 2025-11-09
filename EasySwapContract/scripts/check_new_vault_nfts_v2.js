const { ethers } = require("hardhat");

async function main() {
  console.log("\n🔍 检查新 Vault 中的 NFT 库存...\n");
  console.log("=" .repeat(80));

  const provider = ethers.provider;
  const signers = await ethers.getSigners();
  const userAddress = signers[0].address;

  // 新 Vault 地址
  const newVaultAddress = "0x7dF33EE01e49cDbC27627741e07330065F50649D";
  
  // 旧 Vault 地址（对比用）
  const oldVaultAddress = "0xb7497f9f52652a127079db8d7e9A6892B52666df";
  
  // NFT 合约地址 - 使用 getAddress 确保 checksum 正确
  const nftAddress = ethers.utils.getAddress("0x77D5d431e71c910BBaf5934Ed1e8774E7AfB0Ed0");

  console.log(`📍 用户地址: ${userAddress}`);
  console.log(`📦 新 Vault: ${newVaultAddress}`);
  console.log(`📦 旧 Vault: ${oldVaultAddress}`);
  console.log(`🎨 NFT 合约: ${nftAddress}\n`);

  // ERC721 ABI
  const erc721ABI = [
    "function ownerOf(uint256 tokenId) view returns (address)",
    "function balanceOf(address owner) view returns (uint256)",
    "function isApprovedForAll(address owner, address operator) view returns (bool)",
    "function getApproved(uint256 tokenId) view returns (address)"
  ];

  const nftContract = new ethers.Contract(nftAddress, erc721ABI, provider);

  // 统计数据
  const stats = {
    inUserWallet: [],
    inNewVault: [],
    inOldVault: [],
    inOther: [],
    userApprovedToNewVault: false,
    userApprovedToOldVault: false
  };

  // 先检查用户、新旧 Vault 的余额
  console.log("📊 检查各地址的 NFT 余额...\n");
  
  try {
    const userBalance = await nftContract.balanceOf(userAddress);
    const newVaultBalance = await nftContract.balanceOf(newVaultAddress);
    const oldVaultBalance = await nftContract.balanceOf(oldVaultAddress);
    
    console.log(`  👤 用户钱包余额: ${userBalance.toString()} 个 NFT`);
    console.log(`  📦 新 Vault 余额: ${newVaultBalance.toString()} 个 NFT`);
    console.log(`  📦 旧 Vault 余额: ${oldVaultBalance.toString()} 个 NFT\n`);
  } catch (error) {
    console.log(`  ⚠️ 查询余额失败: ${error.message}\n`);
  }

  console.log("🔍 检查 Token #1 到 #50 的位置...\n");

  // 检查 Token #1 到 #50
  for (let tokenId = 1; tokenId <= 50; tokenId++) {
    try {
      const owner = await nftContract.ownerOf(tokenId);
      
      if (owner.toLowerCase() === userAddress.toLowerCase()) {
        stats.inUserWallet.push(tokenId);
        console.log(`  Token #${tokenId}: 👤 在用户钱包`);
      } else if (owner.toLowerCase() === newVaultAddress.toLowerCase()) {
        stats.inNewVault.push(tokenId);
        console.log(`  Token #${tokenId}: 📦 在新 Vault`);
      } else if (owner.toLowerCase() === oldVaultAddress.toLowerCase()) {
        stats.inOldVault.push(tokenId);
        console.log(`  Token #${tokenId}: 📦 在旧 Vault`);
      } else {
        stats.inOther.push(tokenId);
        console.log(`  Token #${tokenId}: 🔄 在其他地址 (${owner.slice(0, 10)}...)`);
      }
    } catch (error) {
      // Token 不存在，跳过
    }
  }

  // 检查授权状态
  console.log("\n📝 检查授权状态...\n");
  
  try {
    stats.userApprovedToNewVault = await nftContract.isApprovedForAll(userAddress, newVaultAddress);
    stats.userApprovedToOldVault = await nftContract.isApprovedForAll(userAddress, oldVaultAddress);
    
    console.log(`  用户 → 新 Vault: ${stats.userApprovedToNewVault ? "✅ 已授权" : "❌ 未授权"}`);
    console.log(`  用户 → 旧 Vault: ${stats.userApprovedToOldVault ? "✅ 已授权" : "❌ 未授权"}`);
  } catch (error) {
    console.log(`  ⚠️ 检查授权失败: ${error.message}`);
  }

  // 输出统计结果
  console.log("\n" + "=".repeat(80));
  console.log("\n📊 统计结果:\n");
  console.log(`  👤 用户钱包中的 NFT (${stats.inUserWallet.length} 个):`);
  if (stats.inUserWallet.length > 0) {
    console.log(`     Token IDs: [${stats.inUserWallet.join(", ")}]`);
  } else {
    console.log(`     无`);
  }

  console.log(`\n  📦 新 Vault 中的 NFT (${stats.inNewVault.length} 个):`);
  if (stats.inNewVault.length > 0) {
    console.log(`     Token IDs: [${stats.inNewVault.join(", ")}]`);
  } else {
    console.log(`     无`);
  }

  console.log(`\n  📦 旧 Vault 中的 NFT (${stats.inOldVault.length} 个):`);
  if (stats.inOldVault.length > 0) {
    console.log(`     Token IDs: [${stats.inOldVault.join(", ")}]`);
    console.log(`     ⚠️ 这些 NFT 需要从旧 Vault 中取回!`);
  } else {
    console.log(`     无`);
  }

  console.log(`\n  🔄 其他地址中的 NFT (${stats.inOther.length} 个):`);
  if (stats.inOther.length > 0) {
    console.log(`     Token IDs: [${stats.inOther.join(", ")}]`);
  } else {
    console.log(`     无`);
  }

  // 检查 OrderBook 配置
  console.log("\n" + "=".repeat(80));
  console.log("\n🔧 检查 OrderBook 配置:\n");
  
  const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
  const orderBookABI = [
    "function vault() view returns (address)"
  ];
  
  try {
    const orderBook = new ethers.Contract(orderBookAddress, orderBookABI, provider);
    const configuredVault = await orderBook.vault();
    
    console.log(`  OrderBook: ${orderBookAddress}`);
    console.log(`  配置的 Vault: ${configuredVault}`);
    console.log(`  新 Vault: ${newVaultAddress}`);
    
    if (configuredVault.toLowerCase() === newVaultAddress.toLowerCase()) {
      console.log(`  ✅ OrderBook 已正确配置新 Vault!\n`);
    } else {
      console.log(`  ❌ OrderBook 还未更新为新 Vault!\n`);
      console.log(`  ⚠️ 需要运行: npx hardhat run scripts/update_orderbook_vault.js --network sepolia\n`);
    }
  } catch (error) {
    console.log(`  ⚠️ 检查 OrderBook 配置失败: ${error.message}\n`);
  }

  // 给出建议
  console.log("=".repeat(80));
  console.log("\n💡 建议操作:\n");

  if (stats.inOldVault.length > 0) {
    console.log(`  1. ⚠️ 旧 Vault 中有 ${stats.inOldVault.length} 个 NFT 需要取回`);
    console.log(`     需要创建脚本从旧 Vault 取回这些 NFT\n`);
  }

  if (stats.inUserWallet.length > 0 && !stats.userApprovedToNewVault) {
    console.log(`  2. 📝 需要授权用户钱包中的 ${stats.inUserWallet.length} 个 NFT 给新 Vault`);
    console.log(`     在前端点击"授权"按钮即可\n`);
  }

  if (stats.inUserWallet.length > 0 && stats.userApprovedToNewVault) {
    console.log(`  ✅ 用户钱包中的 ${stats.inUserWallet.length} 个 NFT 已授权给新 Vault，可以直接挂单!\n`);
  }

  if (stats.inUserWallet.length === 0 && stats.inNewVault.length === 0 && stats.inOldVault.length === 0) {
    console.log(`  ⚠️ 未找到任何 NFT，可能的原因:`);
    console.log(`     - NFT 合约地址不正确`);
    console.log(`     - Token ID 范围超出 1-50`);
    console.log(`     - NFT 在其他地址中\n`);
  }

  console.log("=".repeat(80) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ 错误:", error.message);
    console.error(error);
    process.exit(1);
  });
