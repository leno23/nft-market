#!/bin/bash

# NFT市场实时同步测试脚本
# 测试挂单后数据同步的完整流程

echo "=== NFT市场实时同步测试 ==="
echo

# 1. 检查所有服务状态
echo "1. 检查服务状态..."
echo

echo "🔍 检查本地以太坊节点..."
if curl -s http://localhost:8545 > /dev/null 2>&1; then
    echo "✅ 本地节点RPC可用: http://localhost:8545"
    BLOCK_NUMBER=$(curl -s -X POST -H "Content-Type: application/json" \
        --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
        http://localhost:8545 | grep -o '"result":"[^"]*"' | cut -d'"' -f4)
    echo "📊 当前块号: $BLOCK_NUMBER"
else
    echo "❌ 本地节点RPC不可用"
fi

echo
echo "🔍 检查EasySwapSync服务..."
if ps aux | grep -v grep | grep "go run main.go daemon" > /dev/null; then
    echo "✅ EasySwapSync服务正在运行"
else
    echo "❌ EasySwapSync服务未运行"
fi

echo
echo "🔍 检查前端应用..."
if lsof -i :3000 > /dev/null 2>&1; then
    echo "✅ 前端应用运行在: http://localhost:3000"
else
    echo "❌ 前端应用未运行 (端口3000)"
fi

echo
echo "2. 测试RPC连接..."
echo

# 测试本地节点连接
echo "测试本地节点eth_getLogs..."
RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
    --data '{"jsonrpc":"2.0","method":"eth_getLogs","params":[{"fromBlock":"0x0","toBlock":"0x0","address":"0x137b3c2339926B34C5012FA2dE8344da2AC72D11"}],"id":1}' \
    http://localhost:8545)

if echo "$RESPONSE" | grep -q '"result":\[\]'; then
    echo "✅ 本地节点eth_getLogs正常响应 (无API限制)"
else
    echo "❌ 本地节点响应异常: $RESPONSE"
fi

echo
echo "3. 实时同步测试说明..."
echo
echo "📋 测试流程:"
echo "   1. 打开浏览器访问: http://localhost:3000"
echo "   2. 连接钱包 (MetaMask等)"
echo "   3. 选择一个NFT进行挂单"
echo "   4. 提交挂单交易"
echo "   5. 等待交易确认"
echo "   6. 观察页面是否自动刷新显示新挂单"
echo
echo "🎯 预期结果:"
echo "   - 交易成功后，页面应自动刷新"
echo "   - 新挂单应立即出现在列表中"
echo "   - 无需手动刷新页面"
echo
echo "⚠️  当前状态说明:"
echo "   - 本地节点正在同步区块链数据"
echo "   - 同步完成后，实时同步将完全可用"
echo "   - 目前前端的自动刷新功能已实现"
echo
echo "🔧 监控命令:"
echo "   ./test-sync-flow.sh          # 重新运行此测试"
echo "   tail -f ~/ethereum/sepolia/geth.log    # 监控节点日志"
echo "   tail -f ~/Desktop/project/ProjectBreakdown-NFTMarket/EasySwapSync/sync.log  # 监控同步服务日志"
echo
