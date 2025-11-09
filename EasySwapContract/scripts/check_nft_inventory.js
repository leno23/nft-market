const { ethers } = require("hardhat");

async function main() {
  console.log("\n🔍 检查 NFT 库存分布情况...\n");
  console.log("=" .repeat(80));

  const [signer] = await ethers.getSigners();
  const userAddress = signer.address;

  // 合约地址
  const newVaultAddress = "0x7dF33EE01e49cDbC27627741e07330065F50649D"; // 新 Vault
  const oldVaultAddress = "0xb7497f9f52652a127079db8d7e9A6892B52666df"; // 旧 Vault
  const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67"; // Troll NFT
  const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";

  console.log(`📍 用户地址: ${userAddress}`);
  console.log(`🎨 NFT 合约: ${nftAddress}`);
  console.log(`📦 新 Vault: ${newVaultAddress}`);
  console.log(`📦 旧 Vault: ${oldVaultAddress}`);
  console.log(`📋 OrderBook: ${orderBookAddress}\n`);

  const nft = await ethers.getContractAt("TestERC721", nftAddress);

  // 统计数据
  const stats = {
    inUserWallet: [],
    inNewVault: [],
    inOldVault: [],
    inOther: [],
    userApprovedToNewVault: false,
    userApprovedToOldVault: false
  };

  // 检查余额
  console.log("📊 检查各地址的 NFT 余额...\n");
  
  try {
    const userBalance = await nft.balanceOf(userAddress);
    const newVaultBalance = await nft.balanceOf(newVaultAddress);
    const oldVaultBalance = await nft.balanceOf(oldVaultAddress);
    
    console.log(`  👤 用户钱包: ${userBalance.toString()} 个 NFT`);
    console.log(`  📦 新 Vault: ${newVaultBalance.toString()} 个 NFT`);
    console.log(`  📦 旧 Vault: ${oldVaultBalance.toString()} 个 NFT\n`);
  } catch (error) {
    console.log(`  ⚠️ 查询余额失败: ${error.message}\n`);
  }

  console.log("🔍 扫描 Token #1 到 #50...\n");

  // 扫描 Token #1 到 #50
  for (let tokenId = 1; tokenId <= 50; tokenId++) {
    try {
      const owner = await nft.ownerOf(tokenId);
      
      if (owner.toLowerCase() === userAddress.toLowerCase()) {
        stats.inUserWallet.push(tokenId);
        // 检查单个授权
        try {
          const approved = await nft.getApproved(tokenId);
          const approvedToNew = approved.toLowerCase() === newVaultAddress.toLowerCase();
          const approvedToOld = approved.toLowerCase() === oldVaultAddress.toLowerCase();
          console.log(`  Token #${tokenId}: 👤 用户钱包 ${approvedToNew ? '✅新Vault' : approvedToOld ? '📦旧Vault' : '❌未授权'}`);
        } catch (e) {
          console.log(`  Token #${tokenId}: 👤 用户钱包`);
        }
      } else if (owner.toLowerCase() === newVaultAddress.toLowerCase()) {
        stats.inNewVault.push(tokenId);
        console.log(`  Token #${tokenId}: 📦 在新 Vault`);
      } else if (owner.toLowerCase() === oldVaultAddress.toLowerCase()) {
        stats.inOldVault.push(tokenId);
        console.log(`  Token #${tokenId}: 📦 在旧 Vault ⚠️`);
      } else {
        stats.inOther.push(tokenId);
        console.log(`  Token #${tokenId}: 🔄 其他地址 (${owner.slice(0, 10)}...)`);
      }
    } catch (error) {
      // Token 不存在，跳过
    }
  }

  // 检查批量授权状态
  console.log("\n📝 检查批量授权状态 (setApprovalForAll)...\n");
  
  try {
    stats.userApprovedToNewVault = await nft.isApprovedForAll(userAddress, newVaultAddress);
    stats.userApprovedToOldVault = await nft.isApprovedForAll(userAddress, oldVaultAddress);
    
    console.log(`  用户 → 新 Vault: ${stats.userApprovedToNewVault ? "✅ 已批量授权" : "❌ 未批量授权"}`);
    console.log(`  用户 → 旧 Vault: ${stats.userApprovedToOldVault ? "✅ 已批量授权" : "❌ 未批量授权"}`);
  } catch (error) {
    console.log(`  ⚠️ 检查授权失败: ${error.message}`);
  }

  // 检查 OrderBook 配置
  console.log("\n🔧 检查 OrderBook 配置...\n");
  
  try {
    const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
    const configuredVault = await orderBook.vault();
    
    console.log(`  OrderBook 配置的 Vault: ${configuredVault}`);
    console.log(`  期望的 Vault 地址: ${newVaultAddress}`);
    
    if (configuredVault.toLowerCase() === newVaultAddress.toLowerCase()) {
      console.log(`  ✅ OrderBook 已正确配置新 Vault!`);
    } else {
      console.log(`  ❌ OrderBook 还未更新为新 Vault!`);
      console.log(`  ⚠️ 需要运行: npx hardhat run scripts/update_orderbook_vault.js --network sepolia`);
    }
  } catch (error) {
    console.log(`  ⚠️ 检查 OrderBook 配置失败: ${error.message}`);
  }

  // 输出统计结果
  console.log("\n" + "=".repeat(80));
  console.log("\n📊 统计汇总:\n");
  
  console.log(`  👤 用户钱包 (${stats.inUserWallet.length} 个):`);
  if (stats.inUserWallet.length > 0) {
    console.log(`     Token IDs: [${stats.inUserWallet.join(", ")}]`);
    if (stats.userApprovedToNewVault) {
      console.log(`     ✅ 已批量授权给新 Vault，可以挂单!`);
    } else {
      console.log(`     ❌ 未批量授权，需要在前端授权后才能挂单`);
    }
  } else {
    console.log(`     无`);
  }

  console.log(`\n  📦 新 Vault (${stats.inNewVault.length} 个):`);
  if (stats.inNewVault.length > 0) {
    console.log(`     Token IDs: [${stats.inNewVault.join(", ")}]`);
  } else {
    console.log(`     无`);
  }

  console.log(`\n  📦 旧 Vault (${stats.inOldVault.length} 个):`);
  if (stats.inOldVault.length > 0) {
    console.log(`     Token IDs: [${stats.inOldVault.join(", ")}]`);
    console.log(`     ⚠️ 这些 NFT 被锁在旧 Vault 中，需要特殊操作取回!`);
  } else {
    console.log(`     无`);
  }

  console.log(`\n  🔄 其他地址 (${stats.inOther.length} 个):`);
  if (stats.inOther.length > 0) {
    console.log(`     Token IDs: [${stats.inOther.join(", ")}]`);
  } else {
    console.log(`     无`);
  }

  // 给出操作建议
  console.log("\n" + "=".repeat(80));
  console.log("\n💡 下一步操作建议:\n");

  if (stats.inOldVault.length > 0) {
    console.log(`  ⚠️  优先级 1: 从旧 Vault 取回 ${stats.inOldVault.length} 个 NFT`);
    console.log(`     这需要旧 Vault 的 owner 权限，联系管理员处理\n`);
  }

  if (stats.inUserWallet.length > 0 && !stats.userApprovedToNewVault) {
    console.log(`  📝 优先级 2: 授权 ${stats.inUserWallet.length} 个 NFT 给新 Vault`);
    console.log(`     方法: 在前端 Portfolio 页面点击 "授权" 按钮\n`);
  }

  if (stats.inUserWallet.length > 0 && stats.userApprovedToNewVault) {
    console.log(`  ✅ 所有准备就绪! 可以在前端挂单了！`);
    console.log(`     访问: http://localhost:3001/portfolio\n`);
  }

  if (stats.inUserWallet.length === 0 && stats.inNewVault.length === 0) {
    console.log(`  ⚠️  没有可挂单的 NFT`);
    if (stats.inOldVault.length > 0) {
      console.log(`     原因: ${stats.inOldVault.length} 个 NFT 在旧 Vault 中`);
    } else {
      console.log(`     原因: 用户钱包中没有 NFT`);
    }
    console.log(``);
  }

  console.log("=".repeat(80) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ 错误:", error.message);
    process.exit(1);
  });
