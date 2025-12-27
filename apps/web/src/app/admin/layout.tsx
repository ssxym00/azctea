'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // 检查认证状态
  useEffect(() => {
    const checkAuth = () => {
      const token = getCookie('admin-token');
      const userData = getCookie('admin-user');

      if (!token || !userData) {
        // 不在登录页面时重定向到登录页
        if (pathname !== '/admin/login') {
          router.push('/admin/login');
        }
        setIsLoading(false);
        return;
      }

      try {
        const user = JSON.parse(userData);
        setUser(user);
      } catch (error) {
        // Cookie 数据损坏，清除并重定向
        clearAuthCookies();
        router.push('/admin/login');
      }

      setIsLoading(false);
    };

    checkAuth();
  }, [pathname, router]);

  // 退出登录
  const handleLogout = () => {
    clearAuthCookies();
    router.push('/admin/login');
  };

  // 获取 Cookie 值
  const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  };

  // 清除认证 Cookie
  const clearAuthCookies = () => {
    document.cookie = 'admin-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = 'admin-user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    setUser(null);
  };

  // 加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  // 登录页面不需要布局
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 - 3 列布局 (Back | Brand | Logout) */}
      <header className="sticky top-0 z-50 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between px-2 flex-nowrap">
            {/* Left: Back (fixed width) */}
            <div className="flex w-24 justify-start">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center gap-2 px-2 py-1 rounded-md text-sm text-slate-700 hover:bg-slate-100 -ml-2"
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="text-sm">返回</span>
              </button>
            </div>

            {/* Center: Logo & Title */}
            <div className="flex items-center gap-2 justify-center flex-1 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-green-600 text-white font-bold">
                AZ
              </div>
              <span className="font-bold text-lg whitespace-nowrap overflow-hidden text-ellipsis">
                <span className="sm:hidden">AZC控制台</span>
                <span className="hidden sm:inline">AZCTEA 控制台</span>
              </span>
            </div>

            {/* Right: Logout (fixed width) */}
            <div className="flex w-24 justify-end">
              {user && (
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  退出
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
