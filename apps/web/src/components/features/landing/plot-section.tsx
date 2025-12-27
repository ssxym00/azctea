"use client"

import { Plot } from '@azctea/shared';
import { Skeleton } from '@/components/ui/skeleton';

interface PlotSectionProps {
  initialPlots: Plot[];
}

/**
 * 地块信息展示组件
 * 展示第一个地块的详细信息，包含响应式设计和骨架屏
 */
export function PlotSection({ initialPlots }: PlotSectionProps) {
  // 如果没有地块数据，显示暂无信息
  if (!initialPlots || initialPlots.length === 0) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <span className="text-2xl">📍</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                地块信息
              </h2>
              <p className="text-gray-600 max-w-md mx-auto">
                暂无地块信息
              </p>
            </div>
        </div>
      </section>
    );
  }

  // 展示第一个地块的信息
  const plot = initialPlots[0];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            地块信息
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            探索我们的优质茶园地块，了解每一片土地的故事
          </p>
        </div>

        {/* 地块卡片 - 响应式设计 */}
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* 移动端: 单列布局 */}
            <div className="block lg:hidden">
              {/* 图片区域 */}
              <div className="aspect-[4/3] bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-4xl">🏔️</span>
                  <p className="text-green-700 font-medium mt-2">茶园风光</p>
                </div>
              </div>

              {/* 信息区域 */}
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {plot.name}
                </h3>

                <div className="space-y-4">
                  {/* 位置信息 */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                      <span className="text-lg">📍</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">地理位置</p>
                      <p className="font-medium text-gray-900">{plot.location}</p>
                    </div>
                  </div>

                  {/* 海拔信息 */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                      <span className="text-lg">🏔️</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">海拔高度</p>
                      <p className="font-medium text-gray-900">{plot.elevation}</p>
                    </div>
                  </div>

                  {/* 品种信息 */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                      <span className="text-lg">🍃</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">茶树品种</p>
                      <p className="font-medium text-gray-900">{plot.variety}</p>
                    </div>
                  </div>

                  {/* 土壤信息 */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                      <span className="text-lg">🌱</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">土壤类型</p>
                      <p className="font-medium text-gray-900">{plot.soilType}</p>
                    </div>
                  </div>
                </div>

                {/* 状态标签 */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                    plot.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {plot.status === 'ACTIVE' ? '运营中' : '维护中'}
                  </span>
                </div>
              </div>
            </div>

            {/* 桌面端: 双列布局 */}
            <div className="hidden lg:flex">
              {/* 左侧图片区域 */}
              <div className="w-1/2 aspect-[4/3] bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-5xl">🏔️</span>
                  <p className="text-green-700 font-medium text-lg mt-4">茶园风光</p>
                  <p className="text-green-600 text-sm mt-1">{plot.name}</p>
                </div>
              </div>

              {/* 右侧信息区域 */}
              <div className="w-1/2 p-8 flex flex-col justify-center">
                <h3 className="text-3xl font-bold text-gray-900 mb-6">
                  {plot.name}
                </h3>

                <div className="space-y-6">
                  {/* 位置信息 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xl flex-shrink-0">📍</span>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">地理位置</p>
                      <p className="font-medium text-gray-900">{plot.location}</p>
                    </div>
                  </div>

                  {/* 海拔信息 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xl flex-shrink-0">🏔️</span>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">海拔高度</p>
                      <p className="font-medium text-gray-900">{plot.elevation}</p>
                    </div>
                  </div>

                  {/* 品种信息 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xl flex-shrink-0">🍃</span>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">茶树品种</p>
                      <p className="font-medium text-gray-900">{plot.variety}</p>
                    </div>
                  </div>

                  {/* 土壤信息 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xl flex-shrink-0">🌱</span>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">土壤类型</p>
                      <p className="font-medium text-gray-900">{plot.soilType}</p>
                    </div>
                  </div>
                </div>

                {/* 状态标签 */}
                <div className="mt-8">
                  <span className={`inline-flex px-4 py-2 rounded-full text-sm font-medium ${
                    plot.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {plot.status === 'ACTIVE' ? '运营中' : '维护中'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * 骨架屏组件 - 用于数据加载中显示
 */
export function PlotSectionSkeleton() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题骨架 */}
        <div className="text-center mb-12">
          <Skeleton className="h-8 w-48 mx-auto mb-4" />
          <Skeleton className="h-6 w-96 mx-auto" />
        </div>

        {/* 卡片骨架 */}
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="block lg:hidden">
              {/* 移动端骨架 */}
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="p-6 space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-5 w-32" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t">
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </div>
            </div>

            <div className="hidden lg:flex">
              {/* 桌面端骨架 */}
              <Skeleton className="w-1/2 aspect-[4/3]" />
              <div className="w-1/2 p-8 space-y-6">
                <Skeleton className="h-10 w-3/4" />
                <div className="space-y-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="w-6 h-6" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-5 w-32" />
                      </div>
                    </div>
                  ))}
                </div>
                <Skeleton className="h-8 w-24 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
