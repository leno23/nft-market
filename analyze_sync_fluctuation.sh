#!/bin/bash

echo "========================================="
echo "🔍 last_indexed_block波动根本原因分析"
echo "========================================="

# 1. 检查当前进程状态
echo "📋 进程状态检查:"
PROCESS_COUNT=$(ps aux | grep "go run main.go daemon" | grep -v grep | wc -l)
echo "当前同步进程数量: $PROCESS_COUNT"

if [ $PROCESS_COUNT -gt 1 ]; then
    echo "❌ 发现多个同步进程同时运行！"
    echo "这会导致last_indexed_block竞争更新"
    ps aux | grep "go run main.go daemon" | grep -v grep
else
    echo "✅ 只有一个同步进程在运行"
fi

echo ""

# 2. 分析最近的同步日志
echo "📊 最近同步日志分析:"
echo "最近10次同步位置更新:"

tail -50 EasySwapSync/sync.log | grep "UPDATE.*last_indexed_block" | tail -10 | while read -r line; do
    # 提取时间戳和区块号
    timestamp=$(echo "$line" | grep -o 'T[0-9:+-]*' | head -1)
    block=$(echo "$line" | grep -o 'last_indexed_block=[0-9]*' | grep -o '[0-9]*')
    echo "  $timestamp -> 区块 $block"
done

echo ""

# 3. 检查错误模式
echo "⚠️  错误分析:"
ERROR_COUNT=$(tail -100 EasySwapSync/sync.log | grep -c "429 Too Many Requests")
echo "最近100行日志中429错误数量: $ERROR_COUNT"

if [ $ERROR_COUNT -gt 10 ]; then
    echo "❌ 大量API速率限制错误，会导致同步中断和重试"
fi

echo ""

# 4. 检查数据库并发
echo "💾 数据库并发检查:"
echo "检查是否有多条相同chain_id和index_type的记录:"

RECORDS=$(docker exec mysql mysql -ueasyuser -peasypasswd -D easyswap \
  -e "SELECT COUNT(*) as count FROM ob_indexed_status WHERE chain_id = 11155111 AND index_type = 6;" \
  2>/dev/null | tail -1)

if [ "$RECORDS" != "1" ]; then
    echo "❌ 发现多条同步状态记录: $RECORDS 条"
    echo "这会导致数据不一致"
else
    echo "✅ 数据库记录正常"
fi

echo ""

# 5. 总结根本原因
echo "🎯 根本原因分析:"

if [ $PROCESS_COUNT -gt 1 ]; then
    echo "1. ❌ 多进程并发: 多个同步进程同时更新last_indexed_block"
    echo "   - 解决: 确保只运行一个同步进程"
fi

if [ $ERROR_COUNT -gt 10 ]; then
    echo "2. ❌ API限制: 429错误导致同步中断和位置不一致"
    echo "   - 解决: 切换RPC提供商或增加SleepInterval"
fi

if [ "$RECORDS" != "1" ]; then
    echo "3. ❌ 数据库记录异常: 多条状态记录"
    echo "   - 解决: 清理重复记录"
fi

echo ""
echo "🔧 建议解决方案:"
echo "1. 🛑 停止所有同步进程"
echo "2. 🔄 重启单个同步进程"
echo "3. 📊 监控同步状态稳定性"
echo "4. 💾 检查数据库记录唯一性"

echo ""
echo "📝 代码层面的改进建议:"
echo "- 添加进程锁机制，防止多实例运行"
echo "- 增加数据库事务，确保原子性更新"
echo "- 改进错误处理，避免同步位置回退"
