const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("=== 为本地网络账户Mint 100个不同的NFT ===");
    console.log("部署账户:", deployer.address);
    console.log("网络: localhost (Hardhat)");
    console.log("NFT 合约: 0x8A791620dd6260079BF849Dc5567aDC3F2FdC318");

    // 连接到已部署的TestERC721合约
    const testERC721 = await ethers.getContractAt("TestERC721", "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318");

    // 检查合约是否可用
    try {
        const name = await testERC721.name();
        console.log("✓ 合约连接成功:", name);
    } catch (error) {
        console.error("❌ 合约连接失败:", error.message);
        return;
    }

    // 单个mint 100个NFT
    console.log("\n🎨 开始mint 100个NFT...");

    const totalNFTs = 100;
    const startTokenId = 100; // 从100开始，避免与现有NFT冲突

    for (let tokenId = startTokenId; tokenId < startTokenId + totalNFTs; tokenId++) {
        try {
            const tx = await testERC721.mint(deployer.address, tokenId);
            await tx.wait();

            if (tokenId % 10 === 0) { // 每10个打印一次进度
                console.log(`✓ 已mint ${tokenId - startTokenId + 1} 个NFT (ID: ${tokenId})`);
            }
        } catch (error) {
            console.log(`❌ Mint Token #${tokenId}失败:`, error.reason || error.message);
        }
    }

    console.log("\n🖼️ 正在为合约设置不同的元数据URI...");

    // TestERC721合约的setTokenURI方法是为整个合约设置URI的，不是为单个token
    // 这里我们设置一个基础URI，然后通过tokenURI返回不同的内容
    const baseURI = "https://api.dicebear.com/7.x/avataaars/svg?seed=nft";
    try {
        await testERC721.setTokenURI(baseURI);
        console.log("✓ 已设置基础URI");
    } catch (error) {
        console.log("❌ 设置基础URI失败:", error.reason || error.message);
    }

    console.log("\n📋 验证前10个NFT:");

    // 验证前10个NFT
    for (let i = 0; i < 10; i++) {
        const tokenId = startTokenId + i;
        try {
            const owner = await testERC721.ownerOf(tokenId);
            const uri = await testERC721.tokenURI(tokenId);
            console.log(`  Token #${tokenId}:`);
            console.log(`    所有者: ${owner}`);
            console.log(`    URI: ${uri}${tokenId}&backgroundColor=${getRandomColor()}`);
            console.log();
        } catch (error) {
            console.log(`  Token #${tokenId}: 验证失败`);
        }
    }

    console.log("=== Mint完成 ===");
    console.log("NFT 合约地址: 0x8A791620dd6260079BF849Dc5567aDC3F2FdC318");
    console.log("合约名称: TestERC721");
    console.log("已 mint 数量: 100个");
    console.log("所有者地址:", deployer.address);
    console.log("Token IDs: 100-199");

    console.log("\n📝 配置更新:");
    console.log("1. NFT已在本地网络中创建完成");
    console.log("2. 可以在前端应用中查看和交易这些NFT");

    console.log("\n🎨 NFT预览示例:");
    for (let i = 0; i < 5; i++) {
        const tokenId = startTokenId + i;
        const uri = `${baseURI}${tokenId}&backgroundColor=${getRandomColor()}`;
        console.log(`Token #${tokenId}: ${uri}`);
    }
}

// 随机颜色生成函数
function getRandomColor() {
    const colors = [
        'b6e3f4', 'c0aede', 'd1d4f9', 'ffd93d', 'ffb3ba',
        'bae1ff', 'a8e6cf', 'ffd1dc', 'e6e6fa', 'f0e68c',
        '98d8c8', 'f7dc6f', 'bb8fce', '85c1e9', 'f8c471'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
