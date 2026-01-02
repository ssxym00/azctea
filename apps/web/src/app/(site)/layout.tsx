import { SiteNavbar } from '@/components/public/site-navbar';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { DynamicFooter } from '@/components/public/dynamic-footer';
import { getFooterConfig } from '@/lib/api-client';

// 强制动态渲染以获取最新数据
export const dynamic = 'force-dynamic';

/**
 * 获取页脚配置数据（服务端）
 */
async function getFooterData() {
  try {
    const footerConfig = await getFooterConfig();
    return footerConfig;
  } catch (error) {
    console.error('[SiteLayout] 获取页脚配置失败:', error);
    return null;
  }
}

interface SiteLayoutProps {
  children: React.ReactNode;
}

export default async function SiteLayout({ children }: SiteLayoutProps) {
  // 在服务端获取页脚数据
  const footerData = await getFooterData();

  return (
    <div className="min-h-screen bg-white">
      {/* 桌面导航栏 */}
      <SiteNavbar />

      {/* 主内容区域 */}
      <main className="pb-16 md:pb-0 md:pt-[72px]">
        {children}
      </main>

      {/* 移动底部导航栏 */}
      <MobileBottomNav />

      {/* 页脚 - 传递服务端获取的数据 */}
      <DynamicFooter footerData={footerData} />
    </div>
  );
}
