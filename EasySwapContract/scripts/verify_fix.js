const { ethers } = require("hardhat");

async function main() {
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const tokenId = 5;
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    
    console.log("\n=== 验证修复并测试挂单 ===\n");
    
    const vault = await ethers.getContractAt("EasySwapVault", vaultAddress);
    const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
    const [signer] = await ethers.getSigners();
    
    // 1. 检查配置
    console.log("1. 检查Vault配置:");
    const configuredOrderBook = await vault.orderBook();
    console.log("   配置的OrderBook:", configuredOrderBook);
    console.log("   期望的OrderBook:", orderBookAddress);
    const isCorrect = configuredOrderBook.toLowerCase() === orderBookAddress.toLowerCase();
    console.log("   是否正确:", isCorrect ? "✅" : "❌");
    
    if (!isCorrect) {
        console.log("\n❌ 配置还未修复！");
        console.log("请先按照 Etherscan修复步骤.md 进行修复");
        return;
    }
    
    console.log("\n✅ 配置已修复！");
    
    // 2. 测试挂单
    console.log("\n2. 测试挂单 Token #5:");
    
    const nft = await ethers.getContractAt("TestERC721", nftAddress);
    const owner = await nft.ownerOf(tokenId);
    console.log("   Token拥有者:", owner);
    console.log("   是否是您:", owner.toLowerCase() === signer.address.toLowerCase() ? "✅" : "❌");
    
    if (owner.toLowerCase() !== signer.address.toLowerCase()) {
        console.log("\n   Token不属于您，无法测试");
        return;
    }
    
    // 检查授权
    const isApprovedForAll = await nft.isApprovedForAll(signer.address, vaultAddress);
    console.log("   是否已授权:", isApprovedForAll ? "✅" : "❌");
    
    const order = {
        side: 0,
        saleKind: 1,
        maker: signer.address,
        nft: {
            tokenId: tokenId,
            collection: nftAddress,
            amount: 1
        },
        price: ethers.utils.parseEther("0.001"),
        expiry: Math.floor(Date.now() / 1000) + 86400,
        salt: Date.now()
    };
    
    try {
        console.log("\n   估算Gas...");
        const gasEstimate = await orderBook.estimateGas.makeOrders([order], { value: 0 });
        console.log("   ✅ Gas估算成功:", gasEstimate.toString());
        console.log("\n🎉 挂单应该可以成功了！");
        console.log("\n是否执行实际挂单？(需要修改脚本添加确认逻辑)");
        
    } catch (error) {
        console.log("\n   ❌ Gas估算失败:", error.reason || error.message);
        console.log("   配置可能还有问题...");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







