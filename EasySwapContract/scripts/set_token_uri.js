const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    
    // 部署的 TestERC721 合约地址
    const nftContractAddress = "0xbFF52f7E3f0c94A85a74CBc8f994AE483F57f8c1";
    
    console.log("=== 设置 NFT Token URI ===");
    console.log("操作账户:", deployer.address);
    console.log("NFT 合约:", nftContractAddress);
    
    // 连接到已部署的合约
    const TestERC721 = await ethers.getContractFactory("TestERC721");
    const nft = await TestERC721.attach(nftContractAddress);
    
    // 使用一个公开的测试 NFT 元数据 URL
    // 这个 URL 返回标准的 ERC721 元数据格式
    const testMetadataUrl = "https://ipfs.io/ipfs/QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/1";
    
    console.log("\n设置 Token URI:", testMetadataUrl);
    
    // 调用 setTokenURI 函数
    const tx = await nft.setTokenURI(testMetadataUrl);
    console.log("交易已发送:", tx.hash);
    
    await tx.wait();
    console.log("✓ Token URI 设置成功！");
    
    // 验证设置
    const uri = await nft.tokenURI(10);
    console.log("\n当前 Token URI:", uri);
    
    console.log("\n=== 说明 ===");
    console.log("现在您可以在 MetaMask 中重新导入 NFT，应该能看到图片了");
    console.log("NFT 合约地址:", nftContractAddress);
    console.log("Token ID: 10");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







