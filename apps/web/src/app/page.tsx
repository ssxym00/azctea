import { getPlots } from '@/lib/api-client';
import { PlotSection, PlotSectionSkeleton } from '@/components/features/landing/plot-section';
import { Suspense } from 'react';

/**
 * 地块信息包装组件 - 处理异步数据加载
 */
async function PlotSectionWrapper() {
  try {
    // 在服务端获取地块数据
    const plots = await getPlots();
    return <PlotSection initialPlots={plots} />;
  } catch (error) {
    console.error('获取地块数据失败:', error);
    // Graceful Degradation: 返回空数据组件
    return <PlotSection initialPlots={[]} />;
  }
}

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            欢迎使用 AZCTEA
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            全栈应用开发平台 - 连接传统茶文化与现代科技
          </p>

          {/* 技术栈卡片 */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                前端 (Next.js 15)
              </h3>
              <p className="text-gray-600">
                使用最新的 React 19 和 Next.js 15 构建现代化前端应用，采用 App Router、Server Components 等最新特性。
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                后端 (Express + Prisma)
              </h3>
              <p className="text-gray-600">
                基于 Express 和 Prisma 7 构建强大的 API 服务，使用 PostgreSQL 数据库确保数据安全和性能。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 地块信息区域 */}
      <Suspense fallback={<PlotSectionSkeleton />}>
        <PlotSectionWrapper />
      </Suspense>
    </main>
  );
}
