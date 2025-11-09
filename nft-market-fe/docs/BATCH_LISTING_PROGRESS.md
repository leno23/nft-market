# 批量挂单进度提示功能

## 功能概述

在批量挂单 NFT 时，系统会实时显示详细的进度信息，让用户清楚地了解当前操作的状态。

## 进度阶段

### 1. 🔍 检查授权状态
- 显示正在检查哪个 NFT 的授权状态
- 显示进度：`当前检查数/总数`
- 例如：`🔍 检查授权状态: 3/10`

### 2. ✍️ 批准 NFT
- 显示正在批准哪个 NFT
- 显示批准进度和百分比
- 例如：`✍️ 批准 NFT: 5/10 (50%)`
- 详细信息：`正在批准 NFT #5 (5/10)`

### 3. 📤 提交订单
- 显示正在提交订单到区块链
- 例如：`📤 正在提交订单到区块链...`

### 4. ⏳ 等待确认
- 显示等待区块链确认交易
- 显示交易哈希的前后部分
- 例如：`⏳ 等待区块链确认交易... 交易哈希: 0x1234567890...abcdef12`

### 5. ✅ 完成
- 显示操作完成的消息
- 例如：`✅ 订单创建成功！`

## 用户界面改进

### 批量操作面板
- **位置**: 页面底部中央
- **宽度**: 响应式，最大 2xl
- **布局**: 
  - 上半部分：进度信息显示区（仅在处理时显示）
  - 下半部分：操作按钮区（选择信息 + 清空按钮 + 挂单按钮）

### 进度信息显示
- **背景**: 深色带边框分隔
- **文字**: 白色，支持多行显示
- **格式**: 支持换行符 `\n`，显示详细的状态信息

### 按钮状态
- **挂单中**: 按钮禁用，显示 "处理中..."
- **空闲**: 显示 "批量挂单 (N)" 其中 N 是选中的 NFT 数量
- **清空选择**: 挂单中禁用，防止误操作

## 技术实现

### 1. 合约服务层（`orderBookContract.ts`）

```typescript
export interface ProgressCallback {
    (status: {
        stage: 'checking' | 'approving' | 'submitting' | 'confirming' | 'completed';
        message: string;
        current?: number;
        total?: number;
        nftInfo?: {
            collection: string;
            tokenId: string | number;
        };
    }): void;
}
```

### 2. 调用示例

```typescript
await makeOrders(signer, orders, {
    autoApprove: true,
    onProgress: (status) => {
        switch (status.stage) {
            case 'checking':
                setListingStatus(`🔍 检查授权状态: ${status.current}/${status.total}\n${status.message}`);
                break;
            case 'approving':
                const progress = Math.round((status.current / status.total) * 100);
                setListingStatus(`✍️ 批准 NFT: ${status.current}/${status.total} (${progress}%)\n${status.message}`);
                break;
            // ... 其他阶段
        }
    }
});
```

## 用户体验优化

1. **实时反馈**: 用户可以实时看到每个 NFT 的批准进度
2. **透明度**: 清楚显示当前处理到第几个 NFT
3. **百分比显示**: 批准阶段显示百分比进度
4. **防误操作**: 处理期间禁用清空选择按钮
5. **自动清理**: 完成后 3 秒自动清空状态信息

## 错误处理

系统会捕获并友好地显示以下错误：
- ❌ 用户取消交易
- ❌ Gas 费不足
- ❌ 交易可能失败（显示检查清单）
- ❌ 其他区块链错误

## 示例流程

假设用户选择了 3 个 NFT 进行批量挂单：

1. 点击 "批量挂单 (3)" 按钮
2. 显示：`🔍 检查授权状态: 0/3 正在检查 3 个 NFT 的授权状态...`
3. 显示：`🔍 检查授权状态: 1/3 检查 NFT #1 授权状态 (1/3)`
4. 显示：`✍️ 批准 NFT: 1/3 (33%) 正在批准 NFT #1 (1/3)` → MetaMask 弹出
5. 用户在 MetaMask 中确认批准
6. 显示：`✍️ 批准 NFT: 1/3 (33%) ✓ NFT #1 批准成功 (1/3)`
7. 重复步骤 3-6 直到所有 NFT 批准完成
8. 显示：`✍️ 批准 NFT: 3/3 (100%) ✅ 所有 NFT 批准完成 (3/3)`
9. 显示：`📤 正在提交订单到区块链...` → MetaMask 弹出
10. 用户在 MetaMask 中确认交易
11. 显示：`⏳ 等待区块链确认交易... 交易哈希: 0x1234567890...abcdef12`
12. 显示：`✅ 订单创建成功！`
13. 弹出成功提示对话框
14. 3 秒后自动清空进度信息

## 注意事项

1. **每个 NFT 都需要单独批准**: 如果用户之前没有批准过这些 NFT，每个 NFT 都会触发一次 MetaMask 签名请求
2. **建议使用 setApprovalForAll**: 如果用户计划频繁交易，可以考虑在合约服务中添加 `setApprovalForAll` 选项，一次性批准所有 NFT
3. **网络延迟**: 在区块链网络拥堵时，确认时间可能会较长
4. **Gas 费**: 每次批准和最终提交订单都需要支付 gas 费

## 未来改进建议

1. 添加可视化进度条
2. 支持 setApprovalForAll 批量授权选项
3. 添加预估 gas 费显示
4. 支持取消正在进行的操作
5. 添加操作历史记录







