import { TeaCategory } from '@azctea/shared';
import { Calendar, TrendingUp, ArrowRight, Wind, Droplets, Layers, Thermometer } from 'lucide-react';
import Link from 'next/link';

// Helper: Learn More CTA Component
const LearnMoreCTA = () => (
  <div className="group/cta flex items-center gap-1 cursor-pointer">
    <span className="text-sm md:text-[15px] font-semibold text-amber-600 transition-colors group-hover/cta:text-amber-700">
      了解更多
    </span>
    {/* SVG Arrow with Breathing Animation */}
    <svg
      className="w-5 h-5 text-amber-500 flex-shrink-0 arrow-breathe"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5l7 7-7 7"
      />
    </svg>
  </div>
);

// Helper: Yield Ring Component (Donut Chart Style - Mobile Optimized)
const YieldRing = ({ percent }: { percent: number }) => {
  const isScarce = percent < 20;

  // Specs for Mobile Visibility
  const size = 30;       // ✅ Increased to 30px for mobile
  const strokeWidth = 4; // ✅ Increased to 4px for chunky look
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  const trackColor = "text-slate-100";
  const progressColor = isScarce ? "text-green-600" : "text-green-500";
  const textColor = isScarce ? "fill-green-800 font-extrabold" : "fill-slate-500 font-bold";

  // Font Size: 12px for normal, slightly smaller for "100%" to fit
  const fontSize = percent === 100 ? "text-[10px]" : "text-[12px]";

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      {/* Scarcity Halo: Offset adjusted for thicker stroke */}
      {isScarce && (
        <div className="absolute inset-[-3px] rounded-full border border-green-600/20" style={{ borderWidth: '1px' }} />
      )}

      <svg className="w-full h-full transform -rotate-90 block">
        {/* Track */}
        <circle
          className={trackColor}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Progress */}
        <circle
          className={`${progressColor} transition-all duration-700 ease-out`}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Center Text */}
        <text
          x="50%"
          y="50%"
          dy="0.35em"
          textAnchor="middle"
          className={`${fontSize} transform rotate-90 ${textColor}`}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          {percent}%
        </text>
      </svg>
    </div>
  );
};

// Helper: Compact Decision Item (Vertical Stack: Icon+Label top, Value bottom)
const CompactDecisionItem = ({
  icon: Icon,
  customIcon,
  label,
  value
}: {
  icon: any,
  customIcon?: string | null,
  label: string,
  value: string | null
}) => {
  if (!value || value === '-') return null;

  return (
    <div className="flex flex-col gap-0.5 md:gap-1 min-w-0">
      {/* Row 1: Icon + Label (Meta) */}
      <div className="flex items-center gap-1.5 mb-0.5 md:mb-1">
         {/* Icon */}
         <div className="shrink-0 flex items-center justify-center">
            {customIcon ? (
               <img src={customIcon} alt="" className="w-3 md:w-4 h-3 md:h-4 object-contain opacity-60" />
            ) : (
               <Icon className="w-3 md:w-4 h-3 md:h-4 text-slate-400" />
            )}
         </div>
         {/* Label */}
         <span className="text-[13px] md:text-[12px] text-slate-400 font-medium tracking-wide antialiased">
            {label}
         </span>
      </div>

      {/* Row 2: Value (Data) - Full Width */}
      <div className="text-[12px] md:text-[14px] font-bold text-slate-700 truncate antialiased pl-0.5" title={value || ''}>
         {value || '-'}
      </div>
    </div>
  );
};

interface TeaCategoriesSectionProps {
  categories: TeaCategory[];
}


/**
 * 品类卡片组件
 */
