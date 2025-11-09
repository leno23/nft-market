const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    
    const nft = await ethers.getContractAt("TestERC721", nftAddress);
    
    console.log("\n=== Token #4 授权详情 ===\n");
    
    const owner = await nft.ownerOf(4);
    const approved = await nft.getApproved(4);
    const isApprovedForAllToVault = await nft.isApprovedForAll(owner, vaultAddress);
    const isApprovedForAllToOrderBook = await nft.isApprovedForAll(owner, orderBookAddress);
    
    console.log("拥有者:", owner);
    console.log("\n单独授权(getApproved):", approved);
    console.log("  →授权给Vault?", approved.toLowerCase() === vaultAddress.toLowerCase() ? "✅ 是" : "❌ 否");
    console.log("  →授权给OrderBook?", approved.toLowerCase() === orderBookAddress.toLowerCase() ? "✅ 是" : "❌ 否");
    
    console.log("\n全部授权(isApprovedForAll):");
    console.log("  →授权给Vault?", isApprovedForAllToVault ? "✅ 是" : "❌ 否");
    console.log("  →授权给OrderBook?", isApprovedForAllToOrderBook ? "✅ 是" : "❌ 否");
    
    console.log("\n💡 结论:");
    const canVaultTransfer = (approved.toLowerCase() === vaultAddress.toLowerCase()) || isApprovedForAllToVault;
    console.log("  Vault可以转移此NFT?", canVaultTransfer ? "✅ 是" : "❌ 否 - 这就是问题所在！");
}

main().catch(console.error);
