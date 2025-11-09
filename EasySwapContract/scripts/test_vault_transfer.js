const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const tokenId = 4;
    
    console.log("\n=== 测试Vault能否转移NFT ===\n");
    
    const nft = await ethers.getContractAt("TestERC721", nftAddress);
    
    // 1. 检查当前状态
    const owner = await nft.ownerOf(tokenId);
    const approved = await nft.getApproved(tokenId);
    
    console.log("1. 当前状态:");
    console.log("   拥有者:", owner);
    console.log("   授权地址:", approved);
    console.log("   是否授权给Vault:", approved.toLowerCase() === vaultAddress.toLowerCase() ? "✅" : "❌");
    
    // 2. 尝试让Vault直接调用transferFrom
    console.log("\n2. 测试Vault能否调用transferFrom:");
    
    try {
        // 模拟Vault调用NFT的transferFrom
        // 注意：这需要Vault合约有相应的测试函数，或者我们直接测试
        
        // 方法1：检查Vault合约是否有权限
        const vault = await ethers.getContractAt("EasySwapVault", vaultAddress);
        console.log("   Vault合约地址:", vault.address);
        
        // 尝试估算gas - 如果能估算说明会成功
        try {
            // 我们不能直接调用Vault的depositNFT（需要OrderBook权限）
            // 但我们可以测试NFT合约的transferFrom
            
            const gasEstimate = await nft.estimateGas.transferFrom(owner, vaultAddress, tokenId, {
                from: vaultAddress  // 假设是Vault在调用
            });
            console.log("   ✅ Vault可以转移NFT");
            console.log("   预估Gas:", gasEstimate.toString());
        } catch (e) {
            console.log("   ❌ Vault无法转移NFT");
            console.log("   原因:", e.reason || e.message);
        }
        
    } catch (error) {
        console.log("   错误:", error.message);
    }
    
    // 3. 测试用户直接调用transferFrom到Vault
    console.log("\n3. 测试用户能否直接转移NFT到Vault:");
    try {
        const gasEstimate = await nft.estimateGas.transferFrom(owner, vaultAddress, tokenId);
        console.log("   ✅ 用户可以转移NFT到Vault");
        console.log("   预估Gas:", gasEstimate.toString());
        
        // 如果这个能成功，说明授权是好的，问题在Vault合约
    } catch (e) {
        console.log("   ❌ 用户也无法转移");
        console.log("   原因:", e.reason || e.message);
        console.log("\n   这说明授权有问题！");
    }
    
    // 4. 检查是否需要重新授权
    console.log("\n4. 建议:");
    console.log("   尝试重新授权Token #4:");
    console.log("   - 方法1: 在前端取消选择，重新选择Token #4");
    console.log("   - 方法2: 运行以下命令重新授权:");
    console.log("     npx hardhat run scripts/reapprove_token4.js --network sepolia");
}

main().catch(console.error);







