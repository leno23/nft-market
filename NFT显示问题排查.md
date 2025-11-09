# NFT显示问题排查

## 问题描述
前端页面只显示3个"已挂单"的NFT，但实际上用户拥有10个Troll NFT。

## 实际情况
根据智能合约查询结果：
- **Token #1, #2, #3**: 已挂单（在Vault合约中）✅
- **Token #4, #5, #6, #7, #8, #9, #10**: 在用户钱包中 ✅

其中：
- Token #4 和 #10 已授权给Vault，可以直接挂单
- Token #5, #6, #7, #8, #9 需要先授权才能挂单

## 前端应该显示
- **库存标签**: 应显示10个NFT（7个钱包中 + 3个已挂单）
- **挂单记录标签**: 应显示3个已挂单的NFT

## 排查步骤

### 1. 检查前端日志
打开浏览器开发者工具(F12)，查看Console输出：

```javascript
=== NFT 加载详情 ===
钱包 NFT: 26  // 所有NFT
Vault NFT: ?  // Vault中的NFT
钱包中的 Troll NFT: 7
Vault中的 Troll NFT: 3

=== 可挂单NFT详情 ===
所有NFT数量: ?
支持的集合数量: 1
支持的集合: ["0x8A59347160a135E6EFbfeEfb5f13955163C0BF67"]
可挂单NFT数量: 10  // 应该是10
其中钱包中的: 7
其中Vault中的: 3
```

### 2. 检查智能合约
使用检查脚本：
```bash
cd EasySwapContract
npx hardhat run scripts/check_nft_location.js --network sepolia
```

### 3. 检查Alchemy API
```bash
# 查看用户钱包中的NFT
curl "https://eth-sepolia.g.alchemy.com/nft/v3/API_KEY/getNFTsForOwner?owner=USER_ADDRESS&pageSize=100"

# 查看Vault中的NFT  
curl "https://eth-sepolia.g.alchemy.com/nft/v3/API_KEY/getNFTsForOwner?owner=VAULT_ADDRESS&pageSize=100"
```

## 可能的问题

### 问题1: 过滤逻辑错误
`canListNfts` 过滤条件可能太严格，导致某些NFT被过滤掉

### 问题2: 集合地址不匹配
collections数组中的地址与NFT合约地址大小写不匹配

### 问题3: Vault查询返回了太多NFT
Vault中可能包含所有用户的挂单NFT，导致性能问题或显示混乱

## 解决方案

### 方案1: 只在钱包中查找
不查询Vault中的NFT，而是通过挂单记录来标记哪些NFT已挂单

### 方案2: 过滤Vault中的NFT
查询Vault时，只保留属于当前用户的NFT（通过挂单记录比对）

### 方案3: 优化过滤逻辑
确保过滤条件正确，不会误过滤用户的NFT

## 当前修改
1. 添加了详细的调试日志
2. 添加了重复挂单的验证
3. 改进了"已挂单"NFT的UI显示

## 下一步
等待用户提供Console日志，根据实际输出确定具体问题。







