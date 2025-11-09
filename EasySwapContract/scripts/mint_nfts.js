const { ethers } = require("hardhat")

const nft_address = "0xbFF52f7E3f0c94A85a74CBc8f994AE483F57f8c1"

async function main() {
    const [deployer] = await ethers.getSigners()
    console.log("\n=== Mint NFTs ===")
    console.log("部署者:", deployer.address)
    console.log("NFT 合约:", nft_address, "\n")
    
    const testERC721 = await ethers.getContractAt("TestERC721", nft_address)
    
    // Mint Token ID 1-9 (Token ID 10 already exists)
    for (let tokenId = 1; tokenId <= 9; tokenId++) {
        console.log(`Minting Token ID ${tokenId}...`)
        try {
            const tx = await testERC721.mint(deployer.address, tokenId)
            await tx.wait()
            console.log(`  ✓ Success! TX: ${tx.hash}`)
        } catch (error) {
            console.log(`  ✗ Failed:`, error.reason || error.message)
        }
    }
    
    console.log("\n=== 完成 ===")
    console.log("\n现在你可以在 MetaMask 中导入 NFT:")
    console.log("- 网络: Sepolia")
    console.log("- 合约地址:", nft_address)
    console.log("- Token ID: 1-10 任意")
    console.log("\n确保 MetaMask 账户是:", deployer.address)
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })







