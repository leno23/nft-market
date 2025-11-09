#!/bin/bash

echo "========================================="
echo "📊 同步速度测量"
echo "========================================="

# 获取初始状态
START_TIME=$(date +%s)
START_BLOCK=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap \
  -e "SELECT last_indexed_block FROM ob_indexed_status WHERE chain_id = 11155111 AND index_type = 6;" \
  2>/dev/null | tail -1)

echo "⏰ 开始时间: $(date)"
echo "📊 起始区块: $START_BLOCK"

# 等待5分钟测量同步速度
echo ""
echo "⏳ 等待5分钟测量同步速度..."
sleep 300

# 获取结束状态
END_TIME=$(date +%s)
END_BLOCK=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap \
  -e "SELECT last_indexed_block FROM ob_indexed_status WHERE chain_id = 11155111 AND index_type = 6;" \
  2>/dev/null | tail -1)

echo "🏁 结束时间: $(date)"
echo "📊 结束区块: $END_BLOCK"

# 计算结果
DURATION=$((END_TIME - START_TIME))
BLOCKS_SYNCED=$((END_BLOCK - START_BLOCK))
BLOCKS_PER_MINUTE=$((BLOCKS_SYNCED * 60 / DURATION))
BLOCKS_PER_HOUR=$((BLOCKS_SYNCED * 3600 / DURATION))

echo ""
echo "📈 测量结果 (5分钟):"
echo "⏱️  耗时: $DURATION 秒"
echo "📦 同步区块数: $BLOCKS_SYNCED"
echo "⚡ 每分钟同步: $BLOCKS_PER_MINUTE 区块"
echo "🚀 每小时同步: $BLOCKS_PER_HOUR 区块"

# 获取当前最新区块
LATEST_BLOCK=$(curl -s -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://sepolia.infura.io/v3/d8ed0bd1de8242d998a1405b6932ab33 | jq -r '.result' 2>/dev/null)

if [ -n "$LATEST_BLOCK" ]; then
    LATEST_DEC=$(printf "%d" "$LATEST_BLOCK")
    REMAINING=$((LATEST_DEC - END_BLOCK))
    
    if [ $BLOCKS_PER_HOUR -gt 0 ]; then
        HOURS_REMAINING=$((REMAINING / BLOCKS_PER_HOUR))
        DAYS_REMAINING=$((HOURS_REMAINING / 24))
        HOURS_MOD=$((HOURS_REMAINING % 24))
        
        echo ""
        echo "🎯 完成预计:"
        echo "📊 剩余区块: $REMAINING"
        echo "⏰ 预计还需要: ${DAYS_REMAINING}天 ${HOURS_MOD}小时"
    else
        echo ""
        echo "⚠️  当前同步速度过慢，可能受到API限制"
        echo "💡 建议: 切换到其他RPC提供商或等待速率限制重置"
    fi
else
    echo ""
    echo "⚠️  无法获取最新区块信息"
fi
