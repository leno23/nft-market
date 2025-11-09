#!/bin/bash

echo "========================================="
echo "🚀 Sepolia快速同步状态监控"
echo "========================================="

# 获取最新区块
LATEST_BLOCK=$(curl -s -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://sepolia.infura.io/v3/d8ed0bd1de8242d998a1405b6932ab33 \
  | jq -r '.result' | xargs printf "%d")

# 获取当前同步位置
CURRENT_BLOCK=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap \
  -e "SELECT last_indexed_block FROM ob_indexed_status WHERE chain_id = 11155111 AND index_type = 6;" \
  2>/dev/null | tail -1)

if [ -z "$CURRENT_BLOCK" ]; then
    echo "❌ 无法获取同步状态"
    exit 1
fi

# 计算延迟
DELAY=$((LATEST_BLOCK - CURRENT_BLOCK))
REMAINING_BLOCKS=$((9583561 - CURRENT_BLOCK))

echo "📊 同步进度:"
echo "  链上最新区块: $LATEST_BLOCK"
echo "  已同步到区块: $CURRENT_BLOCK"
echo "  同步延迟: $DELAY 个区块"
echo "  剩余区块: $REMAINING_BLOCKS 个"

if [ $REMAINING_BLOCKS -le 0 ]; then
    echo "✅ 同步完成！"
elif [ $REMAINING_BLOCKS -le 1000 ]; then
    echo "🎉 即将完成！剩余少于1000个区块"
elif [ $REMAINING_BLOCKS -le 10000 ]; then
    echo "⚡ 快速接近完成！剩余少于10000个区块"
else
    echo "⏳ 继续同步中..."
fi

echo ""
echo "💡 提示:"
echo "  - 同步服务正在批量处理最近的区块"
echo "  - 如果遇到速率限制，会自动重试"
echo "  - 预计很快就能同步到最新区块"
