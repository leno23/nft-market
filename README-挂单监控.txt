🎯 NFT挂单系统 - 快速指南

✅ 问题已解决！当前系统运行正常。

📚 完整文档
查看：挂单问题彻底解决方案.md

🔧 常用命令

1. 检查系统状态：
   ./monitor_sync.sh

2. 实时监控（每30秒刷新）：
   ./monitor_sync.sh watch

3. 诊断挂单问题：
   ./check_listing.sh

4. 重启同步服务：
   pkill -f "go run.*daemon"
   cd EasySwapSync && nohup go run main.go daemon > sync.log 2>&1 &

5. 查看日志：
   tail -f EasySwapSync/sync.log

📊 当前配置
- RPC: Infura (稳定可靠)
- 合约: 0x137b3c2339926B34C5012FA2dE8344da2AC72D11
- 服务: 正在运行
- 前端: 自动刷新已启用

⚠️ 注意事项
- 挂单成功后15-45秒内数据可见
- 建议每天检查一次系统状态
- 如有问题查看完整文档

💡 支持
如有问题，运行诊断脚本并查看输出提示。
