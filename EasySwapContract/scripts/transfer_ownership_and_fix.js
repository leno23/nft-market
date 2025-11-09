const { ethers } = require("hardhat");

async function main() {
    // 注意：需要在hardhat.config.js中配置owner的私钥
    // 或者使用 --network sepolia 并切换MetaMask到owner账户
    
    const [signer] = await ethers.getSigners();
    
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const newOwnerAddress = "0xf0aC9747345c23B6ba451d9103F8C2785800998D"; // 您的地址
    const correctOrderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    
    console.log("\n=== 转移所有权并修复配置 ===\n");
    console.log("当前操作账户:", signer.address);
    console.log("Vault地址:", vaultAddress);
    console.log("新owner:", newOwnerAddress);
    console.log("\n");
    
    const vault = await ethers.getContractAt("EasySwapVault", vaultAddress);
    
    // 1. 检查当前owner
    const currentOwner = await vault.owner();
    console.log("1. 当前owner:", currentOwner);
    
    if (currentOwner.toLowerCase() !== signer.address.toLowerCase()) {
        console.log("\n❌ 您不是当前owner！");
        console.log("请确保：");
        console.log("1. 在hardhat.config.js中配置了owner的私钥");
        console.log("2. 或者使用owner账户运行此脚本");
        console.log("\n当前owner是:", currentOwner);
        console.log("需要使用该账户运行此脚本");
        return;
    }
    
    // 2. 先修复OrderBook配置
    console.log("\n2. 修复OrderBook配置...");
    const currentOrderBook = await vault.orderBook();
    console.log("   当前OrderBook:", currentOrderBook);
    console.log("   正确OrderBook:", correctOrderBookAddress);
    
    if (currentOrderBook.toLowerCase() !== correctOrderBookAddress.toLowerCase()) {
        console.log("   设置新的OrderBook...");
        const tx1 = await vault.setOrderBook(correctOrderBookAddress);
        console.log("   交易哈希:", tx1.hash);
        await tx1.wait();
        console.log("   ✅ OrderBook已修复");
    } else {
        console.log("   ✅ OrderBook配置已正确");
    }
    
    // 3. 转移所有权
    if (currentOwner.toLowerCase() !== newOwnerAddress.toLowerCase()) {
        console.log("\n3. 转移所有权...");
        const tx2 = await vault.transferOwnership(newOwnerAddress);
        console.log("   交易哈希:", tx2.hash);
        await tx2.wait();
        console.log("   ✅ 所有权已转移到:", newOwnerAddress);
    } else {
        console.log("\n3. ✅ 所有权已经是正确的");
    }
    
    // 4. 验证
    const finalOwner = await vault.owner();
    const finalOrderBook = await vault.orderBook();
    
    console.log("\n4. 最终验证:");
    console.log("   Owner:", finalOwner);
    console.log("   OrderBook:", finalOrderBook);
    console.log("   是否正确:", 
        finalOwner.toLowerCase() === newOwnerAddress.toLowerCase() &&
        finalOrderBook.toLowerCase() === correctOrderBookAddress.toLowerCase() ? "✅" : "❌"
    );
    
    if (finalOwner.toLowerCase() === newOwnerAddress.toLowerCase() &&
        finalOrderBook.toLowerCase() === correctOrderBookAddress.toLowerCase()) {
        console.log("\n🎉 修复成功！现在可以正常挂单了！");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







