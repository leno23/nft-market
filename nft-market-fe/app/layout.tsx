import { ThemeProvider } from 'next-themes'
import { Inter } from 'next/font/google'
import "./globals.css"
import { Metadata } from 'next/types'
import ClientLayoutWrapper from './client-layout-wrapper'



const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "RCC - NFT Marketplace",
  description: "Trade NFT collections",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    
      <html lang="en" suppressHydrationWarning>
        
        <body className={`${inter.className} min-h-screen`}>
          <ThemeProvider attribute="class"
          defaultTheme="dark"
          enableSystem={true}
          disableTransitionOnChange>

            <ClientLayoutWrapper>
              {children}
            </ClientLayoutWrapper>
          
        </ThemeProvider>
        </body>
        
      </html>
    
  )
}

