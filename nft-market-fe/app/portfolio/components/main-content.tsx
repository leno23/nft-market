import { Box, History, DollarSign, Wallet, LayoutGrid, List, TableProperties, Grid, Edit3, X, ExternalLink, Clock, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useEffect, useState } from "react"
import { ListingDialog } from "./listingDailog"
import CollectionsApi from "@/api/collections"
import { useAccount } from "wagmi"
import { formatEther, parseEther } from "ethers"
import { SaleKind, Side, makeOrders, checkNFTApproval } from "@/contracts/service/orderBookContract"
import { useEthersSigner } from "../../../hooks/useEthersSigner"

interface MainContentProps {
  myListOrders: any[];
  myBidOrders: any[];
  myActivities: any[];
  filterMode: 'all' | 'listed';
  onRefreshListOrders?: () => Promise<void>;
}

export function MainContent({myListOrders, myBidOrders, myActivities, filterMode, onRefreshListOrders}: MainContentProps) {

  const [listingDialogOpen, setListingDialogOpen] = useState(false);
  const [collections, setCollections] = useState<any[]>([]);
  const [canListNfts, setCanListNfts] = useState<any[]>([]);
  const [myNfts, setMyNfts] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedNfts, setSelectedNfts] = useState<Set<string>>(new Set());
  const [prices, setPrices] = useState<{ [key: string]: string }>({});
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const [isListing, setIsListing] = useState(false);
  const [listingStatus, setListingStatus] = useState<string>('');
  const { address } = useAccount();
  const signer = useEthersSigner();

  async function loadCollections() {
    // @ts-ignore
    const {result} = await CollectionsApi.GetCollections({
      limit: 100,
      range: '7d',
    })

    setCollections(result);
    
  }

  async function loadMyNftsWithAlchemy() {
    if (!address) return;

    const apiKey = '8N8LPq7eV1mZPWkArtwvWHHB-EnADbER';
    const vaultAddress = '0x7dF33EE01e49cDbC27627741e07330065F50649D'; // 新 Vault 地址

    try {
      // 查询用户钱包中的 NFT
      const walletUrl = `https://eth-sepolia.g.alchemy.com/nft/v3/${apiKey}/getNFTsForOwner?owner=${address}&pageSize=100`;
      const walletResponse = await fetch(walletUrl, {
        method: 'GET',
        headers: { 'accept': 'application/json' }
      });
      const {ownedNfts: walletNfts} = await walletResponse.json();

      // 标记钱包中的NFT
      const markedWalletNfts = (walletNfts || []).map((nft: any) => ({
        ...nft,
        _isInVault: false
      }));

      // 查询 Vault 合约中的 NFT（已挂单的）
      const vaultUrl = `https://eth-sepolia.g.alchemy.com/nft/v3/${apiKey}/getNFTsForOwner?owner=${vaultAddress}&pageSize=100`;
      const vaultResponse = await fetch(vaultUrl, {
        method: 'GET',
        headers: { 'accept': 'application/json' }
      });
      const {ownedNfts: vaultNfts} = await vaultResponse.json();

      // 标记Vault中的NFT（这些可能是任何用户的）
      const markedVaultNfts = (vaultNfts || []).map((nft: any) => ({
        ...nft,
        _isInVault: true
      }));

      // 合并两个列表
      let allNfts = [...markedWalletNfts, ...markedVaultNfts];

      console.log('=== NFT 加载详情 ===');
      console.log('钱包 NFT:', walletNfts?.length || 0);
      console.log('Vault NFT:', vaultNfts?.length || 0);
      console.log('总计 NFT:', allNfts.length);

      // 检查哪些NFT没有头像信息，需要从后端补充
      const nftsWithoutImage = allNfts.filter((nft: any) =>
        !nft.image?.cachedUrl && !nft.image?.originalUrl
      );

      if (nftsWithoutImage.length > 0) {
        console.log('发现', nftsWithoutImage.length, '个NFT没有头像信息，正在从后端获取...');

        // 为每个没有头像的NFT从后端获取信息
        for (const nft of nftsWithoutImage) {
          try {
            const filters = {
              chain_id: [11155111], // Sepolia
              user_addresses: [address.toLowerCase()],
              collection_addresses: [nft.contract.address],
              page: 1,
              page_size: 100
            };

            const response = await fetch(`/api/v1/portfolio/items?filters=${encodeURIComponent(JSON.stringify(filters))}`);
            const data = await response.json();

            if (data.code === 200 && data.data?.result) {
              // 找到对应的NFT信息
              const backendNft = data.data.result.find((item: any) =>
                item.token_id === nft.tokenId &&
                item.collection_address?.toLowerCase() === nft.contract.address?.toLowerCase()
              );

              if (backendNft && backendNft.image_uri) {
                // 更新NFT的头像信息
                nft.image = {
                  ...nft.image,
                  cachedUrl: backendNft.image_uri,
                  originalUrl: backendNft.image_uri
                };
                nft.name = backendNft.name || nft.name;
                console.log(`补充头像信息: Token #${nft.tokenId} -> ${backendNft.image_uri}`);
              }
            }
          } catch (error) {
            console.error(`获取Token #${nft.tokenId}头像信息失败:`, error);
          }
        }
      }

      setMyNfts(allNfts);
    } catch (err) {
      console.error('获取NFT失败:', err);
    }
  }

  useEffect(() => {
    if (address) {
      loadMyNftsWithAlchemy()
    }
  }, [address])

  useEffect(() => {
    loadCollections()
  }, [])

  // 过滤当前可以挂单的 NFT，并合并已挂单的 NFT
  useEffect(() => {
    // 从钱包中的 NFT
    let allNfts = [...myNfts];
    
    // 添加已挂单的 NFT（从挂单记录中获取）
    if (myListOrders && myListOrders.length > 0) {
      myListOrders.forEach(order => {
        // 检查这个 NFT 是否已经在列表中
        const exists = allNfts.some(nft => 
          nft.contract.address?.toLowerCase() === order.collection_address?.toLowerCase() &&
          nft.tokenId === order.token_id
        );
        
        // 如果不在列表中，添加它
        if (!exists) {
          allNfts.push({
            contract: {
              address: order.collection_address,
              name: order.collection_name || 'Unknown',
              symbol: order.collection_name || 'Unknown',
            },
            tokenId: order.token_id,
            name: order.item_name || `#${order.token_id}`,
            description: '',
            image: {
              cachedUrl: order.item_image_uri || order.collection_image_uri,
              originalUrl: order.item_image_uri || order.collection_image_uri,
            }
          });
        }
      });
    }

    // 如果 collections 为空，显示所有 NFT
    // 否则，只显示在 collections 列表中的 NFT
    let canListNfts = allNfts;
    if (collections && collections.length > 0) {
      canListNfts = allNfts.filter(it => {
        const collection = collections.find(c => c.address?.toLowerCase() === it.contract.address?.toLowerCase());
        return collection != undefined;
      });
    }

    // 根据过滤模式筛选
    if (filterMode === 'listed') {
      canListNfts = canListNfts.filter((n: any) => n._isInVault || isNftListed(n.contract.address, n.tokenId));
    }

    console.log('=== 可挂单NFT详情 ===');
    console.log('所有NFT数量:', allNfts.length);
    console.log('支持的集合数量:', collections.length);
    console.log('支持的集合:', collections.map(c => c.address));
    console.log('可挂单NFT数量:', canListNfts.length);
    console.log('过滤模式:', filterMode);
    console.log('可挂单NFT (包含已挂单):', canListNfts);
    console.log('其中钱包中的:', canListNfts.filter((n: any) => !n._isInVault).length);
    console.log('其中Vault中的:', canListNfts.filter((n: any) => n._isInVault).length);
    
    setCanListNfts(canListNfts);
  }, [collections, myNfts, myListOrders, filterMode])

  // 检查 NFT 是否已挂单
  const isNftListed = (nftAddress: string, tokenId: string | number): boolean => {
    // 方法1：从挂单记录中检查
    const inOrders = myListOrders.some(order => 
      order.collection_address?.toLowerCase() === nftAddress.toLowerCase() && 
      order.token_id === tokenId.toString()
    );
    
    if (inOrders) return true;
    
    // 方法2：检查NFT是否在Vault合约中
    const nft = myNfts.find((n: any) => 
      n.contract.address?.toLowerCase() === nftAddress.toLowerCase() &&
      n.tokenId === tokenId.toString()
    );
    
    // 如果NFT标记为在Vault中，则认为已挂单
    if (nft && (nft as any)._isInVault) {
      return true;
    }
    
    return false;
  }

  function openListingDialog() {
    setListingDialogOpen(true);
  }

  function closeListingDialog() {
    setListingDialogOpen(false);
  }

  const toggleNftSelection = (nftKey: string, nft: any) => {
    // 检查是否已挂单
    if (isNftListed(nft.contract.address, nft.tokenId)) {
      alert('该 NFT 已挂单，无法重复挂单。\n请前往"挂单记录"标签查看或取消现有订单。');
      return;
    }

    const newSelected = new Set(selectedNfts);
    if (newSelected.has(nftKey)) {
      newSelected.delete(nftKey);
    } else {
      newSelected.add(nftKey);
    }
    setSelectedNfts(newSelected);
  };

  const updatePrice = (nftKey: string, price: string) => {
    setPrices(prev => ({
      ...prev,
      [nftKey]: price
    }));
  };

  const handleImageError = (nftKey: string) => {
    setImageErrors(prev => new Set([...prev, nftKey]));
  };

  const handleBatchListing = async () => {
    if (!signer || !address) {
      alert('请先连接钱包');
      return;
    }

    const selectedNftData = canListNfts.filter(nft => {
      const nftKey = `${nft.contract.address}-${nft.tokenId}`;
      return selectedNfts.has(nftKey);
    }).map(nft => ({
      ...nft,
      price: prices[`${nft.contract.address}-${nft.tokenId}`] || '0'
    }));

    // 验证是否选中了NFT
    if (selectedNftData.length === 0) {
      alert('请先选择要挂单的NFT');
      return;
    }

    // 验证是否有已挂单的NFT
    const alreadyListed = selectedNftData.filter(nft => 
      isNftListed(nft.contract.address, nft.tokenId)
    );
    
    if (alreadyListed.length > 0) {
      alert(`以下NFT已经挂单，无法重复挂单：\n${alreadyListed.map(nft => `${nft.name || '#' + nft.tokenId}`).join('\n')}\n\n如需修改价格，请先在"挂单记录"中取消之前的订单。`);
      return;
    }

    // 验证价格
    const invalidPrices = selectedNftData.filter(nft => 
      !nft.price || parseFloat(nft.price) <= 0
    );
    
    if (invalidPrices.length > 0) {
      alert('请为所有选中的NFT设置有效的价格');
      return;
    }

    try {
      setIsListing(true);
      setListingStatus('准备创建订单...');
      
      const now = Math.floor(Date.now() / 1000) + 100000;
      const orders = selectedNftData.map((nft, index) => ({
        side: Side.List,
        saleKind: SaleKind.FixedPriceForItem,
        maker: address,
        nft: {
          tokenId: nft.tokenId,
          collection: nft.contract.address,
          amount: 1
        },
        price: parseEther(nft.price),
        expiry: now,
        salt: Date.now() + index,
      }));

      console.log('准备创建的订单:', orders);

      // 检查授权状态
      for (const order of orders) {
        const isApproved = await checkNFTApproval(
          signer,
          order.nft.collection,
          order.maker,
          order.nft.tokenId
        );
        console.log(`Token #${order.nft.tokenId} 授权状态:`, isApproved);
      }

      const result = await makeOrders(signer, orders, {
        autoApprove: true,
        onProgress: (status) => {
          // 根据不同阶段显示不同的进度信息
          switch (status.stage) {
            case 'checking':
              if (status.current !== undefined && status.total !== undefined) {
                setListingStatus(`🔍 检查授权状态: ${status.current}/${status.total}\n${status.message}`);
              } else {
                setListingStatus(`🔍 ${status.message}`);
              }
              break;
            case 'approving':
              if (status.current !== undefined && status.total !== undefined) {
                const progress = Math.round((status.current / status.total) * 100);
                setListingStatus(`✍️ 批准 NFT: ${status.current}/${status.total} (${progress}%)\n${status.message}`);
              } else {
                setListingStatus(`✍️ ${status.message}`);
              }
              break;
            case 'submitting':
              setListingStatus(`📤 ${status.message}`);
              break;
            case 'confirming':
              setListingStatus(`⏳ ${status.message}`);
              break;
            case 'completed':
              setListingStatus(`✅ ${status.message}`);
              break;
          }
          console.log('进度更新:', status);
        }
      });
      
      console.log('挂单成功:', result);
      setListingStatus('✅ 挂单成功！');
      
      // 刷新挂单记录
      if (onRefreshListOrders) {
        setListingStatus('✅ 挂单成功！正在刷新数据...');
        try {
          await onRefreshListOrders();
          console.log('挂单记录已刷新');
        } catch (refreshError) {
          console.error('刷新挂单记录失败:', refreshError);
        }
      }
      
      alert(`挂单成功！\n\n交易哈希: ${result.transactionHash}\n\n您可以在 Etherscan 上查看交易详情`);
      
      // 重置状态
      setSelectedNfts(new Set());
      setPrices({});
      
    } catch (error: any) {
      console.error('挂单失败:', error);
      let errorMessage = error.message;
      
      // 处理常见错误
      if (errorMessage.includes('NFT_TRANSFER_FROM_FAILED')) {
        errorMessage = '❌ NFT转移失败\n\n可能的原因：\n' +
                      '1. 此NFT已经挂单（在Vault合约中）\n' +
                      '2. NFT不属于您的钱包\n' +
                      '3. NFT未正确授权\n\n' +
                      '💡 解决方法：\n' +
                      '• 如果NFT已挂单，请在"挂单记录"标签中查看\n' +
                      '• 如需修改价格，请先取消之前的订单';
      } else if (errorMessage.includes('missing revert data')) {
        errorMessage = '交易可能会失败，请检查：\n' +
                      '1. NFT是否属于您\n' +
                      '2. 价格是否有效\n' +
                      '3. 网络是否正确\n' +
                      '4. 钱包余额是否足够支付gas费';
      } else if (errorMessage.includes('user rejected') || errorMessage.includes('User denied')) {
        errorMessage = '⚠️ 您取消了交易';
      } else if (errorMessage.includes('insufficient funds')) {
        errorMessage = '❌ Gas费不足\n\n请确保钱包有足够的ETH支付交易费用';
      } else if (errorMessage.includes('授权')) {
        // 授权相关错误，保持原错误信息
      } else {
        // 其他错误，显示详细信息
        errorMessage = `❌ ${errorMessage}\n\n如果问题持续，请联系技术支持`;
      }
      
      setListingStatus('❌ 挂单失败');
      alert(`挂单失败\n\n${errorMessage}`);
    } finally {
      setIsListing(false);
      setTimeout(() => {
        setListingStatus('');
      }, 3000);
    }
  };

  const handleCancelOrder = async (orderKey: string) => {
    // TODO: 实现取消挂单逻辑
    console.log('取消订单:', orderKey);
    alert('取消挂单功能开发中...');
  };

  const handleEditOrder = async (orderKey: string) => {
    // TODO: 实现编辑挂单逻辑
    console.log('编辑订单:', orderKey);
    alert('编辑挂单功能开发中...');
  };

  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  };

  const [tabIndex, setTabIndex] = useState(0)

  // 计算统计数据
  const totalListings = myListOrders.length;
  const totalValue = myListOrders.reduce((sum, order) => {
    try {
      return sum + parseFloat(formatEther(order.price || '0'));
    } catch {
      return sum;
    }
  }, 0);

  return (
    <div className="flex-1 p-4 bg-gray-900 min-h-screen">
      <ListingDialog canListNfts={canListNfts} collections={collections} open={listingDialogOpen} close={closeListingDialog} onRefreshListOrders={onRefreshListOrders} />

      {/* 页面头部 */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">我的投资组合</h1>
          <p className="text-gray-400 mt-1">管理您的NFT资产和挂单</p>
        </div>
        <div className="flex items-center space-x-6">
          <div className="text-sm text-gray-400 space-x-6">
            <span className="inline-flex items-center">
              <span className="text-white font-medium">{totalListings}</span>
              <span className="ml-1">已挂单</span>
            </span>
            <span className="inline-flex items-center">
              <span className="text-white font-medium">{totalValue.toFixed(3)} ETH</span>
              <span className="ml-1">总估值</span>
            </span>
            <span className="inline-flex items-center">
              <TrendingUp className="h-4 w-4 text-green-400 mr-1" />
              <span className="text-green-400">+0.00%</span>
            </span>
          </div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="mb-6">
        <div className="flex items-center space-x-4 border-b border-gray-700">
          <Button 
            variant="ghost" 
            className={`text-white border-b-2 ${tabIndex === 0 ? 'border-purple-400 text-purple-400' : 'border-transparent'} rounded-none hover:text-purple-400`} 
            onClick={() => setTabIndex(0)}
          >
            <Box className="h-4 w-4 mr-2" />
            库存 ({myNfts.length})
          </Button>
          <Button 
            variant="ghost" 
            className={`text-white border-b-2 ${tabIndex === 1 ? 'border-purple-400 text-purple-400' : 'border-transparent'} rounded-none hover:text-purple-400`} 
            onClick={() => setTabIndex(1)}
          >
            <History className="h-4 w-4 mr-2" />
            挂单记录 ({totalListings})
          </Button>
          <Button 
            variant="ghost" 
            className={`text-white border-b-2 ${tabIndex === 2 ? 'border-purple-400 text-purple-400' : 'border-transparent'} rounded-none hover:text-purple-400`} 
            onClick={() => setTabIndex(2)}
          >
            <DollarSign className="h-4 w-4 mr-2" />
            出价记录
          </Button>
          <Button 
            variant="ghost" 
            className={`text-white border-b-2 ${tabIndex === 3 ? 'border-purple-400 text-purple-400' : 'border-transparent'} rounded-none hover:text-purple-400`} 
            onClick={() => setTabIndex(3)}
          >
            <Wallet className="h-4 w-4 mr-2" />
            交易历史
          </Button>
        </div>
      </div>

      {/* 库存页面内容 */}
      {tabIndex === 0 && (
        <div>
          {/* 视图控制和操作栏 */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-semibold text-white">我的NFT库存</h2>
              {canListNfts.length > 0 && (
                <>
                  <span className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded-full">
                    {canListNfts.length} 个NFT
                  </span>
                  {canListNfts.filter(nft => isNftListed(nft.contract.address, nft.tokenId)).length > 0 && (
                    <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded-full">
                      {canListNfts.filter(nft => isNftListed(nft.contract.address, nft.tokenId)).length} 个已挂单
                    </span>
                  )}
                </>
              )}
              {selectedNfts.size > 0 && (
                <span className="px-2 py-1 bg-purple-600/20 text-purple-400 text-xs rounded-full">
                  已选择 {selectedNfts.size} 个
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode('grid')}
                className={`${viewMode === 'grid' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode('list')}
                className={`${viewMode === 'list' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* NFT库存列表 */}
          {canListNfts.length === 0 ? (
            // <div>const arr = [];
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🎨</div>
              <h3 className="text-xl font-semibold text-white mb-2">暂无可挂单的NFT</h3>
              <p className="text-gray-400 mb-6">请确保您拥有支持的NFT集合</p>
            </div>
          ) : (
            <div className={`${viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' 
              : 'space-y-4'
            }`}>
              {canListNfts.map(nft => {
                const nftKey = `${nft.contract.address}-${nft.tokenId}`;
                const isSelected = selectedNfts.has(nftKey);
                const isListed = isNftListed(nft.contract.address, nft.tokenId);
                
                return (
                  <div
                    key={nftKey}
                    className={`relative rounded-xl border-2 transition-all duration-200 ${
                      isListed 
                        ? 'border-orange-500/50 bg-gray-800/30 cursor-not-allowed opacity-75' 
                        : isSelected 
                          ? 'border-purple-400 bg-purple-900/20 shadow-lg shadow-purple-400/20 cursor-pointer' 
                          : 'border-gray-600 bg-gray-800/50 hover:border-gray-500 cursor-pointer'
                    } ${viewMode === 'grid' ? 'p-4' : 'p-4 flex items-center space-x-4'}`}
                    onClick={() => !isListed && toggleNftSelection(nftKey, nft)}
                  >
                    {/* 已挂单标记 */}
                    {isListed && (
                      <div className="absolute top-3 right-3 z-10">
                        <div className="px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full shadow-lg flex items-center gap-1">
                          <span>📋</span>
                          <span>已挂单</span>
                        </div>
                      </div>
                    )}
                    
                    {/* 选中状态指示器 */}
                    {!isListed && isSelected && (
                      <div className="absolute top-3 right-3 z-10">
                        <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                          <div className="w-3 h-3 bg-white rounded-full" />
                        </div>
                      </div>
                    )}
                    
                    {/* NFT 图片 */}
                    <div className={`${viewMode === 'grid' ? 'aspect-square mb-4' : 'w-16 h-16 flex-shrink-0'} rounded-lg overflow-hidden bg-gray-700 relative`}>
                      {!imageErrors.has(nftKey) && (
                        <img 
                          src={nft.image?.cachedUrl || nft.image?.originalUrl} 
                          alt={nft.name || `Token #${nft.tokenId}`}
                          className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
                          onError={() => handleImageError(nftKey)}
                        />
                      )}
                      {/* 占位图片 */}
                      {imageErrors.has(nftKey) && (
                        <div className="absolute inset-0 bg-gray-700 flex items-center justify-center text-gray-400">
                          <div className="text-center">
                            <div className={`${viewMode === 'grid' ? 'text-4xl mb-2' : 'text-2xl'}`}>🖼️</div>
                            {viewMode === 'grid' && <div className="text-xs">图片加载失败</div>}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* NFT 信息 */}
                    <div className={`${viewMode === 'grid' ? 'space-y-3' : 'flex-1 space-y-2'}`}>
                      <div>
                        <h3 className="font-semibold text-white truncate">
                          {nft.name || `${nft.contract.name} #${nft.tokenId}`}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-md">
                            {nft.contract.symbol}
                          </span>
                          <span className="text-xs text-gray-400">#{nft.tokenId}</span>
                        </div>
                      </div>
                      
                      {/* 描述 - 仅在网格视图显示 */}
                      {viewMode === 'grid' && nft.description && (
                        <p className="text-sm text-gray-400 line-clamp-2">
                          {nft.description}
                        </p>
                      )}
                      
                      {/* 价格输入 */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">
                          {isListed ? '当前挂单价格 (ETH)' : '挂单价格 (ETH)'}
                        </label>
                        {isListed ? (
                          <div className="px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-md text-gray-400 text-sm">
                            查看挂单记录
                          </div>
                        ) : (
                          <Input
                            type="number"
                            step="0.001"
                            min="0"
                            placeholder="0.000"
                            value={prices[nftKey] || ''}
                            onChange={(e) => updatePrice(nftKey, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-purple-400"
                          />
                        )}
                      </div>
                      
                      {/* 合约信息 - 仅在网格视图显示 */}
                      {viewMode === 'grid' && (
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span className="truncate flex-1">
                            {nft.contract.address.slice(0, 6)}...{nft.contract.address.slice(-4)}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(`https://sepolia.etherscan.io/address/${nft.contract.address}`, '_blank');
                            }}
                            className="h-6 w-6 p-0 text-gray-500 hover:text-gray-300"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 批量操作面板 */}
          {selectedNfts.size > 0 && (
            <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 bg-gray-800 border border-gray-600 rounded-xl shadow-2xl max-w-2xl w-full mx-4">
              {/* 进度信息 */}
              {isListing && listingStatus && (
                <div className="border-b border-gray-700 p-4 bg-gray-750">
                  <div className="text-sm text-white whitespace-pre-line leading-relaxed">
                    {listingStatus}
                  </div>
                </div>
              )}
              
              {/* 操作按钮 */}
              <div className="flex items-center space-x-4 p-4">
                <span className="text-white font-medium">
                  已选择 {selectedNfts.size} 个NFT
                </span>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedNfts(new Set());
                    setPrices({});
                  }}
                  disabled={isListing}
                  className="border-gray-600 text-gray-300 hover:bg-gray-700 disabled:opacity-50"
                >
                  清空选择
                </Button>
                <Button
                  onClick={handleBatchListing}
                  disabled={isListing}
                  className="bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-70 min-w-[150px]"
                >
                  {isListing 
                    ? '处理中...' 
                    : `批量挂单 (${selectedNfts.size})`
                  }
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 挂单记录页面内容 */}
      {tabIndex === 1 && (
        <div>
          {/* 视图控制和操作栏 */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-semibold text-white">挂单记录</h2>
              {myListOrders.length > 0 && (
                <span className="px-2 py-1 bg-purple-600/20 text-purple-400 text-xs rounded-full">
                  {myListOrders.length} 个活跃订单
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode('grid')}
                className={`${viewMode === 'grid' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode('list')}
                className={`${viewMode === 'list' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* 挂单列表 */}
          {myListOrders.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-white mb-2">暂无挂单记录</h3>
              <p className="text-gray-400 mb-6">您还没有创建任何挂单，开始挂单来出售您的NFT</p>
              <Button 
                onClick={() => setTabIndex(0)}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                去库存页面挂单
              </Button>
            </div>
          ) : (
            <div className={`${viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4'
            }`}>
              {myListOrders.map((order) => (
                <div
                  key={order.collection_address + order.token_id}
                  className={`bg-gray-800 rounded-xl border border-gray-700 hover:border-purple-400 transition-all duration-200 ${
                    viewMode === 'grid' ? 'p-4' : 'p-4 flex items-center space-x-4'
                  }`}
                >
                  {/* NFT 图片 */}
                  <div className={`${viewMode === 'grid' ? 'aspect-square mb-4' : 'w-16 h-16 flex-shrink-0'} rounded-lg overflow-hidden bg-gray-700`}>
                    <img 
                      src={order.collection_image_uri || order.item_image_uri} 
                      alt={order.item_name || 'NFT'} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzc0MTUxIi8+CjxwYXRoIGQ9Ik0xMDAgNTBMMTUwIDEyNUg1MEwxMDAgNTBaIiBmaWxsPSIjNkI3Mjg1Ii8+Cjx0ZXh0IHg9IjEwMCIgeT0iMTYwIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzlDQTNBRiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TkZUPC90ZXh0Pgo8L3N2Zz4K';
                      }}
                    />
                  </div>

                  {/* NFT 信息 */}
                  <div className={`${viewMode === 'grid' ? '' : 'flex-1'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-white truncate">
                          {order.item_name || `#${order.token_id}`}
                        </h3>
                        <p className="text-sm text-gray-400 truncate">
                          {order.collection_name}
                        </p>
                      </div>
                      {viewMode === 'grid' && (
                        <span className="px-2 py-1 bg-green-600/20 text-green-400 text-xs rounded-full">
                          活跃
                        </span>
                      )}
                    </div>

                    {/* 价格和状态 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">挂单价格</span>
                        <span className="font-semibold text-white">
                          {(() => {
                            try {
                              return `${parseFloat(formatEther(order.price || '0')).toFixed(3)} ETH`;
                            } catch {
                              return '0.000 ETH';
                            }
                          })()}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">创建时间</span>
                        <span className="text-sm text-gray-300 flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatTimeAgo(order.created_at || Date.now())}
                        </span>
                      </div>

                      {viewMode === 'list' && (
                        <span className="inline-flex px-2 py-1 bg-green-600/20 text-green-400 text-xs rounded-full">
                          活跃
                        </span>
                      )}
                    </div>

                    {/* 操作按钮 */}
                    <div className={`${viewMode === 'grid' ? 'mt-4' : 'mt-2'} flex gap-2`}>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditOrder(order.order_key)}
                        className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
                      >
                        <Edit3 className="h-3 w-3 mr-1" />
                        编辑
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCancelOrder(order.order_key)}
                        className="flex-1 border-red-600/50 text-red-400 hover:bg-red-600/10 hover:border-red-500"
                      >
                        <X className="h-3 w-3 mr-1" />
                        取消
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(`https://sepolia.etherscan.io/address/${order.collection_address}`, '_blank')}
                        className="p-2 text-gray-400 hover:text-white"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 出价记录 */}
      {tabIndex === 2 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-semibold text-white">出价记录</h2>
              {myBidOrders.length > 0 && (
                <span className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded-full">
                  {myBidOrders.length} 个出价
                </span>
              )}
            </div>
          </div>

          {myBidOrders.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">💰</div>
              <h3 className="text-xl font-semibold text-white mb-2">暂无出价记录</h3>
              <p className="text-gray-400">您还没有对任何NFT出价</p>
            </div>
          ) : (
            <div className={`${viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4'
            }`}>
              {myBidOrders.map((bid, index) => (
                <div
                  key={index}
                  className={`bg-gray-800 rounded-xl border border-gray-700 hover:border-blue-400 transition-all duration-200 ${
                    viewMode === 'grid' ? 'p-4' : 'p-4 flex items-center space-x-4'
                  }`}
                >
                  <div className={`${viewMode === 'grid' ? 'aspect-square mb-4' : 'w-16 h-16 flex-shrink-0'} rounded-lg overflow-hidden bg-gray-700`}>
                    <img 
                      src={bid.collection_image_uri || bid.item_image_uri} 
                      alt={bid.item_name || 'NFT'} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={`${viewMode === 'grid' ? '' : 'flex-1'}`}>
                    <h3 className="font-semibold text-white truncate mb-1">
                      {bid.item_name || `#${bid.token_id}`}
                    </h3>
                    <p className="text-sm text-gray-400 truncate mb-2">
                      {bid.collection_name}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">出价</span>
                      <span className="font-semibold text-white">
                        {(() => {
                          try {
                            return `${parseFloat(formatEther(bid.price || '0')).toFixed(3)} ETH`;
                          } catch {
                            return '0.000 ETH';
                          }
                        })()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 交易历史 */}
      {tabIndex === 3 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-semibold text-white">交易历史</h2>
              {myActivities.length > 0 && (
                <span className="px-2 py-1 bg-green-600/20 text-green-400 text-xs rounded-full">
                  {myActivities.length} 条记录
                </span>
              )}
            </div>
          </div>

          {myActivities.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📈</div>
              <h3 className="text-xl font-semibold text-white mb-2">暂无交易历史</h3>
              <p className="text-gray-400">您还没有任何交易记录</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myActivities.map((activity, index) => (
                <div
                  key={index}
                  className="bg-gray-800 rounded-lg border border-gray-700 p-4 hover:border-gray-600 transition-all duration-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-700">
                      <img 
                        src={activity.collection_image_uri || activity.image_uri} 
                        alt={activity.item_name || 'NFT'} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-white">
                          {activity.item_name || `#${activity.token_id}`}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          activity.event_type === 'sale' ? 'bg-green-600/20 text-green-400' :
                          activity.event_type === 'list' ? 'bg-blue-600/20 text-blue-400' :
                          activity.event_type === 'bid' ? 'bg-yellow-600/20 text-yellow-400' :
                          activity.event_type === 'cancel' ? 'bg-red-600/20 text-red-400' :
                          'bg-gray-600/20 text-gray-400'
                        }`}>
                          {activity.event_type === 'sale' ? '成交' :
                           activity.event_type === 'list' ? '挂单' :
                           activity.event_type === 'bid' ? '出价' :
                           activity.event_type === 'cancel' ? '取消' :
                           activity.event_type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{activity.collection_name}</p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">
                          {formatTimeAgo(activity.event_time * 1000)}
                        </span>
                        <span className="font-semibold text-white">
                          {(() => {
                            try {
                              return `${parseFloat(formatEther(activity.price || '0')).toFixed(3)} ETH`;
                            } catch {
                              return '0.000 ETH';
                            }
                          })()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 底部操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-700 bg-gray-900/95 backdrop-blur-sm p-4">
        <div className="flex justify-center space-x-4">
          <Button 
            className="bg-purple-600 hover:bg-purple-700 text-white" 
            onClick={() => setTabIndex(0)}
          >
            库存管理 ({canListNfts.length})
          </Button>
          <Button 
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => setTabIndex(1)}
          >
            挂单记录 ({totalListings})
          </Button>
          <Button className="bg-green-600 hover:bg-green-700 text-white">
            更多功能
          </Button>
        </div>
      </div>
    </div>
  )
}

