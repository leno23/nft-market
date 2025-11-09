const { ethers } = require("hardhat")
const { Side, SaleKind } = require("../test/common")
const { toBn } = require("evm-bn")

// 更新为实际部署的合约地址
const esDex_address = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11"
const esVault_address = "0xBA462E8daa93988288645F6B6B919f93740342Fd"
const nft_address = "0xbFF52f7E3f0c94A85a74CBc8f994AE483F57f8c1" // 刚部署的 NFT

async function main() {
    const [deployer] = await ethers.getSigners()
    console.log("\n=== 创建测试订单 ===")
    console.log("部署者:", deployer.address)

    // 连接到合约
    const esDex = await ethers.getContractAt("EasySwapOrderBook", esDex_address)
    
    // 创建 3 个测试订单
    const prices = ["0.001", "0.002", "0.003"]
    const now = Math.floor(Date.now() / 1000)
    
    for (let i = 0; i < 3; i++) {
        const tokenId = i + 1
        const order = {
            side: Side.List, // 卖单
            saleKind: SaleKind.FixedPriceForItem,
            maker: deployer.address,
            nft: [tokenId, nft_address, 1], // [tokenId, nftAddress, amount]
            price: toBn(prices[i]),
            expiry: now + 86400 * 7, // 7天后过期
            salt: Date.now() + i,
        }

        console.log(`\n创建订单 #${i + 1}:`)
        console.log(`  NFT: ${nft_address} #${tokenId}`)
        console.log(`  价格: ${prices[i]} ETH`)
        
        try {
            const tx = await esDex.makeOrders([order])
            const receipt = await tx.wait()
            console.log(`  ✓ 成功! TX: ${tx.hash}`)
        } catch (error) {
            console.log(`  ✗ 失败:`, error.reason || error.message)
        }
    }

    console.log("\n=== 订单创建完成 ===")
    console.log("\n等待 1-2 分钟让 EasySwapSync 同步数据...")
    console.log("然后访问前端查看: http://localhost:3000")
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })







