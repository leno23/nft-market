const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67"; // Troll NFT
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const newVaultAddress = "0x7dF33EE01e49cDbC27627741e07330065F50649D";
    const tokenId = 4;
    
    console.log("\n=== 测试新Vault配置下的挂单功能 ===\n");
    console.log("用户地址:", signer.address);
    console.log("NFT合约:", nftAddress);
    console.log("OrderBook:", orderBookAddress);
    console.log("新Vault:", newVaultAddress);
    console.log("测试Token ID:", tokenId);
    console.log("\n");
    
    const nft = await ethers.getContractAt("TestERC721", nftAddress);
    const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
    const vault = await ethers.getContractAt("EasySwapVault", newVaultAddress);
    
    // 1. 验证配置
    console.log("=== 步骤1: 验证配置 ===");
    const vaultOwner = await vault.owner();
    const vaultOrderBook = await vault.orderBook();
    console.log("  Vault Owner:", vaultOwner);
    console.log("  Vault配置的OrderBook:", vaultOrderBook);
    console.log("  配置正确:", vaultOrderBook.toLowerCase() === orderBookAddress.toLowerCase() ? "✅" : "❌");
    console.log("\n");
    
    // 2. 检查NFT所有权
    console.log("=== 步骤2: 检查NFT所有权 ===");
    const owner = await nft.ownerOf(tokenId);
    console.log("  Token #" + tokenId + " 所有者:", owner);
    console.log("  是否是您:", owner.toLowerCase() === signer.address.toLowerCase() ? "✅" : "❌");
    
    if (owner.toLowerCase() !== signer.address.toLowerCase()) {
        console.log("\n❌ NFT不属于您，无法挂单");
        return;
    }
    console.log("\n");
    
    // 3. 检查授权状态
    console.log("=== 步骤3: 检查授权状态 ===");
    const isApprovedForAll = await nft.isApprovedForAll(signer.address, newVaultAddress);
    const approvedAddress = await nft.getApproved(tokenId);
    console.log("  setApprovalForAll 状态:", isApprovedForAll ? "✅ 已授权" : "❌ 未授权");
    console.log("  单独授权地址:", approvedAddress);
    console.log("  单独授权给Vault:", approvedAddress.toLowerCase() === newVaultAddress.toLowerCase() ? "✅" : "❌");
    
    const hasApproval = isApprovedForAll || (approvedAddress.toLowerCase() === newVaultAddress.toLowerCase());
    
    if (!hasApproval) {
        console.log("\n⚠️  NFT未授权给新Vault，现在进行授权...");
        const approveTx = await nft.setApprovalForAll(newVaultAddress, true);
        console.log("  授权交易:", approveTx.hash);
        await approveTx.wait();
        console.log("  ✅ 授权成功");
    } else {
        console.log("  ✅ NFT已授权");
    }
    console.log("\n");
    
    // 4. 构造订单
    console.log("=== 步骤4: 构造订单 ===");
    const price = ethers.utils.parseEther("0.001");
    const expiry = Math.floor(Date.now() / 1000) + 86400 * 30; // 30天后过期
    const salt = Math.floor(Math.random() * 1000000);
    
    const order = {
        side: 0, // List
        saleKind: 1, // FixedPriceForItem
        maker: signer.address,
        nft: {
            tokenId: tokenId,
            collection: nftAddress,
            amount: 1
        },
        price: price,
        expiry: expiry,
        salt: salt
    };
    
    console.log("  订单详情:");
    console.log("    - Token ID:", tokenId);
    console.log("    - 价格:", ethers.utils.formatEther(price), "ETH");
    console.log("    - 过期时间:", new Date(expiry * 1000).toLocaleString());
    console.log("    - Salt:", salt);
    console.log("\n");
    
    // 5. 估算Gas
    console.log("=== 步骤5: 估算Gas ===");
    try {
        const gasEstimate = await orderBook.estimateGas.makeOrders([order]);
        console.log("  预估Gas:", gasEstimate.toString());
        console.log("  ✅ Gas估算成功 - 订单可以执行");
        console.log("\n");
    } catch (error) {
        console.log("  ❌ Gas估算失败:");
        console.log("  ", error.reason || error.message);
        console.log("\n  这意味着交易会失败，原因可能是:");
        console.log("  1. NFT未正确授权");
        console.log("  2. OrderBook和Vault配置不匹配");
        console.log("  3. 其他合约逻辑错误");
        return;
    }
    
    // 6. 执行挂单（可选）
    console.log("=== 步骤6: 执行挂单 ===");
    console.log("  是否执行实际挂单? (在脚本中设置 EXECUTE_LISTING=true)");
    
    if (process.env.EXECUTE_LISTING === "true") {
        console.log("\n  🚀 执行挂单交易...");
        try {
            const tx = await orderBook.makeOrders([order]);
            console.log("  交易哈希:", tx.hash);
            console.log("  等待确认...");
            const receipt = await tx.wait();
            console.log("  ✅ 挂单成功！");
            console.log("  Gas使用:", receipt.gasUsed.toString());
            console.log("\n  🎉 恭喜！新Vault配置下挂单完全正常！");
        } catch (error) {
            console.log("  ❌ 挂单失败:");
            console.log("  ", error.reason || error.message);
        }
    } else {
        console.log("  ⏸️  跳过实际挂单（仅测试）");
        console.log("\n  要执行实际挂单，运行:");
        console.log("  EXECUTE_LISTING=true npx hardhat run scripts/test_listing_with_new_vault.js --network sepolia");
    }
    
    console.log("\n" + "=".repeat(80));
    console.log("\n✅ 测试完成！");
    console.log("\n📋 总结:");
    console.log("  ✅ Vault配置正确");
    console.log("  ✅ NFT所有权确认");
    console.log("  ✅ NFT授权确认");
    console.log("  ✅ Gas估算成功");
    console.log("\n💡 现在可以在前端尝试挂单了！");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

