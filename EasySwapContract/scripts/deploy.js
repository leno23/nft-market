const { ethers, upgrades } = require("hardhat")

/**  * 2025/02/15 in sepolia testnet
 * esVault contract deployed to: 0xaD65f3dEac0Fa9Af4eeDC96E95574AEaba6A2834
     esVault ImplementationAddress: 0x5D034EA7F15429Bcb9dFCBE08Ee493F001063AF0
     esVault AdminAddress: 0xe839419C14188F7b79a0E4C09cFaF612398e7795
   esDex contract deployed to: 0xcEE5AA84032D4a53a0F9d2c33F36701c3eAD5895
      esDex ImplementationAddress: 0x17B2d83BFE9089cd1D676dE8aebaDCA561f55c96
      esDex AdminAddress: 0xe839419C14188F7b79a0E4C09cFaF612398e7795
 */

async function main() {
  const [deployer] = await ethers.getSigners()
  console.log("Deploying contracts with account:", deployer.address)
  console.log("Account balance:", (await deployer.getBalance()).toString())

  // Deploy EasySwapVault
  console.log("\n=== Deploying EasySwapVault ===")
  let esVault = await ethers.getContractFactory("EasySwapVault")
  esVault = await upgrades.deployProxy(esVault, { initializer: 'initialize' });
  await esVault.deployed()
  console.log("esVault contract deployed to:", esVault.address)
  console.log("esVault ImplementationAddress:", await upgrades.erc1967.getImplementationAddress(esVault.address))
  console.log("esVault AdminAddress:", await upgrades.erc1967.getAdminAddress(esVault.address))

  // Deploy EasySwapOrderBook (DEX)
  console.log("\n=== Deploying EasySwapOrderBook ===")
  const newProtocolShare = 200;
  const newESVault = esVault.address;
  const EIP712Name = "EasySwapOrderBook";
  const EIP712Version = "1";
  let esDex = await ethers.getContractFactory("EasySwapOrderBook")
  esDex = await upgrades.deployProxy(esDex, [newProtocolShare, newESVault, EIP712Name, EIP712Version], { initializer: 'initialize' });
  await esDex.deployed()
  console.log("esDex contract deployed to:", esDex.address)
  console.log("esDex ImplementationAddress:", await upgrades.erc1967.getImplementationAddress(esDex.address))
  console.log("esDex AdminAddress:", await upgrades.erc1967.getAdminAddress(esDex.address))

  // Set OrderBook in Vault
  console.log("\n=== Setting OrderBook in Vault ===")
  const tx = await esVault.setOrderBook(esDex.address)
  await tx.wait()
  console.log("esVault setOrderBook tx:", tx.hash)

  console.log("\n=== Deployment Summary ===")
  console.log("EasySwapVault:", esVault.address)
  console.log("EasySwapOrderBook (DEX):", esDex.address)
  console.log("\nPlease update the dex_address in EasySwapSync/config/config_import.toml to:", esDex.address)
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