function CategoryCard({ category }: { category: TeaCategory }) {
  return (
    <div className="group bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col h-full">
      {/* 1. Image Area: Compact 3:2 Aspect Ratio */}
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-slate-50">
        {category.imageUrl ? (
          <img
            src={category.imageUrl}
            alt={category.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <span className="text-xs">暂无图片</span>
          </div>
        )}
        {/* Badge: Keep existing badge logic */}
        {category.badge && (
          <div className="absolute top-2 right-2 bg-green-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
            {category.badge}
          </div>
        )}
      </div>

      {/* 2. Content Area: Tighter Padding (p-3) */}
      <div className="p-3 md:p-6 flex flex-col flex-1">

        {/* Header: Title & Desc */}
        <div className="mb-3">
          <h3 className="text-[20px] md:text-[22px] font-serif font-bold md:font-bold text-slate-800 tracking-tight antialiased leading-tight mb-1 md:mb-3 truncate md:group-hover:text-green-700 md:transition-colors">
            {category.name}
          </h3>
          <p className="text-[14px] md:text-[14px] leading-snug md:leading-7 text-slate-500 font-normal antialiased line-clamp-2 min-h-[2.5em] md:min-h-0">
            {category.description}
          </p>
        </div>

        {/* Separator 1: Dashed */}
        <div className="border-t border-dashed border-slate-100 md:border-slate-50 my-2 md:my-4" />

        {/* Sensory Grid (2x2) */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-2 md:gap-x-6 md:gap-y-4">
           <CompactDecisionItem
             icon={Wind}
             customIcon={category.aromaIcon}
             label="香气"
             value={category.aromaType ? `${category.aromaType}·${category.aromaIntensity || '-'}` : null}
           />
           <CompactDecisionItem
             icon={Droplets}
             customIcon={category.tasteIcon}
             label="滋味"
             value={category.tasteInitial ? `${category.tasteInitial}·${category.tasteAfter || '-'}` : null}
           />
           <CompactDecisionItem
             icon={Layers}
             customIcon={category.enduranceIcon}
             label="耐泡"
             value={category.brewCount || null}
           />
           <CompactDecisionItem
             icon={Thermometer}
             customIcon={category.brewIcon}
             label="冲泡"
             value={category.brewTemp ? `${category.brewTemp}·${category.brewTime || '-'}` : null}
           />
        </div>

        {/* Separator 2: Dashed */}
        <div className="border-t border-dashed border-slate-100 md:border-slate-50 mt-3 md:mt-4 pt-2" />

        {/* Footer: Harvest & Yield (Vertical Layout) */}
        <div className="flex items-center justify-between">
           {/* Left: Harvest */}
           <div className="flex flex-col gap-0.5">
               <span className="text-[12px] text-slate-400 font-medium tracking-wide">采摘期</span>
                    <span className="text-[14px] md:text-[13px] text-slate-700 font-semibold tracking-wide font-mono">
                        {category.harvestPeriod || '3.20-4.04'}
                    </span>
           </div>

           {/* Right: Yield */}
           <div className="flex items-center gap-1.5">

               {/* 1. Vertical Label "年占约" */}
               <div className="flex flex-col text-[11px] md:text-[10px] text-slate-400 font-medium leading-[0.85] tracking-wider opacity-80 gap-0.5">
                   <span>年</span><span>占</span><span>约</span>
               </div>

               {/* 2. Yield Ring */}
               <YieldRing percent={category.yieldPercentage || 0} />

               {/* 3. Gold Breathing Arrow (Mobile Only) */}
               {/* Adds a visual cue to click, replacing the "Learn More" text */}
               <div className="md:hidden ml-1 flex items-center justify-center">
                   <svg
                       className="w-5 h-5 text-amber-500 arrow-breathe"
                       fill="none"
                       stroke="currentColor"
                       viewBox="0 0 24 24"
                   >
                       <path
                           strokeLinecap="round"
                           strokeLinejoin="round"
                           strokeWidth={2}
                           d="M9 5l7 7-7 7"
                       />
                   </svg>
               </div>

           </div>
        </div>

        {/* Desktop CTA (Hidden on Mobile) */}
        <div className="hidden md:flex justify-end mt-3 pt-2 border-t border-dashed border-slate-100">
           <LearnMoreCTA />
        </div>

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
    <section className="py-6 md:py-24 bg-white border-b border-slate-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="text-center mb-4 md:mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-serif font-medium text-slate-800 tracking-tight antialiased">
            四季甄选 · 品类一览
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-loose tracking-wide font-light antialiased">
            源于同一片沃土 · 呈现四季的不同风味
          </p>
        </div>

        {/* 品类网格 */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8 mt-4 md:mt-12 mb-12">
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
