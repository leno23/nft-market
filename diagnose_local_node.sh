#!/bin/bash

echo "========================================="
echo "🔍 本地Sepolia节点问题诊断"
echo "========================================="

# 1. 检查进程
echo "📋 进程状态:"
if pgrep -f "geth.*sepolia" > /dev/null; then
    echo "✅ Geth执行客户端: 运行中"
else
    echo "❌ Geth执行客户端: 未运行"
fi

if pgrep -f "lighthouse.*sepolia" > /dev/null; then
    echo "✅ Lighthouse共识客户端: 运行中"
else
    echo "❌ Lighthouse共识客户端: 未运行"
fi

echo ""

# 2. 检查同步状态
echo "📊 同步状态:"
LOCAL_BLOCK=$(curl -s -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  http://localhost:8545 2>/dev/null | jq -r '.result // "error"' 2>/dev/null)

if [ "$LOCAL_BLOCK" = "error" ] || [ "$LOCAL_BLOCK" = "null" ]; then
    echo "❌ Geth节点响应异常"
elif [ "$LOCAL_BLOCK" = "0x0" ]; then
    echo "⚠️  Geth节点: 仍在初始化 (区块: 0)"
else
    LOCAL_DEC=$(printf "%d" "$LOCAL_BLOCK")
    echo "📈 Geth节点: 区块 $LOCAL_DEC"
fi

# 检查Beacon状态
BEACON_STATUS=$(curl -s -X GET http://localhost:5052/lighthouse/syncing 2>/dev/null || echo "error")
if [ "$BEACON_STATUS" = "error" ]; then
    echo "❌ Lighthouse Beacon: 连接失败"
else
    echo "📊 Lighthouse Beacon: $BEACON_STATUS"
fi

echo ""

# 3. 检查网络连接
echo "🌐 网络连接:"
INFURA_BLOCK=$(curl -s -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://sepolia.infura.io/v3/d8ed0bd1de8242d998a1405b6932ab33 2>/dev/null | jq -r '.result // "error"' 2>/dev/null)

if [ "$INFURA_BLOCK" = "error" ]; then
    echo "❌ 网络连接: 无法连接Infura"
else
    INFURA_DEC=$(printf "%d" "$INFURA_BLOCK")
    echo "✅ 网络连接: 正常 (最新区块: $INFURA_DEC)"
fi

echo ""

# 4. 检查磁盘和资源
echo "💾 系统资源:"
DATA_SIZE=$(du -sh /Users/zhangbin/ethereum/sepolia 2>/dev/null | cut -f1 || echo "N/A")
echo "📁 区块链数据大小: $DATA_SIZE"

DISK_INFO=$(df -h /Users/zhangbin/ethereum 2>/dev/null | tail -1 || echo "N/A N/A N/A N/A")
DISK_AVAIL=$(echo "$DISK_INFO" | awk '{print $4}')
echo "💿 可用磁盘空间: $DISK_AVAIL"

echo ""

# 5. 问题分析和建议
echo "🔧 问题分析:"
if [ "$BEACON_STATUS" = '{"data":"Stalled"}' ]; then
    echo "❌ 主要问题: Beacon客户端同步停滞"
    echo "💡 建议解决方案:"
    echo "   1. 重启Beacon客户端: lighthouse bn --network sepolia [其他参数]"
    echo "   2. 检查网络连接和防火墙设置"
    echo "   3. 考虑重新初始化Beacon客户端"
fi

if [ "$LOCAL_BLOCK" = "0x0" ]; then
    echo "❌ 主要问题: 执行客户端未开始同步"
    echo "💡 建议解决方案:"
    echo "   1. 等待Beacon客户端正常同步"
    echo "   2. 检查Geth日志中的错误信息"
    echo "   3. 考虑重新启动Geth节点"
fi

echo ""
echo "🚀 快速解决方案:"
echo "如果想快速同步，建议继续使用Infura而不是等待本地节点"
echo "本地节点完全同步Sepolia测试网可能需要几天时间"
