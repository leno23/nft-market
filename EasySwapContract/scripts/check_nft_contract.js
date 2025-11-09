const { ethers } = require("hardhat");

async function main() {
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    
    const provider = ethers.provider;
    
    // 检查合约
    const nft = await ethers.getContractAt(
        ["function name() view returns (string)", "function symbol() view returns (string)"],
        nftAddress
    );
    
    const name = await nft.name();
    const symbol = await nft.symbol();
    
    console.log("\nNFT合约信息:");
    console.log("地址:", nftAddress);
    console.log("名称:", name);
    console.log("符号:", symbol);
    
    // 这是TestERC721，不是TestERC721V2
    console.log("\n合约类型: TestERC721 (基于 ERC721Enumerable)");
}

main().catch(console.error);
