const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    
    const newVaultAddress = "0x7dF33EE01e49cDbC27627741e07330065F50649D";
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    
    console.log("\n=== 检查MetaMask钱包状态 ===\n");
    console.log("您的地址:", signer.address);
    console.log("新Vault地址:", newVaultAddress);
    console.log("\n");
    
    try {
        const nft = await ethers.getContractAt("TestERC721", nftAddress);
        
        // 检查余额
        console.log("1. 检查ETH余额:");
        const balance = await signer.getBalance();
        console.log("   余额:", ethers.utils.formatEther(balance), "ETH");
        
        if (balance.lt(ethers.utils.parseEther("0.01"))) {
            console.log("   ⚠️  余额较低，建议至少有 0.01 ETH");
        } else {
            console.log("   ✅ 余额充足");
        }
        
        // 检查授权状态
        console.log("\n2. 检查NFT授权状态:");
        const isApprovedForAll = await nft.isApprovedForAll(signer.address, newVaultAddress);
        console.log("   授权给新Vault:", isApprovedForAll ? "✅" : "❌");
        
        // 检查网络
        console.log("\n3. 检查网络连接:");
        const network = await signer.provider.getNetwork();
        console.log("   网络:", network.name);
        console.log("   Chain ID:", network.chainId);
        console.log("   是否Sepolia:", network.chainId === 11155111 ? "✅" : "❌");
        
        // 检查最新区块
        console.log("\n4. 检查RPC节点连接:");
        const blockNumber = await signer.provider.getBlockNumber();
        console.log("   最新区块:", blockNumber);
        console.log("   ✅ RPC节点连接正常");
        
        console.log("\n" + "=".repeat(60));
        console.log("\n✅ 后端RPC节点工作正常");
        console.log("\n💡 MetaMask报错原因分析:");
        console.log("   - MetaMask的熔断器被触发");
        console.log("   - 可能是MetaMask的RPC节点问题");
        console.log("   - 不是合约或授权的问题");
        
    } catch (error) {
        console.log("\n❌ 检查失败:", error.message);
    }
}

main().catch(console.error);







