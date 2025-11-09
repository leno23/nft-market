const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    
    console.log("=== 部署带多头像的 NFT 合约 ===");
    console.log("部署账户:", deployer.address);
    console.log("网络: Sepolia");
    
    // 1. 部署 TestERC721V2 合约
    console.log("\n📦 正在部署 TestERC721V2 合约...");
    const TestERC721V2 = await ethers.getContractFactory("TestERC721V2");
    const nft = await TestERC721V2.deploy();
    await nft.deployed();
    console.log("✓ TestERC721V2 部署成功:", nft.address);
    
    // 2. Mint 10 个 NFT
    console.log("\n🎨 正在 mint 10 个 NFT...");
    const tokenIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let tx = await nft.batchMint(deployer.address, tokenIds);
    await tx.wait();
    console.log("✓ 已 mint 10 个 NFT 到:", deployer.address);
    
    // 3. 为每个 NFT 设置不同的图片元数据
    // 使用 IPFS 上的测试 NFT 图片
    console.log("\n🖼️  正在为每个 NFT 设置不同的头像...");
    
    const metadataURIs = [
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/1",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/2",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/3",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/4",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/5",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/6",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/7",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/8",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/9",
        "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/10"
    ];
    
    tx = await nft.batchSetTokenURIs(tokenIds, metadataURIs);
    await tx.wait();
    console.log("✓ 已为所有 NFT 设置不同的头像");
    
    // 4. 验证每个 NFT 的 URI
    console.log("\n📋 验证 NFT 元数据:");
    for (let i = 0; i < tokenIds.length; i++) {
        const uri = await nft.tokenURI(tokenIds[i]);
        const owner = await nft.ownerOf(tokenIds[i]);
        console.log(`  Token #${tokenIds[i]}: ${uri}`);
        console.log(`    所有者: ${owner}`);
    }
    
    console.log("\n=== 部署完成 ===");
    console.log("NFT 合约地址:", nft.address);
    console.log("合约名称: Troll NFT (TROLL)");
    console.log("已 mint 数量:", tokenIds.length);
    console.log("\n📝 请更新以下配置:");
    console.log("1. 更新 EasySwapSync/config/config_import.toml 中的 NFT 合约地址");
    console.log("2. 在 MetaMask 中导入 NFT:");
    console.log("   - 合约地址:", nft.address);
    console.log("   - Token ID: 1-10 (任意选择)");
    console.log("\n🔗 在 Sepolia Etherscan 查看:");
    console.log(`https://sepolia.etherscan.io/address/${nft.address}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







