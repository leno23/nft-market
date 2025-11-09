const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();
    
    const newOwner = "0xf0aC9747345c23B6ba451d9103F8C2785800998D"; // 您的地址
    const orderBookAddress = "0x137b3c2339926B34C5012FA2dE8344da2AC72D11";
    
    console.log("\n=== 重新部署Vault合约 ===\n");
    console.log("部署者:", deployer.address);
    console.log("新Owner:", newOwner);
    console.log("OrderBook地址:", orderBookAddress);
    console.log("\n");
    
    // 1. 部署新的Vault合约（直接部署）
    console.log("1. 部署Vault合约...");
    const EasySwapVault = await ethers.getContractFactory("EasySwapVault");
    
    const vault = await EasySwapVault.deploy();
    await vault.deployed();
    
    console.log("   ✅ Vault部署成功！");
    console.log("   合约地址:", vault.address);
    
    // 初始化合约
    console.log("\n1.1. 初始化Vault合约...");
    const initTx = await vault.initialize();
    console.log("   交易哈希:", initTx.hash);
    await initTx.wait();
    console.log("   ✅ Vault已初始化");
    
    const implementationAddress = vault.address;
    
    // 2. 设置OrderBook地址
    console.log("\n2. 配置OrderBook地址...");
    const tx1 = await vault.setOrderBook(orderBookAddress);
    console.log("   交易哈希:", tx1.hash);
    await tx1.wait();
    console.log("   ✅ OrderBook已配置");
    
    // 3. 验证配置
    console.log("\n3. 验证配置:");
    const owner = await vault.owner();
    const configuredOrderBook = await vault.orderBook();
    console.log("   Owner:", owner);
    console.log("   OrderBook:", configuredOrderBook);
    
    // 4. 如果部署者不是目标owner，转移所有权
    if (deployer.address.toLowerCase() !== newOwner.toLowerCase()) {
        console.log("\n4. 转移所有权...");
        const tx2 = await vault.transferOwnership(newOwner);
        console.log("   交易哈希:", tx2.hash);
        await tx2.wait();
        
        const finalOwner = await vault.owner();
        console.log("   ✅ 所有权已转移到:", finalOwner);
    } else {
        console.log("\n4. ✅ 部署者就是目标owner，无需转移");
    }
    
    // 5. 保存部署信息
    console.log("\n" + "=".repeat(80));
    console.log("\n📝 部署信息汇总:");
    console.log("   Vault合约地址:", vault.address);
    console.log("   Owner:", newOwner);
    console.log("   OrderBook:", orderBookAddress);
    
    console.log("\n⚠️  重要：接下来需要更新OrderBook合约！");
    console.log("\n📌 需要执行的操作:");
    console.log("   1. 用OrderBook的owner账户运行:");
    console.log("      npx hardhat run scripts/update_orderbook_vault.js --network sepolia");
    console.log("\n   或在Etherscan上手动操作:");
    console.log("   访问: https://sepolia.etherscan.io/address/" + orderBookAddress + "#writeProxyContract");
    console.log("   调用 setVault('" + vault.address + "')");
    
    console.log("\n📄 保存部署信息到配置文件...");
    const fs = require('fs');
    const deployInfo = {
        network: "sepolia",
        timestamp: new Date().toISOString(),
        vault: {
            address: vault.address,
            owner: newOwner,
            orderBook: orderBookAddress
        },
        orderBook: {
            address: orderBookAddress,
            needsUpdate: true,
            updateCommand: "npx hardhat run scripts/update_orderbook_vault.js --network sepolia"
        }
    };
    
    fs.writeFileSync(
        'deployment-vault-new.json',
        JSON.stringify(deployInfo, null, 2)
    );
    console.log("   ✅ 已保存到 deployment-vault-new.json");
    
    console.log("\n✅ Vault部署完成！");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

