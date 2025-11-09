const { ethers } = require("hardhat");

async function main() {
    const signers = await ethers.getSigners();
    
    console.log("\n=== 配置的账户 ===\n");
    
    const vaultOwner = "0x5A7157d6Fd2aD4A9Edc4686758bE77aE480bfe6A";
    const yourAddress = "0xf0aC9747345c23B6ba451d9103F8C2785800998D";
    
    for (let i = 0; i < signers.length; i++) {
        const address = await signers[i].getAddress();
        console.log(`账户 ${i}: ${address}`);
        
        if (address.toLowerCase() === vaultOwner.toLowerCase()) {
            console.log("  ✅ 这是Vault的owner - 可以用来修复配置！");
        }
        if (address.toLowerCase() === yourAddress.toLowerCase()) {
            console.log("  ✅ 这是您的账户");
        }
    }
    
    console.log("\n提示：");
    console.log("如果账户0是owner，运行：npx hardhat run scripts/fix_as_owner.js --network sepolia");
    console.log("如果账户1是owner，需要修改脚本使用signers[1]");
}

main().catch(console.error);
