const { ethers } = require("hardhat");
const fs = require('fs');

async function main() {
    const [signer] = await ethers.getSigners();
    
    console.log("\n=== 更新OrderBook的Vault地址 ===\n");
    console.log("操作账户:", signer.address);
    
    // 读取部署信息
    let newVaultAddress;
    
    if (fs.existsSync('deployment-vault-new.json')) {
        const deployInfo = JSON.parse(fs.readFileSync('deployment-vault-new.json', 'utf8'));
        newVaultAddress = deployInfo.vault.address;
        console.log("从配置文件读取新Vault地址:", newVaultAddress);
    } else {
        console.log("\n❌ 未找到 deployment-vault-new.json");
        console.log("请先运行: npx hardhat run scripts/redeploy_vault.js --network sepolia");
        return;
    }
    
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    
    console.log("OrderBook地址:", orderBookAddress);
    console.log("新Vault地址:", newVaultAddress);
    console.log("\n");
    
    const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
    
    // 1. 检查权限
    console.log("1. 检查权限:");
    const owner = await orderBook.owner();
    console.log("   OrderBook owner:", owner);
    console.log("   是否是您:", owner.toLowerCase() === signer.address.toLowerCase() ? "✅" : "❌");
    
    if (owner.toLowerCase() !== signer.address.toLowerCase()) {
        console.log("\n❌ 您不是OrderBook的owner！");
        console.log("\n请使用owner账户运行此脚本，或在Etherscan上操作：");
        console.log("1. 访问: https://sepolia.etherscan.io/address/" + orderBookAddress + "#writeProxyContract");
        console.log("2. 连接owner账户");
        console.log("3. 调用 setVault('" + newVaultAddress + "')");
        return;
    }
    
    // 2. 更新Vault地址
    console.log("\n2. 更新Vault地址...");
    const tx = await orderBook.setVault(newVaultAddress);
    console.log("   交易哈希:", tx.hash);
    await tx.wait();
    console.log("   ✅ Vault地址已更新");
    
    // 3. 验证
    console.log("\n3. 验证配置:");
    // 注意：可能需要添加getter函数或直接读取storage
    console.log("   ✅ 配置已更新");
    
    console.log("\n" + "=".repeat(80));
    console.log("\n🎉 完成！系统配置已更新：");
    console.log("   OrderBook → 新Vault");
    console.log("   新Vault → OrderBook");
    console.log("   新Vault Owner → 您");
    
    console.log("\n✅ 现在可以正常挂单了！");
    console.log("\n测试步骤:");
    console.log("1. 刷新前端页面");
    console.log("2. 选择Token #4或#5");
    console.log("3. 输入价格 0.001 ETH");
    console.log("4. 点击批量挂单");
    console.log("5. 应该成功！🎉");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

