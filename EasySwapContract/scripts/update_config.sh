#!/bin/bash

# 脚本用于在合约部署后更新 EasySwapSync 配置文件中的合约地址
# 使用方法: ./scripts/update_config.sh <DEX_CONTRACT_ADDRESS>

if [ -z "$1" ]; then
    echo "错误: 请提供 DEX 合约地址"
    echo "使用方法: ./scripts/update_config.sh <DEX_CONTRACT_ADDRESS>"
    exit 1
fi

DEX_ADDRESS=$1
CONFIG_FILE="../../EasySwapSync/config/config_import.toml"

if [ ! -f "$CONFIG_FILE" ]; then
    echo "错误: 配置文件不存在: $CONFIG_FILE"
    exit 1
fi

# 更新配置文件中的 dex_address
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|dex_address = \".*\"|dex_address = \"$DEX_ADDRESS\"|" "$CONFIG_FILE"
else
    # Linux
    sed -i "s|dex_address = \".*\"|dex_address = \"$DEX_ADDRESS\"|" "$CONFIG_FILE"
fi

echo "✅ 已更新 $CONFIG_FILE 中的 dex_address 为: $DEX_ADDRESS"
echo ""
echo "下一步: 重启 EasySwapSync 服务以使用新的合约地址"







