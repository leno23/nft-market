const { ethers } = require("hardhat");

async function main() {
    const [signer] = await ethers.getSigners();
    const nftAddress = "0x8A59347160a135E6EFbfeEfb5f13955163C0BF67";
    const vaultAddress = "0x49D92FC524260F69dfCb4415386dD03BfE211858";
    
    const nft = await ethers.getContractAt("TestERC721", nftAddress);
    
    for (let tokenId = 1; tokenId <= 10; tokenId++) {
        try {
            const owner = await nft.ownerOf(tokenId);
            console.log(`Token #${tokenId}: ${owner === signer.address ? '👤 钱包' : owner.toLowerCase() === vaultAddress.toLowerCase() ? '🏦 Vault' : '❓ 其他'}`);
        } catch (e) {
            // Token不存在
        }
    }
}

main().catch(console.error);
