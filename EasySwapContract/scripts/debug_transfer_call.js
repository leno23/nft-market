const { ethers } = require("hardhat");

async function main() {
    console.log("\n=== 调试NFT转移调用 ===\n");
    
    // 模拟Vault调用transferFrom
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    const userAddress = "0xf0aC9747345c23B6ba451d9103F8C2785800998D";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const tokenId = 4;
    
    // 准备transferFrom的calldata
    const iface = new ethers.utils.Interface([
        "function transferFrom(address from, address to, uint256 tokenId)"
    ]);
    
    const calldata = iface.encodeFunctionData("transferFrom", [
        userAddress,
        vaultAddress,
        tokenId
    ]);
    
    console.log("transferFrom calldata:", calldata);
    console.log("\n参数:");
    console.log("  from:", userAddress);
    console.log("  to:", vaultAddress);
    console.log("  tokenId:", tokenId);
    
    // 检查selector
    console.log("\nFunction selector:", calldata.slice(0, 10));
    console.log("Expected: 0x23b872dd (transferFrom)");
    console.log("Vault uses: 0x42842e0e (safeTransferFrom)");
    
    console.log("\n❗ 发现问题：");
    console.log("合约使用的是 safeTransferFrom selector (0x42842e0e)");
    console.log("但这要求调用者是NFT的owner或被授权的operator");
    console.log("Vault不是owner，所以转移失败！");
    
    console.log("\n💡 解决方案：");
    console.log("Token #4 需要使用 setApprovalForAll 授权给Vault");
    console.log("而不是使用 approve 单独授权");
}

main().catch(console.error);







