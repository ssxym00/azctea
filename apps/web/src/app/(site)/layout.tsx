import { SiteNavbar } from '@/components/public/site-navbar';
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
      {/* 客户端导航栏 */}
      <SiteNavbar />

      {/* 主内容区域 */}
      <main className="pt-16">
        {children}
      </main>

      {/* 页脚 - 传递服务端获取的数据 */}
      <DynamicFooter footerData={footerData} />
    </div>
  );
}
