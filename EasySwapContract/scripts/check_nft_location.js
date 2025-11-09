const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    
    const userAddress = "0xf0aC9747345c23B6ba451d9103F8C2785800998D";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    
    console.log("\n=== 检查 NFT 位置 ===\n");
    console.log("用户地址:", userAddress);
    console.log("Vault地址:", vaultAddress);
    console.log("NFT合约:", nftAddress);
    console.log("\n");
    
    // 使用简单的ERC721接口
    const abi = [
        "function name() view returns (string)",
        "function symbol() view returns (string)",
        "function ownerOf(uint256 tokenId) view returns (address)",
        "function getApproved(uint256 tokenId) view returns (address)",
        "function isApprovedForAll(address owner, address operator) view returns (bool)"
    ];
    
    const nft = new ethers.Contract(nftAddress, abi, deployer);
    
    try {
        const name = await nft.name();
        const symbol = await nft.symbol();
        console.log(`NFT名称: ${name} (${symbol})`);
        console.log("=".repeat(80));
        
        // 检查更多的token ID (1-50)
        let userWalletNFTs = [];
        let vaultNFTs = [];
        let otherNFTs = [];
        
        for (let tokenId = 1; tokenId <= 50; tokenId++) {
            try {
                const owner = await nft.ownerOf(tokenId);
                const approved = await nft.getApproved(tokenId);
                const isApprovedForAll = await nft.isApprovedForAll(owner, vaultAddress);
                
                if (owner.toLowerCase() === userAddress.toLowerCase()) {
                    const canList = (approved.toLowerCase() === vaultAddress.toLowerCase() || isApprovedForAll);
                    userWalletNFTs.push({
                        tokenId,
                        approved: approved.toLowerCase() === vaultAddress.toLowerCase(),
                        approvedForAll: isApprovedForAll,
                        canList
                    });
                } else if (owner.toLowerCase() === vaultAddress.toLowerCase()) {
                    vaultNFTs.push(tokenId);
                } else {
                    otherNFTs.push({ tokenId, owner });
                }
            } catch (err) {
                // Token不存在，跳过
            }
        }
        
        console.log("\n" + "=".repeat(80));
        console.log("\n📊 NFT 统计汇总:\n");
        
        console.log(`👤 用户钱包中的NFT (${userWalletNFTs.length}个):`);
        if (userWalletNFTs.length > 0) {
            userWalletNFTs.forEach(nft => {
                console.log(`   Token #${nft.tokenId}: ${nft.canList ? '✅ 可挂单' : '⚠️  需要授权'}`);
            });
        } else {
            console.log(`   ❌ 钱包中没有NFT`);
        }
        
        console.log(`\n🏦 Vault合约中的NFT (${vaultNFTs.length}个 - 已挂单):`);
        if (vaultNFTs.length > 0) {
            console.log(`   Token IDs: ${vaultNFTs.join(', ')}`);
        } else {
            console.log(`   ✅ 没有挂单的NFT`);
        }
        
        if (otherNFTs.length > 0) {
            console.log(`\n🔍 其他地址拥有的NFT (${otherNFTs.length}个):`);
            otherNFTs.forEach(nft => {
                console.log(`   Token #${nft.tokenId}: ${nft.owner}`);
            });
        }
        
        console.log("\n" + "=".repeat(80));
        console.log("\n💡 总结:");
        console.log(`  - 总NFT数量: ${userWalletNFTs.length + vaultNFTs.length} 个`);
        console.log(`  - 可挂单: ${userWalletNFTs.filter(n => n.canList).length} 个`);
        console.log(`  - 需要授权: ${userWalletNFTs.filter(n => !n.canList).length} 个`);
        console.log(`  - 已挂单: ${vaultNFTs.length} 个`);
        
        console.log("\n📝 说明:");
        console.log("  - 如果NFT在用户钱包中，需要授权后才能挂单");
        console.log("  - 如果NFT在Vault中，说明已经挂单，不能重复挂单");
        console.log("  - 如果要重新挂单，需要先在挂单记录中取消之前的订单\n");
        
    } catch (error) {
        console.error("错误:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

