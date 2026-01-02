'use client';

import { Plot } from '@azctea/shared';
import { MapPin, ArrowRight, Compass, Play, Pause, ChevronUp, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { ImageCarousel } from './image-carousel';

/**
 * Helper function to render metric icons safely
 * Shared between AutoScrollList and FeaturedPlotSection components
 */
const renderMetricIcon = (prop: any) => {
  const iconType = (prop as any).iconType || 'emoji';
  const iconValue = (prop as any).iconValue || (prop as any).icon;

  // Image Mode
  if (iconType === 'image' && iconValue) {
    return (
      <img
        src={iconValue}
        alt={prop.label}
        className="h-4 w-4 object-contain"
      />
    );
  }

  // Emoji Mode (Default)
  return (
    <span className="text-lg leading-none">
      {iconValue || (() => {
        if (prop.label.includes('海拔') || prop.label.includes('Elevation')) return '⛰️';
        if (prop.label.includes('土壤') || prop.label.includes('Soil')) return '🌱';
        if (prop.label.includes('pH')) return '⚗️';
        if (prop.label.includes('日照') || prop.label.includes('Sunshine')) return '☀️';
        if (prop.label.includes('降水') || prop.label.includes('Rainfall')) return '🌧️';
        if (prop.label.includes('品种') || prop.label.includes('Variety')) return '🍃';
        return '🌿';
      })()}
    </span>
  );
};

interface FeaturedPlotSectionProps {
  activePlot: Plot | null;
}

/**
 * MetricsTicker 组件 - 跳动式行情板指标显示
 */
const MetricsTicker = ({ items }: { items: any[] }) => {
  const ROW_HEIGHT = 48;
  const VIEW_COUNT = 4;

  // ⏱️ TIMING CONFIGURATION
  const INTERVAL_MS = 3000; // The 3.0s requested by user
  const TRANSITION_MS = 600; // Slide speed (must be < INTERVAL_MS)

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(true);

  // Clone items for seamless loop
  // We need enough clones to cover the view count to avoid empty space at the bottom during the loop
  const displayItems = [...items, ...items.slice(0, VIEW_COUNT)];
  const totalRealItems = items.length;

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (!isPaused) {
      intervalId = setInterval(() => {
        handleNext();
      }, INTERVAL_MS);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPaused, totalRealItems]); // ✅ Dependencies cleaned up. Removed activeIndex.

  const handleNext = () => {
    setIsTransitioning(true);
    setActiveIndex((prev) => {
      // Logic: Move to next. We handle the "Snap Back" in a separate effect via transitionEnd or timeout
      return prev + 1;
    });
  };

  const handlePrev = () => {
    setIsTransitioning(true);
    setActiveIndex((prev) => prev - 1);
  };

  // 🔄 SEAMLESS RESET LOGIC
  // When animation reaches the "clone" start point, snap back silently
  useEffect(() => {
    if (activeIndex >= totalRealItems) {
      // Wait for the transition to finish, then snap back
      const timeout = setTimeout(() => {
        setIsTransitioning(false); // Disable transition for snap
        setActiveIndex(0); // Snap to start
      }, TRANSITION_MS);

      return () => clearTimeout(timeout);
    }

    // Handle negative scroll (manual Prev)
    if (activeIndex < 0) {
       setIsTransitioning(false);
       setActiveIndex(totalRealItems - 1);
    }
  }, [activeIndex, totalRealItems, TRANSITION_MS]);

  // Re-enable transition if it was disabled (after snap)
  useEffect(() => {
    if (!isTransitioning) {
       // Small delay to let DOM render the snap, then re-enable transition for next jump
       const raf = requestAnimationFrame(() => setIsTransitioning(true));
       return () => cancelAnimationFrame(raf);
    }
  }, [isTransitioning]);

  return (
    <div
      className="group relative bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setTimeout(() => setIsPaused(false), 500)} // Short resume delay
    >
       {/* Header */}
       <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center z-10 relative shrink-0">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">核心指标</h4>

          {/* Controls (Visible on Hover) */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
             <button onClick={() => setIsPaused(!isPaused)} className="p-1 hover:bg-slate-200 rounded">
                {isPaused ? <Play size={14} /> : <Pause size={14} />}
             </button>
             <div className="w-px h-3 bg-slate-300 mx-1" />
             <button onClick={handlePrev} className="p-1 hover:bg-slate-200 rounded"><ChevronUp size={14} /></button>
             <button onClick={handleNext} className="p-1 hover:bg-slate-200 rounded"><ChevronDown size={14} /></button>
          </div>
       </div>

       {/* Window */}
       <div className="relative overflow-hidden flex-1" style={{ minHeight: `${ROW_HEIGHT * VIEW_COUNT}px` }}>
          <div
             className="absolute w-full"
             style={{
                transform: `translateY(-${activeIndex * ROW_HEIGHT}px)`,
                transition: isTransitioning ? `transform ${TRANSITION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)` : 'none'
             }}
          >
             {displayItems.map((prop, i) => (
                <div
                   key={`${prop.label}-${i}`}
                   style={{ height: ROW_HEIGHT }}
                   className="flex items-center justify-between px-4 border-b border-slate-50 last:border-0 hover:bg-green-50/50 transition-colors"
                >
                   <div className="flex items-center gap-3">
                      <div className="text-slate-400 w-4 h-4 flex justify-center">{renderMetricIcon(prop)}</div>
                      <span className="text-sm text-slate-500 font-medium">{prop.label}</span>
                   </div>
                   <div className="text-sm font-bold text-slate-900">{prop.value}</div>
                </div>
             ))}
          </div>
       </div>
    </div>
  );
};


export function FeaturedPlotSection({ activePlot }: FeaturedPlotSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const MOBILE_LIMIT = 6;

  if (!activePlot) {
    return null; // 如果没有活跃地块，不显示此区域
  }

  // 数据分离逻辑 - 两层结构
  const properties = activePlot.properties || [];

  // 查找位置和坐标属性用于动态图标
  const locationProp = properties.find(prop =>
    prop.label.includes('位置') || prop.label.includes('Location')
  );

  const coordinatesProp = properties.find(prop =>
    prop.label.includes('经纬度') || prop.label.includes('坐标') || prop.label.includes('Coordinates')
  );

  // 核心信息（用于标题和位置）：地块名、位置、经纬度
  const coreInfoProps = properties.filter(prop =>
    prop.label.includes('地块名') ||
    prop.label.includes('位置') ||
    prop.label.includes('经纬度') ||
    prop.label.includes('Location') ||
    prop.label.includes('Coordinates')
  );

  // 可滚动指标（所有其他属性，保持后端排序）
  const scrollableMetrics = properties.filter(prop =>
    !coreInfoProps.some(core => core.label === prop.label)
  );


  return (
    <section className="py-12 bg-white md:py-20">
      <div className="container mx-auto px-4 max-w-[1400px]">

        {/* 标题 */}
        <div className="mb-3 flex flex-col items-center text-center px-4 md:mb-16">
          <h2 className="text-2xl font-bold text-slate-900 md:text-4xl lg:text-5xl">
            {activePlot.title || '核心产区'}
          </h2>
          <p className="mt-2 text-sm text-slate-500 font-medium md:mt-4 md:max-w-2xl md:text-lg md:text-slate-600">
            {activePlot.subtitle || '源自北纬30°黄金产茶带，不可复制的独特风味'}
          </p>
        </div>

        {/* Zone A: Visuals + Integrated Info */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-stretch">

          {/* LEFT: Image (7/12) */}
          <div className="lg:col-span-7 relative h-[260px] lg:h-full lg:min-h-[400px]">
            <div className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden shadow-sm bg-gray-100">
              <ImageCarousel
                images={activePlot.images}
                autoplayDelay={5000}
                className="w-full h-full"
              />
            </div>
          </div>

          {/* RIGHT: Info Panel (5/12) */}
          <div className="lg:col-span-5 flex flex-col gap-6 h-full">

            {/* A) Header Zone (Vertical Stack) */}
            <div className="flex flex-col gap-3">
               {/* Title Row with Desktop CTA */}
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <h3 className="text-xl font-bold text-slate-900 lg:text-3xl">{activePlot.name}</h3>
                     <span className="bg-green-100 text-green-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
                        地理位置标记
                     </span>
                  </div>

                  {/* Desktop CTA Button Group: Hidden on Mobile */}
                  <div className="hidden md:flex flex-col items-end gap-1.5">
                    <Link
                      href="/adopt"
                      className="flex items-center gap-2 border border-green-600 bg-white/50 hover:bg-green-50 text-green-700 px-6 h-10 rounded-full transition-all shadow-sm hover:shadow-md group"
                    >
                      <span className="text-[15px] font-bold">认养一块地</span>
                      {/* Gold Breathing Arrow (Matches previous branding) */}
                      <svg className="w-5 h-5 text-amber-500 arrow-breathe" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                    <span className="text-[11px] text-slate-400 font-medium tracking-wide">
                      可随时查看生长记录 / 专属编号可溯源
                    </span>
                  </div>
               </div>
               <p className="text-slate-500 font-medium text-xs lg:text-sm">
                 {activePlot.description || '核心产区 · 台地系列'}
               </p>

               {/* Location Details (Vertical) */}
               <div className="mt-2 space-y-1.5 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-start gap-2.5">
                     <div className="w-4 h-4 mt-1 shrink-0 flex items-center justify-center">
                        {locationProp ? renderMetricIcon(locationProp) : <MapPin className="w-4 h-4 text-green-600" />}
                     </div>
                     <span className="text-xs text-slate-700 font-medium leading-relaxed lg:text-sm">{locationProp?.value || '位置信息'}</span>
                  </div>
                  {coordinatesProp && (
                    <div className="flex items-center gap-2.5 ml-0.5">
                       <div className="w-3.5 h-3.5 shrink-0 flex items-center justify-center text-slate-400">
                          {renderMetricIcon(coordinatesProp)}
                       </div>
                       <span className="text-xs text-slate-400 font-mono">{coordinatesProp.value}</span>
                    </div>
                  )}
               </div>
            </div>

            {/* B) Metrics Zone - Mobile & Desktop Separate */}

            {/* MOBILE ONLY: Metrics Card */}
            <div className="lg:hidden bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col overflow-hidden h-full min-h-[300px]">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">核心指标</h4>
              </div>

              <div className="divide-y divide-slate-50">
                {scrollableMetrics.slice(0, isExpanded ? undefined : MOBILE_LIMIT).map((prop, i) => (
                  <div
                    key={`${prop.label}-${i}`}
                    className="flex items-center justify-between px-4 py-3 hover:bg-green-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-slate-400 w-4 h-4 flex justify-center">
                        {renderMetricIcon(prop)}
                      </div>
                      <span className="text-sm text-slate-500 font-medium">{prop.label}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{prop.value}</div>
                  </div>
                ))}

                {/* Mobile CTA: Only visible if Expanded OR if list is short enough to not need expansion */}
                {(isExpanded || scrollableMetrics.length <= MOBILE_LIMIT) && (
                  <div className="col-span-2 mt-4 animate-in fade-in zoom-in-95 duration-300">
                    <div className="flex flex-col items-center gap-2">
                      <Link
                        href="/adopt"
                        className="flex items-center justify-center w-auto px-8 h-10 border border-green-600 bg-white hover:bg-green-50 text-green-700 rounded-full transition-all shadow-sm active:scale-[0.98] gap-2 group"
                      >
                        <span className="text-[15px] font-bold">
                          认养一块地
                        </span>
                        {/* Gold Breathing Arrow */}
                        <svg className="w-5 h-5 text-amber-500 arrow-breathe" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                      <span className="text-[10px] text-slate-400 font-medium tracking-wide opacity-90">
                        可随时查看生长记录 / 专属编号可溯源
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Expand/Collapse Button */}
              {scrollableMetrics.length > MOBILE_LIMIT && (
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="w-full py-3 text-sm text-green-600 font-medium hover:bg-slate-50 transition-colors border-t border-slate-50 flex items-center justify-center gap-1"
                >
                  {isExpanded ? (
                    <>收起 <ChevronUp className="w-4 h-4" /></>
                  ) : (
                    <>展开更多 ({scrollableMetrics.length - MOBILE_LIMIT}) <ChevronDown className="w-4 h-4" /></>
                  )}
                </button>
              )}
            </div>


            {/* DESKTOP ONLY: Metrics Ticker */}
            <div className="hidden lg:block flex-1">
              <MetricsTicker items={scrollableMetrics} />
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
