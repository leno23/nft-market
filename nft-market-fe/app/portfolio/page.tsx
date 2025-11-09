"use client";

// import { Header } from "./components/header";
import { Sidebar } from "./components/sidebar";
import { MainContent } from "./components/main-content";
import { WarningBanner } from "./components/warning-banner";
import { useAccount } from "wagmi";
import { useEffect, useState } from "react";
import activityApi from "@/api/activity";

let myListOrdersPage = 1;
const myListOrdersPageSize = 10;
export default function Home() {

  const { address: owner, chainId } = useAccount();

  const [myListOrdersCount, setMyListOrdersCount] = useState<number>(0);
  const [myListOrders, setMyListOrders] = useState<any[]>([]);
  const [myBidOrders, setMyBidOrders] = useState<any[]>([]);
  const [myActivities, setMyActivities] = useState<any[]>([]);
  const [filterMode, setFilterMode] = useState<'all' | 'listed'>('all');
  const [collections, setCollections] = useState<any[]>([]);

  const loadMyListOrders = async (reset: boolean = false) => {
    if (!owner || !chainId) return;
    
    // 如果需要重置，清空数据并重置分页
    if (reset) {
      myListOrdersPage = 1;
      setMyListOrdersCount(0);
      setMyListOrders([]);
    }
    
    // 已经全部加载完了
    if (!reset && myListOrdersPage * myListOrdersPageSize >= myListOrdersCount && myListOrdersCount > 0) return;
  
    const params = {
      filter_ids: [chainId],
      collection_addresses: [],
      user_addresses: [owner.toLowerCase()],
      event_types: ['list'],
      page: reset ? 1 : myListOrdersPage,
      page_size: myListOrdersPageSize,
    }
    
    try {
      // @ts-ignore
      const {count, result} = await activityApi.GetActivity(params);
      console.log('加载挂单记录:', { count, result });
      
      if (reset) {
        setMyListOrdersCount(count || 0);
        setMyListOrders(result || []);
        myListOrdersPage = 2;
      } else {
        setMyListOrdersCount(count + myListOrdersCount);
        setMyListOrders([...myListOrders, ...(result || [])]);
        myListOrdersPage++;
      }
    } catch (error) {
      console.error('加载挂单记录失败:', error);
    }
  }

  // 加载出价记录
  const loadMyBidOrders = async () => {
    if (!owner || !chainId) return;
    
    const params = {
      filter_ids: [chainId],
      collection_addresses: [],
      user_addresses: [owner.toLowerCase()],
      event_types: ['bid'],
      page: 1,
      page_size: 100,
    }
    
    try {
      // @ts-ignore
      const {count, result} = await activityApi.GetActivity(params);
      console.log('加载出价记录:', { count, result });
      setMyBidOrders(result || []);
    } catch (error) {
      console.error('加载出价记录失败:', error);
    }
  }

  // 加载交易历史
  const loadMyActivities = async () => {
    if (!owner || !chainId) return;
    
    const params = {
      filter_ids: [chainId],
      collection_addresses: [],
      user_addresses: [owner.toLowerCase()],
      event_types: [], // 空表示所有类型
      page: 1,
      page_size: 100,
    }
    
    try {
      // @ts-ignore
      const {count, result} = await activityApi.GetActivity(params);
      console.log('加载交易历史:', { count, result });
      setMyActivities(result || []);
    } catch (error) {
      console.error('加载交易历史失败:', error);
    }
  }

  // 刷新挂单记录（供子组件调用）
  const refreshListOrders = async () => {
    console.log('刷新挂单记录...');
    await loadMyListOrders(true);
  }

  useEffect(() => {
    if (owner && chainId) {
      loadMyListOrders();
      loadMyBidOrders();
      loadMyActivities();
    }
  }, [owner, chainId]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* <Header /> */}
      {/* <WarningBanner /> */}
      <div className="flex flex-1">
        <Sidebar 
          filterMode={filterMode}
          onFilterChange={setFilterMode}
          collections={collections}
        />
        <MainContent 
          myListOrders={myListOrders} 
          myBidOrders={myBidOrders}
          myActivities={myActivities}
          filterMode={filterMode}
          onRefreshListOrders={refreshListOrders} 
        />
      </div>
    </div>
  );
}
