import { HeroSection } from '@/components/public/hero-section';
import { FeaturedPlotSection } from '@/components/public/featured-plot-section';
import { TeaCategoriesSection } from '@/components/public/tea-categories-section';
import { getAssets, getPlots, getCategories, getActiveHeroConfig } from '@/lib/api-client';
import { SiteAsset, Plot, TeaCategory, HeroConfig } from '@azctea/shared';

// 强制动态渲染以获取最新数据
export const dynamic = 'force-dynamic';

/**
 * 服务端数据获取函数
 */
async function getHomePageData() {
  try {
    // 并行获取所有数据
    const [assets, plots, categories, heroConfig] = await Promise.all([
      getAssets(),
      getPlots(),
      getCategories(),
      getActiveHeroConfig(), // 获取激活状态的首屏配置
    ]);

    // 查找活动地块
    const activePlot = plots.find(p => p.status === 'ACTIVE') || null;

    // 使用激活的hero配置的背景图片，如果没有则使用默认的SiteAsset
    const heroAsset = heroConfig?.backgroundImageUrl ?
      ({ imageUrl: heroConfig.backgroundImageUrl } as SiteAsset) :
      (assets.find(asset => asset.key === 'CTA_BG') || assets.find(asset => asset.key === 'HERO_BANNER') || null);

    return {
      heroConfig,
      heroAsset,
      activePlot,
      categories,
    };
  } catch (error) {
    console.error('[HomePage] 获取首页数据失败:', error);
    return {
      heroConfig: null,
      heroAsset: null,
      activePlot: null,
      categories: [],
    };
  }
}

export default async function Home() {
  // 在服务端获取所有数据
  const { heroConfig, heroAsset, activePlot, categories } = await getHomePageData();

  return (
    <div className="min-h-screen bg-white">
      {/* Hero 区域 - 传递服务端数据 */}
      <HeroSection heroConfig={heroConfig} heroAsset={heroAsset} />

      {/* 特色地块区域 - 传递服务端数据 */}
      <FeaturedPlotSection activePlot={activePlot} />

      {/* 茶叶品类区域 - 传递服务端数据 */}
      <TeaCategoriesSection categories={categories} />
    </div>
  );
}
