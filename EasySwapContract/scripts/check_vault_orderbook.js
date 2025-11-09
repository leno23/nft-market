const { ethers } = require("hardhat");

async function main() {
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const expectedOrderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    
    console.log("\n=== 检查Vault的OrderBook配置 ===\n");
    
    const vault = await ethers.getContractAt("EasySwapVault", vaultAddress);
    
    const actualOrderBook = await vault.orderBook();
    console.log("Vault配置的OrderBook:", actualOrderBook);
    console.log("期望的OrderBook:", expectedOrderBookAddress);
    console.log("是否匹配:", actualOrderBook.toLowerCase() === expectedOrderBookAddress.toLowerCase() ? "✅" : "❌");
    
    if (actualOrderBook.toLowerCase() !== expectedOrderBookAddress.toLowerCase()) {
        console.log("\n❌ 问题找到了！");
        console.log("Vault配置的OrderBook地址不正确！");
        console.log("\n💡 需要执行修复:");
        console.log("运行: npx hardhat run scripts/fix_vault_orderbook.js --network sepolia");
    } else {
        console.log("\n✅ Vault配置正确");
        console.log("问题可能在其他地方...");
    }
}

main().catch(console.error);
