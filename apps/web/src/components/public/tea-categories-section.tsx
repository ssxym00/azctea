import { TeaCategory } from '@azctea/shared';
import { Calendar, TrendingUp, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface TeaCategoriesSectionProps {
  categories: TeaCategory[];
}

/**
 * 品类卡片组件
 */
function CategoryCard({ category }: { category: TeaCategory }) {
  return (
    <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-green-200">
      {/* 图片区域 */}
      <div className="relative h-48 overflow-hidden">
        {category.imageUrl ? (
          <img
            src={category.imageUrl}
            alt={category.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
            <div className="text-green-400 text-4xl">🍵</div>
          </div>
        )}

        {/* 产量百分比徽章 */}
        <div className="absolute top-4 right-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
          {category.yieldPercentage}%
        </div>

        {/* 悬停遮罩 */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"></div>
      </div>

      {/* 内容区域 */}
      <div className="p-6">
        {/* 品类名称 */}
        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-700 transition-colors">
          {category.name}
        </h3>

        {/* 描述 */}
        <p className="text-gray-600 mb-4 line-clamp-2">
          {category.description}
        </p>

        {/* 收获期信息 */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Calendar className="h-4 w-4" />
          <span>收获期：{category.harvestPeriod}</span>
        </div>

        {/* 产量趋势 */}
        <div className="flex items-center gap-2 text-sm text-green-600 mb-6">
          <TrendingUp className="h-4 w-4" />
          <span>预计产量：{category.yieldPercentage}%</span>
        </div>

        {/* 行动按钮 */}
        <Link
          href={`/categories/${category.id}`}
          className="inline-flex items-center gap-2 text-green-600 font-semibold hover:text-green-700 transition-colors group"
        >
          了解更多
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}

export function TeaCategoriesSection({ categories }: TeaCategoriesSectionProps) {
  // 对传入的数据按sortOrder排序
  const sortedCategories = categories.sort((a, b) => a.sortOrder - b.sortOrder);

  if (!sortedCategories.length) {
    return null; // 如果没有品类数据，不显示此区域
  }

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            茶叶品类
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            探索我们精心培育的各类优质茶叶，每一款都承载着传统工艺与现代品质
          </p>
        </div>

        {/* 品类网格 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {sortedCategories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>

        {/* 底部行动区域 */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              寻找您的理想之选
            </h3>
            <p className="text-gray-600 mb-6 max-w-xl mx-auto">
              我们的茶叶专家将根据您的口味偏好和饮茶习惯，为您推荐最适合的茶叶品类
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-8 py-3 bg-green-600 text-white font-semibold rounded-full hover:bg-green-700 transition-colors"
              >
                开始选购
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 px-8 py-3 border-2 border-green-600 text-green-600 font-semibold rounded-full hover:bg-green-50 transition-colors"
              >
                查看所有品类
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
