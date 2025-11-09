const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("=== 为988d账号再mint 10个NFT ===");
    console.log("部署账户:", deployer.address);
    console.log("目标地址: 0xf0aC9747345c23B6ba451d9103F8C2785800998D");
    console.log("网络: Sepolia");

    // 目标地址
    const targetAddress = "0xf0aC9747345c23B6ba451d9103F8C2785800998D";

    // 1. 部署 TestERC721V2 合约
    console.log("\n📦 正在部署 TestERC721V2 合约...");
    const TestERC721V2 = await ethers.getContractFactory("TestERC721V2");
    const nft = await TestERC721V2.deploy();
    await nft.deployed();
    console.log("✓ TestERC721V2 部署成功:", nft.address);

    // 2. Mint 10 个 NFT 给目标地址，使用新的tokenId范围(21-30)
    console.log("\n🎨 正在 mint 10 个 NFT...");
    const tokenIds = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30]; // 使用新的tokenId避免冲突

    let tx = await nft.batchMint(targetAddress, tokenIds);
    await tx.wait();
    console.log("✓ 已 mint 10 个 NFT 到:", targetAddress);

    // 3. 为每个 NFT 设置不同的头像URI
    console.log("\n🖼️  正在为每个 NFT 设置不同的头像...");

    // 使用不同的头像图片URL（这里使用一些示例URL）
    const avatarURIs = [
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar1&backgroundColor=b6e3f4",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar2&backgroundColor=c0aede",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar3&backgroundColor=d1d4f9",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar4&backgroundColor=ffd93d",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar5&backgroundColor=ffb3ba",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar6&backgroundColor=bae1ff",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar7&backgroundColor=a8e6cf",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar8&backgroundColor=ffd1dc",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar9&backgroundColor=e6e6fa",
        "https://api.dicebear.com/7.x/avataaars/svg?seed=newavatar10&backgroundColor=f0e68c"
    ];

    tx = await nft.batchSetTokenURIs(tokenIds, avatarURIs);
    await tx.wait();
    console.log("✓ 已为所有 NFT 设置不同的头像");

    // 4. 验证每个 NFT
    console.log("\n📋 验证 NFT:");
    for (let i = 0; i < tokenIds.length; i++) {
        const tokenId = tokenIds[i];
        const owner = await nft.ownerOf(tokenId);
        const uri = await nft.tokenURI(tokenId);
        console.log(`  Token #${tokenId}:`);
        console.log(`    所有者: ${owner}`);
        console.log(`    头像: ${uri}`);
        console.log();
    }

    console.log("=== Mint完成 ===");
    console.log("NFT 合约地址:", nft.address);
    console.log("合约名称: Troll NFT (TROLL)");
    console.log("已 mint 数量: 10个");
    console.log("目标地址:", targetAddress);
    console.log("Token IDs: 21-30");

    console.log("\n📝 请更新以下配置:");
    console.log("1. 更新 EasySwapSync/config/config_import.toml 中的 NFT 合约地址");
    console.log("2. 在 MetaMask 中导入 NFT:");
    console.log("   - 合约地址:", nft.address);
    console.log("   - Token ID: 21-30 (任意选择)");

    console.log("\n🔗 在 Sepolia Etherscan 查看:");
    console.log(`https://sepolia.etherscan.io/address/${nft.address}`);

    console.log("\n🎨 头像预览:");
    for (let i = 0; i < tokenIds.length; i++) {
        console.log(`Token #${tokenIds[i]}: ${avatarURIs[i]}`);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
