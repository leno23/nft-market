#!/bin/bash

echo "========================================="
echo "🏃 快速跳过Sepolia历史数据"
echo "========================================="

# 1. 停止同步服务
echo "🛑 停止同步服务..."
pkill -f "go run main.go daemon" 2>/dev/null
sleep 2

# 2. 设置同步位置 (最新区块 - 100)
TARGET_BLOCK=9593510
echo "🎯 设置同步位置到区块: $TARGET_BLOCK"

docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap -e "
UPDATE ob_indexed_status 
SET last_indexed_block=$TARGET_BLOCK, last_indexed_time=UNIX_TIMESTAMP(NOW())
WHERE chain_id=11155111 AND index_type=6;
"

# 3. 验证设置
CURRENT_BLOCK=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap \
  -e "SELECT last_indexed_block FROM ob_indexed_status WHERE chain_id=11155111 AND index_type=6;" \
  2>/dev/null | tail -1)

if [ "$CURRENT_BLOCK" = "$TARGET_BLOCK" ]; then
    echo "✅ 同步位置设置成功: $CURRENT_BLOCK"
else
    echo "❌ 设置失败，当前值: $CURRENT_BLOCK"
    exit 1
fi

# 4. 重启同步服务
echo "🚀 重启同步服务..."
cd EasySwapSync && nohup go run main.go daemon > sync.log 2>&1 &
sleep 3

# 5. 验证服务运行
if pgrep -f "go run main.go daemon" > /dev/null; then
    echo "✅ 同步服务已启动"
else
    echo "❌ 同步服务启动失败"
    exit 1
fi

echo ""
echo "🎉 完成! 现在只同步最近100个区块的数据"
echo "📊 跳过了约947万个历史区块"
echo ""
echo "🔍 查看状态: ./monitor_sync.sh"
