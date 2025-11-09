const { ethers } = require("hardhat");

async function main() {
    const userAddress = "0xf0aC9747345c23B6ba451d9103F8C2785800998D";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    
    // 获取所有部署的NFT合约
    const nftContracts = [
        "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67", // TestERC721
    ];
    
    console.log("\n=== NFT 所有权和授权检查 ===\n");
    console.log("用户地址:", userAddress);
    console.log("Vault地址:", vaultAddress);
    console.log("\n");
    
    for (const nftAddress of nftContracts) {
        console.log(`检查 NFT 合约: ${nftAddress}`);
        console.log("=".repeat(80));
        
        try {
            const nft = await ethers.getContractAt("TestERC721", nftAddress);
            const name = await nft.name();
            const symbol = await nft.symbol();
            
            console.log(`名称: ${name} (${symbol})`);
            
            // 检查token ID 1, 2, 3
            for (let tokenId = 1; tokenId <= 10; tokenId++) {
                try {
                    const owner = await nft.ownerOf(tokenId);
                    const approved = await nft.getApproved(tokenId);
                    const isApprovedForAll = await nft.isApprovedForAll(owner, vaultAddress);
                    
                    const isUserOwner = owner.toLowerCase() === userAddress.toLowerCase();
                    const isVaultOwner = owner.toLowerCase() === vaultAddress.toLowerCase();
                    const isApprovedToVault = approved.toLowerCase() === vaultAddress.toLowerCase();
                    
                    if (isUserOwner || isVaultOwner) {
                        console.log(`\nToken ID ${tokenId}:`);
                        console.log(`  拥有者: ${owner}`);
                        console.log(`  位置: ${isUserOwner ? '👤 用户钱包' : '🏦 Vault合约'}`);
                        console.log(`  单个授权: ${approved} ${isApprovedToVault ? '✅ 已授权给Vault' : '❌ 未授权'}`);
                        console.log(`  全部授权: ${isApprovedForAll ? '✅ 已授权所有' : '❌ 未授权所有'}`);
                        console.log(`  可挂单: ${isUserOwner && (isApprovedToVault || isApprovedForAll) ? '✅ 是' : '❌ 否'}`);
                        
                        if (isUserOwner && !isApprovedToVault && !isApprovedForAll) {
                            console.log(`  ⚠️  需要授权才能挂单！`);
                        }
                        
                        if (isVaultOwner) {
                            console.log(`  ℹ️  此NFT已在Vault中，可能已挂单`);
                        }
                    }
                } catch (err) {
                    // Token不存在，跳过
                }
            }
            
            console.log("\n");
            
        } catch (error) {
            console.error(`错误: ${error.message}`);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







