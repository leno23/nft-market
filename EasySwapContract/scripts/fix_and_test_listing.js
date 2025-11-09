const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    const tokenId = 5; // 改用Token #5测试
    
    console.log("\n=== 修复并测试挂单 ===\n");
    console.log("使用Token #5进行测试\n");
    
    const nft = await ethers.getContractAt("TestERC721", nftAddress);
    const orderBook = await ethers.getContractAt("EasySwapOrderBook", orderBookAddress);
    
    // 1. 检查Token #5的状态
    console.log("1. 检查Token #5:");
    const owner = await nft.ownerOf(tokenId);
    console.log("   拥有者:", owner);
    console.log("   是否是您:", owner.toLowerCase() === signer.address.toLowerCase() ? "✅" : "❌");
    
    if (owner.toLowerCase() !== signer.address.toLowerCase()) {
        console.log("\n❌ Token #5不在您的钱包中，无法测试");
        return;
    }
    
    // 2. 使用setApprovalForAll授权
    console.log("\n2. 使用setApprovalForAll授权给Vault:");
    const isApprovedForAll = await nft.isApprovedForAll(signer.address, vaultAddress);
    
    if (!isApprovedForAll) {
        console.log("   发送授权交易...");
        const approveTx = await nft.setApprovalForAll(vaultAddress, true);
        console.log("   交易哈希:", approveTx.hash);
        await approveTx.wait();
        console.log("   ✅ 授权成功");
    } else {
        console.log("   ✅ 已经授权");
    }
    
    // 3. 尝试挂单
    console.log("\n3. 尝试挂单:");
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
        console.log("   估算Gas...");
        const gasEstimate = await orderBook.estimateGas.makeOrders([order], { value: 0 });
        console.log("   预估Gas:", gasEstimate.toString());
        
        console.log("\n   发送挂单交易...");
        const listTx = await orderBook.makeOrders([order], { value: 0, gasLimit: gasEstimate.mul(120).div(100) });
        console.log("   交易哈希:", listTx.hash);
        
        console.log("\n   等待确认...");
        const receipt = await listTx.wait();
        
        if (receipt.status === 1) {
            console.log("\n✅ 挂单成功！");
            console.log("Gas使用:", receipt.gasUsed.toString());
            console.log("\n🎉 问题已解决！使用setApprovalForAll授权可以成功挂单");
            console.log("\n💡 解决方案: 前端需要使用setApprovalForAll而不是单独approve");
        } else {
            console.log("\n❌ 挂单失败");
        }
        
    } catch (error) {
        console.log("\n❌ 挂单失败:");
        console.log("   ", error.reason || error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







