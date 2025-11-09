const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    const tokenId = 4;
    
    console.log("\n=== 尝试实际挂单 Token #4 ===\n");
    
    try {
        const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
        
        const order = {
            side: 0, // List
            saleKind: 1, // FixedPriceForItem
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
        
        console.log("订单参数:", {
            maker: order.maker,
            tokenId: order.nft.tokenId,
            price: ethers.utils.formatEther(order.price),
            expiry: new Date(order.expiry * 1000).toLocaleString(),
            salt: order.salt
        });
        
        console.log("\n发送交易...");
        const tx = await orderBook.makeOrders([order], { value: 0, gasLimit: 500000 });
        console.log("交易哈希:", tx.hash);
        
        console.log("\n等待确认...");
        const receipt = await tx.wait();
        console.log("✅ 挂单成功！");
        console.log("Gas使用:", receipt.gasUsed.toString());
        
    } catch (error) {
        console.log("\n❌ 挂单失败！");
        console.log("错误信息:", error.message);
        
        if (error.error) {
            console.log("详细错误:", error.error);
        }
        
        if (error.reason) {
            console.log("失败原因:", error.reason);
        }
        
        // 尝试解析revert原因
        if (error.data) {
            console.log("Revert data:", error.data);
        }
    }
}

main().catch(console.error);







