const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    const tokenId = 4;
    
    console.log("\n=== 测试挂单 Token #4 ===\n");
    console.log("签名者地址:", signer.address);
    console.log("OrderBook地址:", orderBookAddress);
    console.log("NFT地址:", nftAddress);
    console.log("Token ID:", tokenId);
    console.log("\n");
    
    try {
        // 1. 检查NFT拥有者
        const nftContract = await ethers.getContractAt("TestERC721", nftAddress);
        const owner = await nftContract.ownerOf(tokenId);
        console.log("1. NFT拥有者:", owner);
        console.log("   是否是签名者:", owner.toLowerCase() === signer.address.toLowerCase());
        
        // 2. 检查授权
        const approved = await nftContract.getApproved(tokenId);
        const isApprovedForAll = await nftContract.isApprovedForAll(owner, orderBookAddress);
        console.log("\n2. 授权状态:");
        console.log("   getApproved:", approved);
        console.log("   是否授权给OrderBook:", approved.toLowerCase() === orderBookAddress.toLowerCase());
        console.log("   isApprovedForAll:", isApprovedForAll);
        
        // 3. 检查OrderBook合约
        const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
        console.log("\n3. OrderBook合约:");
        console.log("   合约地址:", orderBook.address);
        
        // 4. 尝试创建订单（estimate gas）
        console.log("\n4. 估算Gas:");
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
            expiry: Math.floor(Date.now() / 1000) + 86400, // 24小时后过期
            salt: Date.now()
        };
        
        try {
            const gasEstimate = await orderBook.estimateGas.makeOrders([order], { value: 0 });
            console.log("   预估Gas:", gasEstimate.toString());
            
            // 5. 检查余额
            const balance = await signer.getBalance();
            console.log("\n5. 钱包余额:", ethers.utils.formatEther(balance), "ETH");
            
            const gasPrice = await signer.getGasPrice();
            const estimatedCost = gasEstimate.mul(gasPrice);
            console.log("   预估交易费用:", ethers.utils.formatEther(estimatedCost), "ETH");
            console.log("   余额充足:", balance.gt(estimatedCost) ? "✅ 是" : "❌ 否");
            
        } catch (gasError) {
            console.log("   ❌ Gas估算失败:", gasError.reason || gasError.message);
            console.log("\n   这通常意味着交易会失败！");
            console.log("   可能的原因:");
            console.log("   - NFT未正确授权");
            console.log("   - NFT不属于您");
            console.log("   - NFT已经挂单");
            console.log("   - 合约逻辑错误");
        }
        
    } catch (error) {
        console.error("\n❌ 错误:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

