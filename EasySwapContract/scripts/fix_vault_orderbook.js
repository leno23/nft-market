const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const correctOrderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    
    console.log("\n=== 修复Vault的OrderBook配置 ===\n");
    console.log("执行者:", signer.address);
    console.log("Vault地址:", vaultAddress);
    console.log("正确的OrderBook地址:", correctOrderBookAddress);
    console.log("\n");
    
    const vault = await ethers.getContractAt("EasySwapVault", vaultAddress);
    
    // 检查owner
    const owner = await vault.owner();
    console.log("1. Vault owner:", owner);
    console.log("   是否是您:", owner.toLowerCase() === signer.address.toLowerCase() ? "✅" : "❌");
    
    if (owner.toLowerCase() !== signer.address.toLowerCase()) {
        console.log("\n❌ 您不是Vault的owner，无法修改配置");
        console.log("请联系owner:", owner);
        return;
    }
    
    // 检查当前配置
    const currentOrderBook = await vault.orderBook();
    console.log("\n2. 当前OrderBook配置:", currentOrderBook);
    
    if (currentOrderBook.toLowerCase() === correctOrderBookAddress.toLowerCase()) {
        console.log("   ✅ 配置已经正确");
        return;
    }
    
    // 修复配置
    console.log("\n3. 设置正确的OrderBook地址...");
    const tx = await vault.setOrderBook(correctOrderBookAddress);
    console.log("   交易哈希:", tx.hash);
    
    console.log("   等待确认...");
    await tx.wait();
    
    // 验证
    const newOrderBook = await vault.orderBook();
    console.log("\n4. 验证新配置:", newOrderBook);
    console.log("   是否正确:", newOrderBook.toLowerCase() === correctOrderBookAddress.toLowerCase() ? "✅" : "❌");
    
    if (newOrderBook.toLowerCase() === correctOrderBookAddress.toLowerCase()) {
        console.log("\n✅ 修复成功！");
        console.log("\n现在可以正常挂单了，请重试：");
        console.log("1. 刷新前端页面");
        console.log("2. 选择Token #4或#5");
        console.log("3. 输入价格 0.001");
        console.log("4. 点击批量挂单");
        console.log("5. 应该会成功！");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







