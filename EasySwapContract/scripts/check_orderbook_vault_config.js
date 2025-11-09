const { ethers } = require("hardhat");

async function main() {
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    
    console.log("\n=== 检查OrderBook和Vault配置 ===\n");
    
    const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
    const vault = await ethers.getContractAt("EasySwapVault", vaultAddress);
    
    // 1. 检查OrderBook的vault设置
    console.log("1. 检查OrderBook配置:");
    try {
        // 没有公开的getter，我们检查owner
        const orderBookOwner = await orderBook.owner();
        console.log("   OrderBook owner:", orderBookOwner);
    } catch (e) {
        console.log("   无法读取owner");
    }
    
    // 2. 检查Vault的OrderBook设置
    console.log("\n2. 检查Vault配置:");
    try {
        const vaultOrderBook = await vault.easySwapOrderBook();
        console.log("   Vault认为的OrderBook:", vaultOrderBook);
        console.log("   是否匹配:", vaultOrderBook.toLowerCase() === orderBookAddress.toLowerCase() ? "✅" : "❌");
        
        if (vaultOrderBook.toLowerCase() !== orderBookAddress.toLowerCase()) {
            console.log("\n❌ 问题找到了！");
            console.log("   Vault配置的OrderBook地址不匹配！");
            console.log("   期望:", orderBookAddress);
            console.log("   实际:", vaultOrderBook);
            console.log("\n💡 解决方案: 需要调用 vault.setEasySwapOrderBook() 设置正确的地址");
        }
    } catch (e) {
        console.log("   错误:", e.message);
    }
    
    // 3. 尝试调用一个简单的view函数
    console.log("\n3. 测试基本功能:");
    try {
        const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
        const nft = await ethers.getContractAt("TestERC721", nftAddress);
        
        // 测试一个简单的调用
        const name = await nft.name();
        console.log("   NFT名称:", name);
        
        // 测试NFT的safeTransferFrom函数签名
        const selector = ethers.utils.id("safeTransferFrom(address,address,uint256)").slice(0, 10);
        console.log("   safeTransferFrom selector:", selector);
        
    } catch (e) {
        console.log("   错误:", e.message);
    }
}

main().catch(console.error);







