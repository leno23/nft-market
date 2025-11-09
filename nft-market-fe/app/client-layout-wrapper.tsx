'use client'

import dynamic from 'next/dynamic'

// 使用 dynamic import 避免 SSR 问题
const ClientLayout = dynamic(() => import('./client-layout'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center min-h-screen">Loading...</div>,
})

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <ClientLayout>{children}</ClientLayout>
}

