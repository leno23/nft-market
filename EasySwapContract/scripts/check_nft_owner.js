const { ethers } = require("hardhat")

const nft_address = "0xbFF52f7E3f0c94A85a74CBc8f994AE483F57f8c1"

async function main() {
    console.log("\n=== 检查 NFT 所有权 ===\n")
    
    const testERC721 = await ethers.getContractAt("TestERC721", nft_address)
    
    console.log("NFT 合约地址:", nft_address)
    console.log("网络: Sepolia\n")
    
    // 检查前 10 个 Token ID
    for (let tokenId = 1; tokenId <= 10; tokenId++) {
        try {
            const owner = await testERC721.ownerOf(tokenId)
            console.log(`Token ID ${tokenId}: ${owner}`)
        } catch (error) {
            console.log(`Token ID ${tokenId}: 不存在或未 mint`)
        }
    }
    
    console.log("\n=== 你的账户信息 ===")
    const [signer] = await ethers.getSigners()
    console.log("当前账户:", signer.address)
    
    console.log("\n💡 提示:")
    console.log("1. 在 MetaMask 中切换到 NFT 所有者账户")
    console.log("2. 确保账户地址与上面显示的 owner 地址一致")
    console.log("3. 然后重新尝试导入 NFT")
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })







