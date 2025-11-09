#!/bin/bash

echo "========================================="
echo "🔍 本地Sepolia节点状态检查"
echo "========================================="

# 检查本地节点是否在运行
if pgrep -f "geth.*sepolia" > /dev/null; then
    echo "✅ 本地Geth节点运行中"
else
    echo "❌ 本地Geth节点未运行"
    echo "启动命令: geth --sepolia --datadir ~/ethereum/sepolia --syncmode snap --http --http.addr 0.0.0.0 --http.port 8545"
    exit 1
fi

# 检查本地节点同步状态
LOCAL_BLOCK=$(curl -s -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  http://localhost:8545 | jq -r '.result')

if [ "$LOCAL_BLOCK" = "null" ] || [ "$LOCAL_BLOCK" = "0x0" ]; then
    echo "📊 本地节点同步状态: 仍在初始化..."
    echo "💡 本地节点需要时间下载和验证历史数据"
    echo "   这可能需要几个小时到几天，取决于网络和硬件"
    echo ""
    echo "📈 同步策略建议:"
    echo "   1. 让本地节点继续同步（推荐）"
    echo "   2. 暂时使用Infura进行快速同步"
    echo "   3. 当本地节点追上最新区块时再切换"
    exit 0
fi

# 转换为十进制
LOCAL_DEC=$(printf "%d" "$LOCAL_BLOCK")

# 获取Infura的最新区块
INFURA_BLOCK=$(curl -s -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://sepolia.infura.io/v3/d8ed0bd1de8242d998a1405b6932ab33 | jq -r '.result')

INFURA_DEC=$(printf "%d" "$INFURA_BLOCK")

DELAY=$((INFURA_DEC - LOCAL_DEC))

echo "📊 本地节点同步状态:"
echo "  本地最新区块: $LOCAL_DEC"
echo "  网络最新区块: $INFURA_DEC"
echo "  同步延迟: $DELAY 个区块"

if [ $DELAY -le 10 ]; then
    echo "🎉 本地节点已同步！可以切换到本地节点"
    echo ""
    echo "🔄 切换步骤:"
    echo "   1. 修改 EasySwapSync/config/config_import.toml"
    echo "   2. 将 https_url 改为: http://localhost:8545"
    echo "   3. 重启同步服务"
elif [ $DELAY -le 1000 ]; then
    echo "⚡ 本地节点即将同步完成！"
    echo "💡 建议等待几分钟，然后切换到本地节点"
else
    echo "⏳ 本地节点仍在同步中..."
    echo "💡 建议继续等待，或暂时使用Infura"
fi
