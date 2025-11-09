#!/bin/bash

# EasySwapSync 监控脚本 - 实时监控同步状态

echo "========================================"
echo "🔍 EasySwapSync 实时监控"
echo "========================================"
echo ""

# 检查服务状态
check_service() {
    SYNC_PID=$(ps aux | grep "go run.*daemon" | grep -v grep | awk '{print $2}')
    if [ -z "$SYNC_PID" ]; then
        echo "❌ 警告：EasySwapSync 服务未运行！"
        echo "   启动命令: cd EasySwapSync && nohup go run main.go daemon > sync.log 2>&1 &"
        return 1
    else
        echo "✅ 服务运行中 (PID: $SYNC_PID)"
        return 0
    fi
}

# 检查错误
check_errors() {
    ERROR_COUNT=$(grep -c "error\|Error\|ERROR" /Users/zhangbin/Desktop/project/ProjectBreakdown-NFTMarket/EasySwapSync/sync.log 2>/dev/null || echo 0)
    RECENT_ERRORS=$(tail -100 /Users/zhangbin/Desktop/project/ProjectBreakdown-NFTMarket/EasySwapSync/sync.log 2>/dev/null | grep -i error | tail -3)
    
    if [ "$ERROR_COUNT" -gt 0 ]; then
        echo "⚠️  发现 $ERROR_COUNT 个错误（历史累计）"
        if [ -n "$RECENT_ERRORS" ]; then
            echo ""
            echo "最近的错误："
            echo "$RECENT_ERRORS"
        fi
    else
        echo "✅ 无错误记录"
    fi
}

# 检查同步进度
check_sync_progress() {
    DB_BLOCK=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap -e \
        "SELECT last_indexed_block FROM ob_indexed_status WHERE chain_id = 11155111 AND index_type = 6;" \
        2>/dev/null | tail -1)
    
    echo "📊 当前同步到区块: $DB_BLOCK"
    
    # 获取最新区块（从 Infura）
    LATEST_BLOCK=$(curl -s -X POST https://sepolia.infura.io/v3/d8ed0bd1de8242d998a1405b6932ab33 \
        -H "Content-Type: application/json" \
        -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
        | grep -o '"result":"0x[0-9a-fA-F]*"' \
        | cut -d'"' -f4)
    
    if [ -n "$LATEST_BLOCK" ] && [ -n "$DB_BLOCK" ]; then
        LATEST_BLOCK_DEC=$((16#${LATEST_BLOCK#0x}))
        LAG=$((LATEST_BLOCK_DEC - DB_BLOCK))
        echo "🌐 链上最新区块: $LATEST_BLOCK_DEC"
        echo "⏱️  同步延迟: $LAG 个区块"
        
        if [ $LAG -gt 100 ] && [ $LAG -lt 1000000 ]; then
            echo "⚠️  警告：同步延迟过大！"
        elif [ $LAG -le 20 ]; then
            echo "✅ 同步正常"
        fi
    fi
}

# 检查挂单记录
check_orders() {
    ORDER_COUNT=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap -e \
        "SELECT COUNT(*) FROM ob_order_sepolia WHERE order_type = 1 AND order_status = 0;" \
        2>/dev/null | tail -1)
    
    ACTIVITY_COUNT=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap -e \
        "SELECT COUNT(*) FROM ob_activity_sepolia WHERE activity_type = 3;" \
        2>/dev/null | tail -1)
    
    echo "📝 活跃挂单数: $ORDER_COUNT"
    echo "📋 挂单活动记录: $ACTIVITY_COUNT"
}

# 主监控循环
if [ "$1" = "watch" ]; then
    echo "🔄 进入监控模式（每30秒刷新一次，Ctrl+C 退出）"
    echo ""
    while true; do
        clear
        echo "========================================"
        echo "🔍 EasySwapSync 实时监控 - $(date '+%Y-%m-%d %H:%M:%S')"
        echo "========================================"
        echo ""
        
        echo "1️⃣ 服务状态"
        check_service
        echo ""
        
        echo "2️⃣ 同步进度"
        check_sync_progress
        echo ""
        
        echo "3️⃣ 数据统计"
        check_orders
        echo ""
        
        echo "4️⃣ 错误检查"
        check_errors
        echo ""
        
        echo "========================================"
        echo "下次刷新: 30秒后 | 按 Ctrl+C 退出监控"
        echo "========================================"
        
        sleep 30
    done
else
    # 单次检查模式
    echo "1️⃣ 服务状态"
    check_service
    echo ""
    
    echo "2️⃣ 同步进度"
    check_sync_progress
    echo ""
    
    echo "3️⃣ 数据统计"
    check_orders
    echo ""
    
    echo "4️⃣ 错误检查"
    check_errors
    echo ""
    
    echo "========================================"
    echo "💡 提示"
    echo "========================================"
    echo "运行 './monitor_sync.sh watch' 启动实时监控模式"
    echo "查看完整日志: tail -f EasySwapSync/sync.log"
    echo "========================================"
fi



