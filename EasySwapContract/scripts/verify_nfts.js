const { ethers } = require("hardhat");

async function main() {
    console.log("=== 验证已mint的NFT ===");

    // 连接到TestERC721合约
    const testERC721 = await ethers.getContractAt("TestERC721", "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318");

    try {
        // 获取总供应量
        const totalSupply = await testERC721.totalSupply();
        console.log(`📊 合约总供应量: ${totalSupply} 个NFT`);

        // 检查我们mint的NFT范围 (100-199)
        const startTokenId = 100;
        const endTokenId = 199;
        let ownedCount = 0;

        console.log(`\n🔍 检查Token ID ${startTokenId} - ${endTokenId}:`);

        const [deployer] = await ethers.getSigners();
        console.log(`账户地址: ${deployer.address}\n`);

        for (let tokenId = startTokenId; tokenId <= endTokenId; tokenId++) {
            try {
                const owner = await testERC721.ownerOf(tokenId);
                if (owner === deployer.address) {
                    ownedCount++;
                }
                if (tokenId % 20 === 0) { // 每20个打印一次进度
                    console.log(`  已检查: ${tokenId - startTokenId + 1} 个NFT (${ownedCount} 个Owned)`);
                }
            } catch (error) {
                // Token不存在，跳过
            }
        }

        console.log(`\n✅ 验证结果:`);
        console.log(`  - 合约总供应量: ${totalSupply}`);
        console.log(`  - 账户拥有的NFT: ${ownedCount} 个 (ID: ${startTokenId}-${endTokenId})`);

        if (ownedCount === 100) {
            console.log(`  🎉 成功！所有100个NFT都已mint到账户`);
        } else {
            console.log(`  ⚠️  警告：期望100个，但只找到${ownedCount}个`);
        }

        // 显示一些示例NFT
        console.log(`\n🎨 NFT示例:`);
        for (let i = 0; i < 5; i++) {
            const tokenId = startTokenId + i;
            const uri = await testERC721.tokenURI(tokenId);
            console.log(`  Token #${tokenId}: ${uri}${tokenId}&backgroundColor=blue`);
        }

    } catch (error) {
        console.error("❌ 验证失败:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
