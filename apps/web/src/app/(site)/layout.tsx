import { SiteNavbar } from '@/components/public/site-navbar';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import DynamicFooter from '@/components/public/dynamic-footer';

// 强制动态渲染以获取最新数据
export const dynamic = 'force-dynamic';

interface SiteLayoutProps {
  children: React.ReactNode;
}

export default async function SiteLayout({ children }: SiteLayoutProps) {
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

      {/* 页脚 - 服务端组件自动获取数据 */}
      <DynamicFooter />
    </div>
  );
}
