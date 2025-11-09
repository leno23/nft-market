const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    
    const userAddress = "0xf0aC9747345c23B6ba451d9103F8C2785800998D";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    
    console.log("\n=== NFT 授权状态检查 ===\n");
    console.log("用户地址:", userAddress);
    console.log("Vault地址:", vaultAddress);
    console.log("NFT合约:", nftAddress);
    console.log("\n");
    
    const abi = [
        "function name() view returns (string)",
        "function ownerOf(uint256 tokenId) view returns (address)",
        "function getApproved(uint256 tokenId) view returns (address)",
        "function isApprovedForAll(address owner, address operator) view returns (bool)"
    ];
    
    const nft = new ethers.Contract(nftAddress, abi, deployer);
    
    try {
        const name = await nft.name();
        console.log(`NFT名称: ${name}`);
        console.log("=".repeat(80));
        
        // 检查钱包中的NFT（#4-10）
        const tokensToCheck = [4, 5, 6, 7, 8, 9, 10];
        
        for (const tokenId of tokensToCheck) {
            try {
                const owner = await nft.ownerOf(tokenId);
                
                if (owner.toLowerCase() === userAddress.toLowerCase()) {
                    const approved = await nft.getApproved(tokenId);
                    const isApprovedForAll = await nft.isApprovedForAll(owner, vaultAddress);
                    
                    console.log(`\n🎨 Token #${tokenId}:`);
                    console.log(`   拥有者: ${owner}`);
                    console.log(`   位置: ✅ 用户钱包`);
                    console.log(`   单独授权(getApproved): ${approved}`);
                    console.log(`   授权地址是否为Vault: ${approved.toLowerCase() === vaultAddress.toLowerCase() ? '✅ 是' : '❌ 否'}`);
                    console.log(`   全部授权(isApprovedForAll): ${isApprovedForAll ? '✅ 已授权' : '❌ 未授权'}`);
                    
                    const canTransfer = (approved.toLowerCase() === vaultAddress.toLowerCase() || isApprovedForAll);
                    console.log(`   💡 可以转移到Vault: ${canTransfer ? '✅ 是' : '❌ 否'}`);
                    
                    if (!canTransfer) {
                        console.log(`   ⚠️  需要授权！运行以下命令授权:`);
                        console.log(`      npx hardhat run scripts/approve_nft.js --network sepolia`);
                    }
                }
            } catch (err) {
                // Token不存在或无法访问
            }
        }
        
        console.log("\n" + "=".repeat(80));
        console.log("\n📝 说明:");
        console.log("  - NFT必须授权给Vault才能挂单");
        console.log("  - 授权方式：单独授权(approve) 或 全部授权(setApprovalForAll)");
        console.log("  - 前端会自动请求授权，但需要用户在钱包中确认\n");
        
    } catch (error) {
        console.error("错误:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });







