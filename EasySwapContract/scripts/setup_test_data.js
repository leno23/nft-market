const { ethers } = require("hardhat")
const { Side, SaleKind } = require("../test/common")
const { toBn } = require("evm-bn")

// 更新为你的合约地址
const esDex_address = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9"
const esVault_address = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"

let esDex, esVault, testERC721
let deployer

async function main() {
    [deployer] = await ethers.getSigners()
    console.log("\n=== 设置测试数据 ===")
    console.log("部署者账户:", deployer.address)
    console.log("账户余额:", ethers.utils.formatEther(await deployer.getBalance()), "ETH\n")

    // 1. 部署测试 NFT 合约
    console.log("步骤 1: 部署测试 NFT 合约...")
    const TestERC721 = await ethers.getContractFactory("TestERC721")
    testERC721 = await TestERC721.deploy()
    await testERC721.deployed()
    console.log("✓ TestERC721 deployed to:", testERC721.address)

    // 2. Mint 一些 NFT
    console.log("\n步骤 2: Mint 10 个 NFT...")
    let tx = await testERC721.mint(deployer.address, 10)
    await tx.wait()
    console.log("✓ Minted 10 NFTs to deployer")
    console.log("  Transaction:", tx.hash)

    // 3. 连接到 DEX 和 Vault
    console.log("\n步骤 3: 连接到合约...")
    esDex = await ethers.getContractAt("EasySwapOrderBook", esDex_address)
    esVault = await ethers.getContractAt("EasySwapVault", esVault_address)
    console.log("✓ Connected to EasySwapOrderBook:", esDex_address)
    console.log("✓ Connected to EasySwapVault:", esVault_address)

    // 4. 授权 Vault 管理 NFT
    console.log("\n步骤 4: 授权 Vault 管理 NFT...")
    tx = await testERC721.setApprovalForAll(esVault_address, true)
    await tx.wait()
    console.log("✓ Approved Vault to manage NFTs")

    // 5. 创建 3 个测试订单
    console.log("\n步骤 5: 创建测试订单...")
    const prices = ["0.001", "0.002", "0.003"] // ETH prices
    
    for (let i = 0; i < 3; i++) {
        const tokenId = i + 1
        const price = ethers.utils.parseEther(prices[i])
        
        const order = {
            side: Side.Ask, // 卖单
            saleKind: SaleKind.FixedPriceForItem,
            maker: deployer.address,
            nft: testERC721.address,
            tokenId: tokenId,
            price: price,
            currency: ethers.constants.AddressZero, // ETH
            expirationTime: Math.floor(Date.now() / 1000) + 86400 * 7, // 7天后过期
            salt: Date.now() + i
        }

        tx = await esDex.makeOrders([order])
        const receipt = await tx.wait()
        console.log(`✓ Created order #${i + 1}: NFT #${tokenId} at ${prices[i]} ETH`)
        console.log(`  Transaction: ${tx.hash}`)
    }

    console.log("\n=== 测试数据设置完成 ===")
    console.log("\n📋 总结:")
    console.log(`NFT 合约: ${testERC721.address}`)
    console.log(`已 Mint: 10 个 NFT (ID: 1-10)`)
    console.log(`已创建: 3 个卖单 (NFT #1, #2, #3)`)
    
    console.log("\n🔗 在 Sepolia Etherscan 查看:")
    console.log(`NFT 合约: https://sepolia.etherscan.io/address/${testERC721.address}`)
    console.log(`DEX 合约: https://sepolia.etherscan.io/address/${esDex_address}`)
    
    console.log("\n⏳ 接下来:")
    console.log("1. 等待 EasySwapSync 同步数据 (约 1-2 分钟)")
    console.log("2. 在前端访问: http://localhost:3000")
    console.log("3. 查看 collections 页面应该能看到测试数据")
    console.log("\n4. 测试 API:")
    console.log("   curl http://localhost:8081/api/v1/collections/ranking?limit=10&range=1d")
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })

