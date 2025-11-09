const { ethers } = require("hardhat");

async function main() {
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const [signer] = await ethers.getSigners();
    
    console.log("\n=== 检查OrderBook Owner ===\n");
    console.log("OrderBook地址:", orderBookAddress);
    console.log("当前账户:", signer.address);
    console.log("\n");
    
    const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
    
    const owner = await orderBook.owner();
    console.log("OrderBook Owner:", owner);
    console.log("是否是您:", owner.toLowerCase() === signer.address.toLowerCase() ? "✅ 是" : "❌ 否");
    
    if (owner.toLowerCase() === signer.address.toLowerCase()) {
        console.log("\n✅ 您是owner，可以直接更新Vault配置！");
    } else {
        console.log("\n❌ 您不是owner，需要使用owner账户操作");
    }
}

main().catch(console.error);







