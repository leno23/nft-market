#!/bin/bash

echo "========================================="
echo "⏰ Sepolia同步时间估算"
echo "========================================="

# 获取当前状态
CURRENT_BLOCK=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap \
  -e "SELECT last_indexed_block FROM ob_indexed_status WHERE chain_id = 11155111 AND index_type = 6;" \
  2>/dev/null | tail -1)

LATEST_BLOCK=$(curl -s -X POST -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  https://sepolia.infura.io/v3/d8ed0bd1de8242d998a1405b6932ab33 | jq -r '.result' 2>/dev/null)

if [ -z "$CURRENT_BLOCK" ] || [ -z "$LATEST_BLOCK" ]; then
    echo "❌ 无法获取同步状态"
    exit 1
fi

CURRENT_DEC=$CURRENT_BLOCK
LATEST_DEC=$(printf "%d" "$LATEST_BLOCK")
REMAINING=$((LATEST_DEC - CURRENT_DEC))

echo "📊 当前状态:"
echo "  当前同步: $CURRENT_DEC"
echo "  最新区块: $LATEST_DEC"
echo "  剩余区块: $REMAINING"
echo ""

# 基于当前参数估算
SLEEP_INTERVAL=1      # 1秒
SYNC_BLOCK_PERIOD=10  # 每次10个区块

# 理想情况下每秒同步速度 (不考虑API限制)
IDEAL_BLOCKS_PER_SECOND=$((SYNC_BLOCK_PERIOD / (SLEEP_INTERVAL + 2)))  # +2秒预估RPC响应时间
IDEAL_BLOCKS_PER_MINUTE=$((IDEAL_BLOCKS_PER_SECOND * 60))
IDEAL_BLOCKS_PER_HOUR=$((IDEAL_BLOCKS_PER_MINUTE * 60))

echo "📈 理想同步速度 (无API限制):"
echo "  每秒: $IDEAL_BLOCKS_PER_SECOND 区块"
echo "  每分钟: $IDEAL_BLOCKS_PER_MINUTE 区块"
echo "  每小时: $IDEAL_BLOCKS_PER_HOUR 区块"

if [ $IDEAL_BLOCKS_PER_HOUR -gt 0 ]; then
    IDEAL_HOURS=$((REMAINING / IDEAL_BLOCKS_PER_HOUR))
    IDEAL_DAYS=$((IDEAL_HOURS / 24))
    IDEAL_HOURS_MOD=$((IDEAL_HOURS % 24))
    echo "  预计时间: ${IDEAL_DAYS}天 ${IDEAL_HOURS_MOD}小时"
fi

echo ""

# 基于实际观察估算 (严重受API限制)
echo "⚠️  实际同步速度 (受Infura限制):"
echo "  当前状态: 大量429错误"
echo "  实际速度: 约每分钟0-10区块 (很不稳定)"
echo ""

# Sepolia区块生成速度
echo "🌐 Sepolia网络信息:"
echo "  区块时间: 约12秒/区块"
echo "  每日新区块: 约7200个"
echo "  每月新区块: 约216000个"

echo ""

echo "🎯 实际完成时间估算:"
echo "❌ 按当前Infura限制: 需要数月到1年+"
echo "⚠️  原因: 429 Too Many Requests 错误严重影响同步"

echo ""
echo "💡 解决方案建议:"
echo "1. 🏃 直接跳过历史数据 (推荐)"
echo "   - 更新last_indexed_block到最新区块-1000"
echo "   - 只同步最近的数据"
echo ""
echo "2. 🔄 切换RPC提供商"
echo "   - 使用Alchemy、QuickNode或其他服务"
echo "   - 或等待Infura限制重置"
echo ""
echo "3. 🏠 使用本地节点 (长期)"
echo "   - 修复本地Geth+Lighthouse配置"
echo "   - 无API限制，但需要时间同步"

echo ""
echo "🚀 推荐行动: 直接跳过历史数据到最新区块"
read -p "是否要直接更新到最新区块-1000? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    TARGET_BLOCK=$((LATEST_DEC - 1000))
    docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap \
      -e "UPDATE ob_indexed_status SET last_indexed_block=$TARGET_BLOCK, last_indexed_time=UNIX_TIMESTAMP(NOW()) WHERE chain_id=11155111 AND index_type=6;"
    echo "✅ 已更新同步位置到区块: $TARGET_BLOCK"
    echo "🔄 请重启同步服务以应用更改"
fi
